/**
 * `ssid/profile-seed.ts` 单测：思灵插件集接入 profile 的行为。
 *
 * 这些断言覆盖的都是「装错/装漏了却看不出来」的场景 —— 内核解析不到插件时是**静默跳过**的
 * （实测：应用照常启动，只有渲染进程的 client 清单少一行），所以交付链的正确性只能靠
 * 这类测试守住，实机验证只来得及证明「这一台机器上是对的」。
 */

import { lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  ensureProfileManifestVersion, listPluginPackages, PROFILE_MANIFEST_VERSION,
  readPluginSetManifest, seedSsidProfile, SSID_PLUGIN_SET_MANIFEST,
} from '../src/ssid/profile-seed.ts'

let root: string
let pluginSetRoot: string
let profileDir: string

/** 造一个插件集：给定包名各建一个含 package.json 的目录，并写出自述清单。 */
function makePluginSet(packages: readonly string[]): void {
  for (const name of packages) {
    const dir = join(pluginSetRoot, 'node_modules', ...name.split('/'))
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name, version: '1.0.0' }))
  }
  writeFileSync(join(pluginSetRoot, SSID_PLUGIN_SET_MANIFEST), `${JSON.stringify({ schemaVersion: 1, bundles: packages })}\n`)
}

/** 造一个已初始化的 profile 骨架（`initProfile` 的产物形态）。 */
function makeProfile(bundles: readonly string[] = ['@deepseek-ai/dsh-base']): void {
  mkdirSync(profileDir, { recursive: true })
  writeFileSync(join(profileDir, 'package.json'), `${JSON.stringify({
    name: 'dsh-profile-ssid', private: true, dependencies: {}, dsh: { profile: { bundles } },
  }, undefined, 2)}\n`)
}

const readManifest = (): Record<string, never> & {
  dependencies: Record<string, string>
  dsh: { profile: { bundles: string[] } }
} => JSON.parse(readFileSync(join(profileDir, 'package.json'), 'utf8')) as never

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'ssid-profile-seed-'))
  pluginSetRoot = join(root, 'ssid-plugins')
  profileDir = join(root, 'profiles', 'ssid')
  mkdirSync(pluginSetRoot, { recursive: true })
})

afterEach(() => {
  rmSync(root, { recursive: true, force: true })
})

describe('readPluginSetManifest', () => {
  it('读出自述里的 bundle 顺序', () => {
    makePluginSet(['@max-null/dsh-memory', 'dsh-better-sidebar'])
    expect(readPluginSetManifest(pluginSetRoot)).toEqual({
      schemaVersion: 1,
      bundles: ['@max-null/dsh-memory', 'dsh-better-sidebar'],
    })
  })

  it('自述缺失或损坏时返回 undefined（调用方据此跳过接入，不该让应用起不来）', () => {
    expect(readPluginSetManifest(pluginSetRoot)).toBeUndefined()
    writeFileSync(join(pluginSetRoot, SSID_PLUGIN_SET_MANIFEST), '{ not json')
    expect(readPluginSetManifest(pluginSetRoot)).toBeUndefined()
    writeFileSync(join(pluginSetRoot, SSID_PLUGIN_SET_MANIFEST), JSON.stringify({ bundles: 'nope' }))
    expect(readPluginSetManifest(pluginSetRoot)).toBeUndefined()
  })
})

describe('listPluginPackages', () => {
  it('认识带 scope 与不带 scope 的两种布局，且只收有 package.json 的目录', () => {
    makePluginSet(['@max-null/dsh-memory', 'dsh-better-sidebar'])
    mkdirSync(join(pluginSetRoot, 'node_modules', 'no-manifest'), { recursive: true })
    mkdirSync(join(pluginSetRoot, 'node_modules', '@max-null', 'also-incomplete'), { recursive: true })
    expect(listPluginPackages(pluginSetRoot).sort()).toEqual(['@max-null/dsh-memory', 'dsh-better-sidebar'])
  })
})

describe('seedSsidProfile', () => {
  it('首次接入：建目录链接、补 bundles、写 link: 声明', () => {
    makePluginSet(['@max-null/dsh-memory', 'dsh-better-sidebar'])
    makeProfile()

    const summary = seedSsidProfile({ profileDir, pluginSetRoot })

    expect([...summary.linked].sort()).toEqual(['@max-null/dsh-memory', 'dsh-better-sidebar'])
    expect(summary.kept).toEqual([])
    expect(summary.missing).toEqual([])
    expect(summary.bundlesAdded).toEqual(['@max-null/dsh-memory', 'dsh-better-sidebar'])

    // 链接是真的目录链接，且指向插件集里的实体 —— 加载走的正是这条路径。
    const link = join(profileDir, 'node_modules', '@max-null', 'dsh-memory')
    expect(lstatSync(link).isSymbolicLink()).toBe(true)
    expect(realpathSync(link)).toBe(realpathSync(join(pluginSetRoot, 'node_modules', '@max-null', 'dsh-memory')))

    const manifest = readManifest()
    expect(manifest.dsh.profile.bundles).toEqual([
      '@deepseek-ai/dsh-base', '@max-null/dsh-memory', 'dsh-better-sidebar',
    ])
    // link: 而不是版本号 —— 用户日后跑 pnpm install（插件中心就会跑）才不会把条目换成 registry 那份。
    expect(manifest.dependencies['@max-null/dsh-memory'])
      .toBe(`link:${join(pluginSetRoot, 'node_modules', '@max-null', 'dsh-memory').replaceAll('\\', '/')}`)
  })

  it('bundle 已在清单里、dependencies 却缺时补上（不能因为没有新 bundle 就跳过写盘）', () => {
    // 回归场景：桌宠的 install_bridge() 与用户自装插件都会留下「bundle 有、声明无」的形态。
    // 修之前 mergeProfileManifest 在 `wanted.length === 0` 时提前 return，补好的依赖只留在
    // 内存里、从不落盘，于是这类条目每次启动都补一次又丢一次，永远补不上。
    // 后果是发版守卫的 profile-sync 判定 4 一直红（2026-11-11 实测：@dsh-pet/bridge、dsh-meme 各一条）。
    makePluginSet(['dsh-meme'])
    makeProfile(['@deepseek-ai/dsh-base', 'dsh-meme'])

    const summary = seedSsidProfile({ profileDir, pluginSetRoot })

    expect(summary.bundlesAdded).toEqual([]) // 确实没有新 bundle
    expect(readManifest().dependencies['dsh-meme'])
      .toBe(`link:${join(pluginSetRoot, 'node_modules', 'dsh-meme').replaceAll('\\', '/')}`)
  })

  it('幂等：第二次调用只 kept，profile 文件逐字节不变', () => {
    makePluginSet(['@max-null/dsh-memory'])
    makeProfile()
    seedSsidProfile({ profileDir, pluginSetRoot })
    const before = readFileSync(join(profileDir, 'package.json'), 'utf8')

    const summary = seedSsidProfile({ profileDir, pluginSetRoot })

    expect(summary.linked).toEqual([])
    expect(summary.kept).toEqual(['@max-null/dsh-memory'])
    expect(summary.bundlesAdded).toEqual([])
    expect(readFileSync(join(profileDir, 'package.json'), 'utf8')).toBe(before)
  })

  it('用户层优先：已有的链接与声明都不动（含用户改过的 version）', () => {
    makePluginSet(['@max-null/dsh-memory'])
    makeProfile(['@deepseek-ai/dsh-base', '@max-null/dsh-memory', 'user-own-bundle'])
    const manifest = readManifest()
    manifest.dependencies['@max-null/dsh-memory'] = '0.9.9'
    writeFileSync(join(profileDir, 'package.json'), `${JSON.stringify({ ...manifest, version: '9.8.7' }, undefined, 2)}\n`)
    const before = readFileSync(join(profileDir, 'package.json'), 'utf8')
    // 用户自己放了一份（比如手改过）——不能被我们的链接覆盖。
    const occupied = join(profileDir, 'node_modules', '@max-null', 'dsh-memory')
    mkdirSync(occupied, { recursive: true })
    writeFileSync(join(occupied, 'package.json'), JSON.stringify({ name: '@max-null/dsh-memory', version: '9.9.9' }))

    const summary = seedSsidProfile({ profileDir, pluginSetRoot })

    expect(summary.linked).toEqual([])
    expect(summary.kept).toEqual(['@max-null/dsh-memory'])
    expect(readFileSync(join(profileDir, 'package.json'), 'utf8')).toBe(before)
    expect(JSON.parse(readFileSync(join(occupied, 'package.json'), 'utf8')).version).toBe('9.9.9')
    // 用户改过的 version 不被骨架卫生覆盖 —— 只补不改。
    expect(JSON.parse(readFileSync(join(profileDir, 'package.json'), 'utf8')).version).toBe('9.8.7')
    expect(manifest.dsh.profile.bundles).toContain('user-own-bundle')
  })

  it('声明已是随包 link、node_modules 却仍是旧实体时：备份旧实体并改回目录链接', () => {
    // 2026-12-15 的 1.1.14 事故：profile 早期按 npm 版本号装过 dsh-meme 0.1.62（真实目录），
    // 后来声明改成 link: 到随包插件集却没再安装；seed 以前把真实目录当「用户的」一律 kept，
    // 随包 0.2.0 的修复永远到不了 -> 0.3.0 内核所有会话写 system/message 都失败。
    makePluginSet(['dsh-meme'])
    makeProfile()
    const manifest = readManifest()
    const target = join(pluginSetRoot, 'node_modules', 'dsh-meme')
    manifest.dependencies['dsh-meme'] = `link:${target.replaceAll('\\', '/')}`
    writeFileSync(join(profileDir, 'package.json'), `${JSON.stringify(manifest, undefined, 2)}\n`)
    const occupied = join(profileDir, 'node_modules', 'dsh-meme')
    mkdirSync(occupied, { recursive: true })
    writeFileSync(join(occupied, 'package.json'), JSON.stringify({ name: 'dsh-meme', version: '0.1.62' }))

    const summary = seedSsidProfile({ profileDir, pluginSetRoot })

    expect(summary.relinked).toEqual(['dsh-meme'])
    expect(summary.kept).toEqual([])
    expect(lstatSync(occupied).isSymbolicLink()).toBe(true)
    expect(realpathSync(occupied)).toBe(realpathSync(target))
    // 旧实体没被删掉，留在 .dsh/stale-plugins/ 下可找回。
    const backups = readdirSync(join(profileDir, '.dsh', 'stale-plugins'))
    expect(backups).toHaveLength(1)
    expect(JSON.parse(readFileSync(join(profileDir, '.dsh', 'stale-plugins', backups[0]!, 'package.json'), 'utf8')).version)
      .toBe('0.1.62')
    // 修复后幂等：第二次是普通 kept，不再 relink。
    const second = seedSsidProfile({ profileDir, pluginSetRoot })
    expect(second.relinked).toEqual([])
    expect(second.kept).toEqual(['dsh-meme'])
  })

  it('清单声明了却没随包：missing 报出来，且不为它建链接', () => {
    makePluginSet(['@max-null/dsh-memory'])
    writeFileSync(join(pluginSetRoot, SSID_PLUGIN_SET_MANIFEST), `${JSON.stringify({
      schemaVersion: 1, bundles: ['@max-null/dsh-memory', '@max-null/dsh-not-shipped'],
    })}\n`)
    makeProfile()

    const summary = seedSsidProfile({ profileDir, pluginSetRoot })

    expect(summary.missing).toEqual(['@max-null/dsh-not-shipped'])
    expect(summary.linked).toEqual(['@max-null/dsh-memory'])
    expect(JSON.parse(readFileSync(join(profileDir, 'package.json'), 'utf8')).dsh.profile.bundles)
      .not.toContain('@max-null/dsh-not-shipped')
  })

  it('profile 骨架还没建时不抛，也不写清单（交给下一次启动）', () => {
    makePluginSet(['@max-null/dsh-memory'])
    const summary = seedSsidProfile({ profileDir, pluginSetRoot })
    expect(summary.bundlesAdded).toEqual([])
    expect(summary.linked).toEqual(['@max-null/dsh-memory'])
  })

  it('插件集没有自述时不抛：不动插件声明，只补 manifest 的 version', () => {
    makeProfile()
    const before = JSON.parse(readFileSync(join(profileDir, 'package.json'), 'utf8')) as Record<string, unknown>
    const summary = seedSsidProfile({ profileDir, pluginSetRoot })
    expect(summary).toEqual({ linked: [], kept: [], relinked: [], missing: [], bundlesAdded: [] })
    const after = JSON.parse(readFileSync(join(profileDir, 'package.json'), 'utf8')) as Record<string, unknown>
    delete after['version']
    expect(after).toEqual(before)
    expect(JSON.parse(readFileSync(join(profileDir, 'package.json'), 'utf8')).version).toBe(PROFILE_MANIFEST_VERSION)
  })
})

describe('ensureProfileManifestVersion', () => {
  it('骨架缺 version 时补上，且是幂等的', () => {
    makeProfile()
    expect(ensureProfileManifestVersion(profileDir)).toBe(true)
    const after = readFileSync(join(profileDir, 'package.json'), 'utf8')
    expect(JSON.parse(after).version).toBe(PROFILE_MANIFEST_VERSION)
    // 补完就闭嘴：第二次不再写盘（逐字节不变）。
    expect(ensureProfileManifestVersion(profileDir)).toBe(false)
    expect(readFileSync(join(profileDir, 'package.json'), 'utf8')).toBe(after)
  })

  it('已有非空 version 时不动；空串视为缺失', () => {
    makeProfile()
    const manifest = readManifest()
    writeFileSync(join(profileDir, 'package.json'), `${JSON.stringify({ ...manifest, version: '1.2.3' }, undefined, 2)}\n`)
    expect(ensureProfileManifestVersion(profileDir)).toBe(false)
    expect(JSON.parse(readFileSync(join(profileDir, 'package.json'), 'utf8')).version).toBe('1.2.3')

    writeFileSync(join(profileDir, 'package.json'), `${JSON.stringify({ ...manifest, version: '' }, undefined, 2)}\n`)
    expect(ensureProfileManifestVersion(profileDir)).toBe(true)
    expect(JSON.parse(readFileSync(join(profileDir, 'package.json'), 'utf8')).version).toBe(PROFILE_MANIFEST_VERSION)
  })

  it('骨架还没建、或 manifest 读不出来时不抛', () => {
    expect(ensureProfileManifestVersion(profileDir)).toBe(false)
    makeProfile()
    writeFileSync(join(profileDir, 'package.json'), '{ not json')
    expect(ensureProfileManifestVersion(profileDir)).toBe(false)
  })
})

describe('出厂 patch 条目合并', () => {
  const MCP_INSERT = [
    '- insert:',
    '    - id: mcp-playwright-headless',
    "      name: '@deepseek-ai/dsh-mcp-client'",
    '',
  ].join('\n')

  /** 写出厂 patch：放在插件集根下，与自述同级（打包链的落点）。 */
  const makePluginSetPatch = (text: string): void => {
    writeFileSync(join(pluginSetRoot, 'cordis.patch.yml'), text)
  }

  /** 写 profile 自己的 patch 层。 */
  const makeProfilePatch = (text: string): void => {
    writeFileSync(join(profileDir, 'cordis.patch.yml'), text)
  }

  const readPatch = (): string => readFileSync(join(profileDir, 'cordis.patch.yml'), 'utf8')

  it('空骨架的 profile 拿到出厂条目：`[]` 必须去掉，文件头必须留住', () => {
    makePluginSet(['@max-null/dsh-memory'])
    makeProfile()
    makePluginSetPatch('# 出厂说明（不该被搬进 profile）\n- id: connection\n  inject: [webStartup, webServer]\n\n'.concat(MCP_INSERT))
    // `initProfile()` 的产物形态：一段注释 + 裸 `[]`（packages/boot/app-boot/src/profile.ts）。
    makeProfilePatch('# 你自己的 patch 层\n[]\n')

    seedSsidProfile({ profileDir, pluginSetRoot })

    const text = readPatch()
    expect(text).toContain('# 你自己的 patch 层')
    // 留着 `[]` 会让顶层出现两个根，内核解析直接失败。
    expect(text).not.toContain('[]')
    expect(text).toContain('- id: connection')
    expect(text).toContain('- id: mcp-playwright-headless')
    // 出厂文件的注释是给读模板的人看的，不往 profile 里搬。
    expect(text).not.toContain('出厂说明')
  })

  it('出厂条目以模板为准：旧版同名条目退役，用户自己的条目原样保留', () => {
    makePluginSet(['@max-null/dsh-memory'])
    makeProfile()
    makePluginSetPatch('- id: connection\n  inject: [webStartup, webServer]\n')
    makeProfilePatch([
      '# 用户文件头',
      '- id: connection',
      // 旧内核（0.2.0 及更早）留下的值：`webRuntime` 服务在 0.2.1-alpha.2 被删除。
      // 保留它正是这条用例的意思 —— 同名条目按 id 退役，与旧内容长什么样无关。
      '  inject: [webRuntime]',
      '',
      '- id: my-own-thing',
      '  config:',
      '    keep: true',
      '',
    ].join('\n'))

    seedSsidProfile({ profileDir, pluginSetRoot })

    const text = readPatch()
    expect(text).toContain('inject: [webStartup, webServer]')
    expect(text).not.toContain('inject: [webStartup]\n')
    expect(text).toContain('- id: my-own-thing')
    expect(text).toContain('# 用户文件头')
  })

  it('`insert` 里内嵌的 id 也算出厂条目：同名 insert 不会重复声明', () => {
    makePluginSet(['@max-null/dsh-memory'])
    makeProfile()
    makePluginSetPatch(MCP_INSERT)
    // 0.4.0 归档部署留下的同名条目 —— 新版再追加一条就会撞
    // `duplicate loader entry id`，内核起不来。
    makeProfilePatch(MCP_INSERT.replace(
      "      name: '@deepseek-ai/dsh-mcp-client'\n",
      "      name: '@deepseek-ai/dsh-mcp-client'\n      config:\n        serverName: playwright-headless\n",
    ))

    seedSsidProfile({ profileDir, pluginSetRoot })

    expect(readPatch().match(/mcp-playwright-headless/gu)?.length).toBe(1)
  })

  it('已是最新就不写盘：不留备份、内容逐字节不变', () => {
    makePluginSet(['@max-null/dsh-memory'])
    makeProfile()
    makePluginSetPatch('- id: connection\n  inject: [webStartup, webServer]\n')
    makeProfilePatch('# head\n- id: connection\n  inject: [webStartup, webServer]\n')

    seedSsidProfile({ profileDir, pluginSetRoot })

    expect(readPatch()).toBe('# head\n- id: connection\n  inject: [webStartup, webServer]\n')
    expect(readdirSync(profileDir).filter(name => name.startsWith('cordis.patch.yml.bak-'))).toEqual([])
  })

  it('改动前先备份，插件集没有出厂 patch 时 profile 一动不动', () => {
    makePluginSet(['@max-null/dsh-memory'])
    makeProfile()

    // 没有出厂 patch：一个字都不该动。
    const untouched = '# head\n- id: keep-me\n'
    makeProfilePatch(untouched)
    seedSsidProfile({ profileDir, pluginSetRoot })
    expect(readPatch()).toBe(untouched)

    // 有出厂 patch：写盘前留一份备份。
    makePluginSetPatch('- id: connection\n  inject: [webStartup, webServer]\n')
    seedSsidProfile({ profileDir, pluginSetRoot })
    const backups = readdirSync(profileDir).filter(name => name.startsWith('cordis.patch.yml.bak-'))
    expect(backups).toHaveLength(1)
    expect(readFileSync(join(profileDir, backups[0] ?? ''), 'utf8')).toBe(untouched)
  })

  it('自定义 MCP 写进出厂那个 insert 块里时，只有出厂条目退役、用户的原样留下', () => {
    // 「跟内置的写在一起」是最自然的写法，而按**整块**判归属会把用户的条目连带删掉 ——
    // 2026-09-28 实机排查确认过这个隐患，判据因此下沉到子条目。
    makePluginSet(['@max-null/dsh-memory'])
    makeProfile()
    makePluginSetPatch(MCP_INSERT)
    makeProfilePatch([
      '- insert:',
      '    - id: mcp-playwright-headless',
      "      name: '@deepseek-ai/dsh-mcp-client'",
      '',
      '    - id: jenkins',
      "      name: '@deepseek-ai/dsh-mcp-client'",
      '',
    ].join('\n'))

    seedSsidProfile({ profileDir, pluginSetRoot })

    const text = readPatch()
    // 用户那条必须活下来。
    expect(text).toContain('- id: jenkins')
    // 出厂那条按模板替换且不重复 —— 同 id 两条会让内核报 duplicate loader entry id。
    expect(text.match(/mcp-playwright-headless/gu)?.length).toBe(1)
    // 两条仍同处一个块，说明是「按子条目摘」而不是「整块重建」。
    expect(text).toMatch(/- id: mcp-playwright-headless[\s\S]*- id: jenkins/u)
  })

  it('出厂块的 args 数组项不算子条目：合并后不留下孤立的数组项块', () => {
    // 2026-09-28 实机：真条目的 `args:` 下是一串以 `- ` 开头的标量项，子条目判据若收下它们，
    // 三个真条目全退役、数组项却按「无 id 的用户条目」留下 —— 拼出的 `- insert:` 只剩数组项，
    // 结尾的 `env:` 落进序列里，内核报 `bad indentation of a mapping entry (176:9)` 拒绝启动。
    makePluginSet(['@max-null/dsh-memory'])
    makeProfile()
    const block = [
      '- insert:',
      '    - id: mcp-codegraph',
      "      name: '@deepseek-ai/dsh-mcp-client'",
      '      config:',
      '        args:',
      "          - !!js 'process.env.SSID_MCP_CG_CLI'",
      "          - '--exclude'",
      "          - 'node_modules'",
      '        env:',
      "          CODEGRAPH_TELEMETRY: 'off'",
      '',
    ].join('\n')
    makePluginSetPatch(block)
    makeProfilePatch(block)

    seedSsidProfile({ profileDir, pluginSetRoot })

    const text = readPatch()
    // 数组项不能另起一个块：那正是坏 YAML 的形态。
    expect(text.match(/^- insert:/gmu)?.length).toBe(1)
    // 它们仍挂在自己的键下，且只保留一份（出厂条目以模板为准，profile 那份整条退役）。
    expect(text).toMatch(/- id: mcp-codegraph[\s\S]*?args:[\s\S]*?- '--exclude'/u)
    expect(text.match(/- '--exclude'/gu)?.length).toBe(1)
    expect(text).toContain("          CODEGRAPH_TELEMETRY: 'off'")
  })

  it('同块的用户条目与出厂 args 共存：用户条目留下，args 不被复制过去', () => {
    makePluginSet(['@max-null/dsh-memory'])
    makeProfile()
    makePluginSetPatch([
      '- insert:',
      '    - id: mcp-codegraph',
      "      name: '@deepseek-ai/dsh-mcp-client'",
      '      config:',
      '        args:',
      "          - !!js 'process.env.SSID_MCP_CG_CLI'",
      "          - '--exclude'",
      '',
    ].join('\n'))
    makeProfilePatch([
      '- insert:',
      '    - id: mcp-codegraph',
      "      name: '@deepseek-ai/dsh-mcp-client'",
      '      config:',
      '        args:',
      "          - !!js 'process.env.SSID_MCP_CG_CLI'",
      "          - '--exclude'",
      '',
      '    - id: jenkins',
      "      name: '@deepseek-ai/dsh-mcp-client'",
      '',
    ].join('\n'))

    seedSsidProfile({ profileDir, pluginSetRoot })

    const text = readPatch()
    expect(text).toContain('- id: jenkins')
    // 用户块的正文只能是他自己那一条 —— 出厂条目的 args 若被当成「无 id 子条目」留下，
    // 这里会变成两份。
    expect(text.match(/!!js 'process\.env\.SSID_MCP_CG_CLI'/gu)?.length).toBe(1)
    expect(text.match(/- '--exclude'/gu)?.length).toBe(1)
  })
})

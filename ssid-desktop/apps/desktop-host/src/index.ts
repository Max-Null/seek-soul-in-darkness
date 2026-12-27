/** Launch the Desktop profile through the Web application and report its URL to Electron. */

import { delimiter, isAbsolute, join } from 'node:path'
import { parseArgs } from 'node:util'
import { randomUUID } from 'node:crypto'
import type { PluginOperationRunId } from '@deepseek-ai/dsh-plugin-manager/diagnostic'
import { formatFatalDiagnostic, formatFatalMessage } from './fatal-diagnostic.ts'
import { credentialsDocumentFailureOf } from '@deepseek-ai/dsh-credentials-local/document-recovery'
import { loadLayeredEnv, loadProfileDirectory, reportSkippedBundles } from '@deepseek-ai/dsh-app-boot'
import { runProfile } from '@deepseek-ai/dsh/profile-boot'
import type {} from '@deepseek-ai/dsh-client-connection'
import type {} from '@deepseek-ai/dsh-host-webserver'
import type {} from '@deepseek-ai/dsh-deepseek-account'
import { localDragResource } from './file-drag.ts'
import { resolveProfileName } from './profile-name.ts'
import * as sharedTexture from './shared-texture.ts'

import { installDesktopUpdateTaskControl } from './update-tasks.ts'
import { installDesktopQuitInspection } from './quit-inspection.ts'
import { installPlatformSessionPublisher } from './platform-session.ts'
import { installSsidNotifyPublisher } from './ssid-notify.ts'
import { installSsidKeepAwakePublisher } from './ssid-keep-awake.ts'
import { installSsidScreenshotService } from './ssid-screenshot.ts'
import { installOperationDiagnostics } from './operation-diagnostics.ts'
import { DesktopAuthenticationEnd, receiveDesktopSecret } from './authentication.ts'
import * as DesktopAuthentication from '@deepseek-ai/dsh-host-authentication-desktop'

async function main(): Promise<void> {
  const runId = randomUUID() as PluginOperationRunId
  const authentication = receiveDesktopSecret(process)
  if (process.connected) process.send?.({ type: 'starting', runId }, (error) => {
    if (error !== null) authentication.dispose()
  })
  const send = (message: object): Promise<void> => new Promise((resolve, reject) => {
    if (!process.connected || process.send === undefined) { resolve(); return }
    process.send(message, (error) => { if (error === null) resolve(); else reject(error) })
  })
  let secret: string
  try {
    secret = await authentication.secret
    authentication.signal.throwIfAborted()
  } catch (error) {
    if (!(error instanceof DesktopAuthenticationEnd)) throw error
    if (error.kind === 'shutdown') await send({ type: 'shutdown-complete' })
    if (process.connected) process.disconnect()
    return
  }
  const runtimeDir = process.argv[2] as string
  const projectDir = process.argv[3] as string
  const { values, positionals: [pnpm, nodeBin] } = parseArgs({
    args: process.argv.slice(5),
    allowPositionals: true,
    options: { 'frame-receiver-path': { type: 'string' } },
  })
  const receiverPath = values['frame-receiver-path']
  if (receiverPath !== undefined && !isAbsolute(receiverPath)) throw new Error('--frame-receiver-path must be absolute')
  // Set before the launch-environment snapshot and profile evaluation; empty means the payload sits beside the runtime directory.
  process.env.DSH_PRIMARY_RUNTIME = process.argv[4] || join(runtimeDir, '..', 'runtime', 'primary-runtime')
  const installAnchor = join(runtimeDir, 'node_modules', '@deepseek-ai', 'dsh', 'package.json')
  const loadedProfile = loadProfileDirectory('dsh', projectDir, installAnchor)
  // SSiD 纯净模式：插件把内核拖坏时的自救入口，只留官方 bundle 层、丢弃 profile patch
  // 与 home patch，因此用户看到的还是同一个思灵，只是没有第三方插件，于是进得去设置页
  // 把坏插件禁掉。按**层**判定而非逐行禁用：用户 patch 可能只是改官方行的 config，
  // 那种坏配置照样会生效，必须整层丢。全程不碰任何数据（会话 / 设置 / 记忆 / storage 原样）。
  const safeMode = process.env.SSID_SAFE_MODE === '1'
  const profile = safeMode
    ? {
      ...loadedProfile,
      layers: loadedProfile.layers.filter(layer => layer.packageName.startsWith('@deepseek-ai/')),
      patches: [],
      // 被跳过的 bundle 同样属于「本次没加载的第三方」。不跟着清掉的话，reportSkippedBundles
      // 会在「丢弃 28 层」之后紧接着把**过滤前**的跳过项再报一遍，日志读起来像是第三方仍在被
      // 处理 —— 2026-09-29 实机排查就是据此误判成「纯净模式没生效」的。
      skippedBundles: [],
    }
    : loadedProfile
  if (safeMode) {
    console.log(`ssid: 纯净模式（SSID_SAFE_MODE=1）：${String(loadedProfile.layers.length)} 层中保留官方 `
      + `${String(profile.layers.length)} 层，丢弃 ${String(loadedProfile.layers.length - profile.layers.length)} 层第三方`
      + `与 ${String(loadedProfile.patches.length)} 条 profile patch`)
  }
  reportSkippedBundles('dsh', profile)
  const application = runProfile({
    environment: loadLayeredEnv('dsh'),
    // SSiD：官方固定 `desktop`，这里改为可配、默认 `ssid`，与 Shell 侧
    // `resolveDesktopPaths` 用同一份解析结果（见 `profile-name.ts`）。
    profile: resolveProfileName(),
    resolvedProfile: { profile, installAnchor },
    patchFiles: [],
    // SSiD：官方默认 19387，与官方桌面端同端口会导致两者永远互斥（实测：一方先起，
    // 另一方 Host 报 listen EADDRINUSE、只留一个起不来的壳挂着托盘图标）。改用独立端口。
    // 上游改用 `--port 0`（系统分配）同样能避免互斥，但 SSiD 的验收脚本与用户可见的
    // GUI URL 都按固定端口写，动态端口会让这些路径每次都要重新解析，故保留固定值。
    // 并行实例（dev 与装版同时跑）需要第二个端口：`DSH_DESKTOP_HOST_PORT` 覆盖默认值。
    args: ['--no-open', '--host', '127.0.0.1', '--port', process.env.DSH_DESKTOP_HOST_PORT ?? '19388'],
    ...(pnpm === undefined ? {} : {
      packageManager: {
        command: process.execPath,
        args: ['--expose-internals', pnpm],
        env: {
          ELECTRON_RUN_AS_NODE: '1',
          DSH_DESKTOP_NODE_EXECUTABLE: process.execPath,
          PATH: `${nodeBin ?? ''}${delimiter}${process.env.PATH ?? ''}`,
        },
      },
    }),
  })
  let stopping: Promise<void> | undefined
  const dragReads = new Map<number, AbortController>()
  const dragTasks = new Set<Promise<void>>()
  const control: {
    updateTasks?: ReturnType<typeof installDesktopUpdateTaskControl>
    quitInspection?: ReturnType<typeof installDesktopQuitInspection>
  } = {}
  /** 已发出、等壳答复的截图请求。`trigger` 不需要答复（见 requestShot）。 */
  const pendingShots = new Map<number, { resolve: (ok: boolean) => void; action: string }>()
  let nextShotRequest = 0
  const requestShot = (request: { action: 'trigger' | 'apply' }): Promise<boolean | undefined> => {
    if (request.action === 'trigger') {
      // 单向：截图结果由壳直接派发页面事件给 dsh-capture，Host 拿不到也不需要信号。
      // 消息类型是 `screenshot-request`（Host → 壳）；壳回执用 `screenshot-result`。
      return send({ type: 'screenshot-request', action: 'trigger' }).then(() => undefined)
    }
    nextShotRequest += 1
    const requestId = nextShotRequest
    return new Promise<boolean>((resolve) => {
      // 壳不答（崩溃、IPC 断了）时按失败处理——比永久 pending 好排查。
      const timer = setTimeout(() => {
        if (!pendingShots.delete(requestId)) return
        console.warn(`[screenshot] ${request.action} timed out waiting for the shell`)
        resolve(false)
      }, 5_000)
      pendingShots.set(requestId, {
        action: request.action,
        resolve: (ok) => { clearTimeout(timer); resolve(ok) },
      })
      void send({ type: 'screenshot-request', action: request.action, requestId }).catch(() => {
        if (!pendingShots.delete(requestId)) return
        clearTimeout(timer)
        resolve(false)
      })
    })
  }
  const stop = (): Promise<void> => stopping ??= (async () => {
    for (const abort of dragReads.values()) abort.abort()
    await Promise.allSettled(dragTasks)
    // Startup failure is reported by main; shutdown only owns a tree that booted.
    const running = await application.catch(() => undefined)
    await running?.shutdown.shutdown(0)
    await send({ type: 'shutdown-complete' })
    if (process.connected) process.disconnect()
    // A handle a disposed plugin left open would otherwise keep the Host alive past the shell's graceful
    // deadline; a startup failure keeps its own diagnostic exit.
    if (running !== undefined) process.exit()
  })()
  process.on('message', (message: unknown) => {
    if (typeof message !== 'object' || message === null || !('type' in message)) return
    if (message.type === 'shutdown') { void stop(); return }
    if (message.type === 'screenshot-result') {
      // 消息形状是运行时的（IPC 边界），所以先收窄再用；`requestId` 先取成局部
      // 常量，`Number.isSafeInteger` 之后 TypeScript 才认它是 number。
      if (!('requestId' in message)) return
      const requestId = message.requestId
      if (!Number.isSafeInteger(requestId)) return
      const pending = pendingShots.get(Number(requestId))
      if (pending === undefined) return
      pendingShots.delete(Number(requestId))
      pending.resolve('ok' in message && message.ok === true)
      return
    }
    if (message.type === 'file-drag-cancel') {
      if ('requestId' in message && typeof message.requestId === 'number') dragReads.get(message.requestId)?.abort()
      return
    }
    if (message.type === 'file-drag-resource') {
      if (!('requestId' in message) || typeof message.requestId !== 'number' || !Number.isSafeInteger(message.requestId)
        || !('address' in message) || typeof message.address !== 'string') return
      const { requestId, address } = message
      const abort = new AbortController()
      dragReads.set(requestId, abort)
      const task = (async () => {
        try {
          if (stopping !== undefined) throw new Error('Host stopping')
          const { ctx } = await application
          const resource = await localDragResource(ctx, address, abort.signal)
          await send({ type: 'file-drag-resource', requestId, resource })
        } catch (error) {
          if (!abort.signal.aborted) console.error(error)
          await send({ type: 'file-drag-resource', requestId, resource: null, error: 'File drag resource unavailable' })
        } finally { dragReads.delete(requestId) }
      })().catch((error: unknown) => { console.error(error) })
      dragTasks.add(task)
      void task.finally(() => { dragTasks.delete(task) })
      return
    }
    if (message.type === 'quit-inspection') {
      if (!('requestId' in message) || !Number.isSafeInteger(message.requestId)) return
      const requestId = message.requestId
      void (async () => {
        try {
          if (stopping !== undefined || control.quitInspection === undefined) throw new Error('desktop quit: Host is unavailable')
          const inspection = await control.quitInspection()
          await send({ type: 'quit-inspection', requestId, ...inspection })
        } catch (error) {
          // The shell treats an unknown state as interruptible work and asks before quitting.
          await send({ type: 'quit-inspection', requestId, activeTasks: true, scheduledTasks: false,
            error: error instanceof Error ? error.message : String(error) })
        }
      })().catch((error: unknown) => { console.error(error) })
      return
    }
    if (message.type !== 'update-tasks' || !('requestId' in message) || !Number.isSafeInteger(message.requestId)
      || !('action' in message) || !['inspect', 'lock', 'unlock'].includes(String(message.action))) return
    void (async () => {
      try {
        if (stopping !== undefined || control.updateTasks === undefined) throw new Error('desktop update: Host is unavailable')
        const work = await control.updateTasks(message.action as 'inspect' | 'lock' | 'unlock')
        await send({ type: 'update-tasks', requestId: message.requestId, work })
      } catch (error) {
        await send({ type: 'update-tasks', requestId: message.requestId, work: null,
          error: error instanceof Error ? error.message : String(error) })
      }
    })().catch((error: unknown) => { console.error(error) })
  })
  const onAuthenticationEnd = (): void => { void stop() }
  authentication.signal.addEventListener('abort', onAuthenticationEnd, { once: true })
  if (authentication.signal.aborted) onAuthenticationEnd()
  process.once('disconnect', () => { void stop() })
  const { ctx } = await application
  const canPublish = (): boolean => stopping === undefined && process.connected && !authentication.signal.aborted
  if (!canPublish()) return
  ctx.effect(() => () => {
    authentication.signal.removeEventListener('abort', onAuthenticationEnd)
    authentication.dispose()
  }, 'desktop-host: authentication channel')
  installOperationDiagnostics(ctx, record => send({ type: 'plugin-operation', record }), 32, runId)
  control.updateTasks = installDesktopUpdateTaskControl(ctx)
  control.quitInspection = installDesktopQuitInspection(ctx)
  if (receiverPath !== undefined) ctx.provide('desktopFrameReceiver', { path: receiverPath })
  await ctx.plugin(sharedTexture)
  installPlatformSessionPublisher(ctx, (session) => {
    if (process.connected) process.send?.({ type: 'platform-session', session })
  })
  // SSiD 截图：把壳的截图能力注册成服务，供 dsh-capture 的 host 半 `ctx.get` 取用。
  // 服务方法只做一件事——把动作转成 IPC 发给壳（`requestShot`），**不要**在这里回头
  // `ctx.get` 取自己注册的服务：那会形成「取服务 → 调 trigger → 再取服务」的无限递归
  // （2026-09-26 实测：路由返回 500 Maximum call stack size exceeded）。
  installSsidScreenshotService(ctx, requestShot)
  installSsidNotifyPublisher(ctx, (event) => {
    if (process.connected) process.send?.({ type: 'ssid-notify', ...event })
  })
  // SSiD 保活：与通知**分道**（见 ssid-keep-awake.ts 的文件头）——保活要任何
  // turn/end 都递减计数，而通知只在 completed 时播报，所以不能共用一条通道。
  installSsidKeepAwakePublisher(ctx, (phase) => {
    if (process.connected) process.send?.({ type: 'ssid-keep-awake', phase })
  })
  await ctx.plugin(DesktopAuthentication, { readSecret: () => secret }).await()
  if (!canPublish()) return
  const admission = ctx.connection.authentication.authenticate({
    headers: { cookie: `dsh-desktop-session=${secret}` },
  })
  if ('rejection' in admission) throw new Error('Desktop authentication provider did not accept its startup credential')
  const url = `${ctx.webServer.protocol}//127.0.0.1:${String(ctx.webServer.port)}/`
  const injections = ctx.webServer.collectIndexInjections(admission.peer)
  if (!canPublish()) return
  process.send?.({ type: 'ready', url, injections }, (error) => { if (error !== null) console.error(error) })
}

if (import.meta.main) {
  main().catch((error: unknown) => {
    const message = formatFatalMessage(error)
    // The shell receives the complete inspected error here, not through stderr:
    // stderr bytes and this IPC message race, and the shell reports the first
    // failure it sees.
    const diagnostic = formatFatalDiagnostic(error)
    // The credential store is a required startup entry, so its rejection of the document arrives here
    // inside the startup failure; the shell offers its specific recovery only when the Host names the document.
    const credentialsDocument = credentialsDocumentFailureOf(error)
    if (process.connected) {
      process.send?.(
        { type: 'fatal', message, diagnostic, ...credentialsDocument === undefined ? {} : { credentialsDocument } },
        (error) => { if (error !== null) console.error(error) },
      )
    }
    console.error(error)
    process.exitCode = 1
    if (process.connected) process.disconnect()
  })
}

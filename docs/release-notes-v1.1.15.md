# v1.1.15

**发布日期**：2026-12-27

## 内置升级

- DSH 内核：`0.3.0-rc.2` → **`0.4.0-rc.1`**（跨一个 minor，共 1234 个提交；中间 `0.3.0-rc.3/rc.4/rc.5` 与 `0.4.0-alpha.1–3` 一并进入本版）

## 新增

- **会话全文搜索**（`session-search` / `session-search-sqlite`）。
- **workspace 环境模型**（多目录）、**auxiliary 辅助模型**。
- **review 工作台**、`ui-code-viewer`、`ui-worktree`。
- **Computer Use 默认开启**（`ui-cua.enabled` / `offerSkill` 默认 `true`）：`cua` / `cua_run_code` 与窗口预览。

## 调整

- **随包插件跟到最新**：`@changfenhuang/dsh-genui` 0.22.0、`dsh-dream-skin` 12.19.0、`dsh-wechat` 0.19.0、`dsh-context` 0.100.1、`dsh-better-sidebar` 0.36.0、`dsh-session-manager` 0.8.5、`dsh-meme` 0.2.1、`ds-harness-remote` 0.6.12、`@chaiyahang/dsh-scratchpad` 0.9.3。

- **`@max-null` 插件适配 0.4**（peer 范围补 `>=0.4.0-alpha.1 <0.4.1-0` 并重发）：`dsh-achievements` 0.1.7、`dsh-allostasis` 0.6.5、`dsh-chat-rail` 0.6.15、`dsh-chinese-thinking` 0.3.2、`dsh-draft-polish` 0.2.7、`dsh-habit` 0.2.5、`dsh-jubensha` 0.1.3、`dsh-memory` 0.23.2、`dsh-node-appearance` 0.11.3（含 12-15 已发的 0.11.2 新功能）、`dsh-plugin-center` 0.5.4、`dsh-skill-mcp-center` 0.8.5、`dsh-tone-layer` 0.2.1、`dsh-guardian` 0.2.3；随包的 `dsh-ssid-panels` 0.2.2。

- **`dsh-better-sidebar` 的 vendor 基线**跟到 npm 0.36.0 整包（`shell/profile-template/vendor/dsh-better-sidebar`）。

- **模板 overrides** 清理 13 条上游已删包的死 pin，其余 198 条从 `0.3.0-rc.2` 升到 `0.4.0-rc.1`。

## 修复

- **`dsh-ssid-panels` 复制会话后侧栏分组丢失**：`Workspace.path` 在 0.4 已删，改用 `ctx.workspaceRegistry.resolveByPath(real)`（此前 `workspaces.find(w => w.path === real)` 恒不命中、attach 静默失效）。

- **`dsh-allostasis` 的类型合并迁到 `@deepseek-ai/dsh-llm/types`**（0.4 起 `MessageSourceMap` 不再在包根合并）。

- **壳 `file-drag` 读 `WorkspaceFileScope` 的 `roots`**（`workspaceRoot` 已删）：随上游 0.4 自动适配。

- **Windows 自绘标题栏**：`preload-caption`（上游 0.4 新增）接管 `installCaptionMenu` 与标题栏标记，`preload-windows` 只负责调色板 + 语言 IPC；窗口外观 IPC 保持 4 参（`_language, color, symbolColor`）。

- **`ru_RU` 安装器文案**：合入上游的 credentials 新键并保留「思灵」品牌。

## 更新说明

- **会话兼容（按会话的单向门）**：会话格式仍是 v4；事件词汇表 66 → 67，新增 `environment/change`（**无 `ignorable`，事件门 5 → 6**）；`SessionOrigin` 三值不变；`requiredStartupEntryIds` 10 → 11（+`credentials`）。**旧内核遇到含 `environment/change` 的会话会拒读；升级后一旦产生该事件，回退到 0.3.0-rc.2 就打不开那些会话。**

- **存储域 v2 → v3**：`workspace` / `schedule` 首次启动自动升级并写 v3；更早版本以 `version-mismatch` 拒读、其 Web 不启动 workspace registry。**不可逆**——升级前快照在 `.dsh/profiles/ssid/*.bak-pre-0.4.0-rc.1` 与 `.dsh/storages-ssid/*.bak-pre-0.4.0-rc.1`。

- **profile 自动摘除 `dsh-experimental-ralph-bundle`**（`RETIRED_BUNDLES` 含它）：首启从 profile manifest 摘除并重写，**回退不撤销**；模板本就没有该 bundle。

- **`ui-cua` / `offerSkill` 默认开启**：patch 里未写显式开关，升级后默认启用 CUA。

- **回退锚点**：`ssid-releases/ssid-1.1.14-win-x64-unsigned.exe`。

- **macOS 版**：本版只有 Windows x64 未签名包，mac 包走 GitHub Actions 另行构建。

## 下载与校验

| 资产 | 大小 | SHA256 |
|---|---|---|
| `ssid-1.1.15-win-x64-unsigned.exe` | 454.1 MB | `FC65397CC804085F85551ADC905A9B8C823E92BBAD0D5CD2FF379CD2B344D181` |
| `ssid-1.1.15-win-x64-unsigned.exe.blockmap` | 0.5 MB | `39A2145A4BC9FF09F4287C8E9CC5110F5C54B2ECCBDC3D333D52E998CD873ACF` |

安装包未签名，SmartScreen 会提示，属预期。

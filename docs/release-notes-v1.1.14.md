# v1.1.14

**发布日期**：2026-12-15（重发）

## 内置升级

- DSH 内核：`0.2.2-rc.5` → **`0.3.0-rc.2`**（跨 0.2.3 与 0.3.0 两个 minor，共 5068 个提交；0.2.3 线没有 RC，内容一并进入本版）

## 新增

- **代码审阅页**、**时间线**、**会话状态面板**与**会话未读**标记。
- **MCP / CLI 连接器与账号授权**，以及 **Web 远程连接**。
- **DeepSeek 会话导入 + 聊天模式**、**语音输入 / 朗读**、**侧栏对话**与 **IM**。

## 调整

- **随包插件跟到最新**：`@changfenhuang/dsh-genui` 0.18.1、`ds-harness-remote` 0.6.11、`dsh-better-sidebar` 0.35.1、`dsh-context` 0.95.3、`dsh-dream-skin` 11.29.0、`dsh-meme` 0.2.0、`dsh-session-manager` 0.8.0、`dsh-wechat` 0.17.2、`@chaiyahang/dsh-scratchpad` 0.9.0、`@playwright/mcp` 0.0.87。

- **`@max-null` 插件适配 0.3.0**：`dsh-skill-mcp-center` 0.8.4、`dsh-memory` 0.23.1、`dsh-jubensha` 0.1.2、`dsh-achievements` 0.1.6、`dsh-allostasis` 0.6.4、`dsh-node-appearance` 0.11.1、`dsh-plugin-center` 0.5.3；随包的 `dsh-capture` 0.4.1 与 `dsh-ssid-panels` 0.2.1 同步更新。其余声明 React 的插件已跟到 React 19 类型与 0.3.0 dev 依赖并重编译。

- **`dsh-guardian` 不再随包**（模板已摘除）。

- **设备目录默认挂载**（`device-hub` / `ui-device-info`）：已认证浏览器把设备展示信息上报到**本机 Host** 的内存目录；不向外部网络发送。

## 修复

- **MCP 面板在 0.3.0 下能刷出状态**：`dsh-skill-mcp-center` 0.8.4 改用 `ctx.tools.getAll()`（`ToolsService.schemas()` 在 0.3.0 已删除，否则面板轮询会 TypeError）。

- **记忆写入不再被 UI 监听器抛错连累**：`dsh-memory` 0.23.1 给 `memory/changed` 的 11 处发出加了 try/catch（0.3.0 的 `ctx.emit` 会把监听器错误聚成 `AggregateError` 抛出）。

- **剧本杀 AI 玩家恢复上桌**：`dsh-jubensha` 0.1.2 从已删除的 `agentTeams.spawnTeammate` / `listMembers` 迁移到 `ctx.subagents.startActivation` / `listDescendants`。

- **升级后所有会话报 `system/message` 非 JSON 可序列化**：旧 profile 里遗留的 `dsh-meme` 0.1.62 真实目录会被启动时自动备份，并改回随包 0.2.0 的目录链接；旧插件推入的 system-prompt section 缺少 `order` 的问题随之消失，第一份 `system/message` 能正常写入。

## 更新说明

- **本版于 2026-12-15 重发（版本号仍为 1.1.14）**：修复升级后所有会话报 `system/message` 非 JSON 可序列化的问题（profile 里的旧 `dsh-meme` 实体自愈为随包 0.2.0 链接）；并把原 1.1.14 没跟到最新的 `@changfenhuang/dsh-genui`（0.18.1）与 `dsh-context`（0.95.3）升到 npm 最新。

- **会话兼容（按会话的单向门）**：会话格式仍是 v4；事件词汇表 64 → 66，新增 `workspace-root/change` 与 `action-cards/decision`；`SessionOrigin` 扩为 `'subagent' | 'side' | 'rewind'`（旧内核遇到 `side` / `rewind` 会在 header 校验阶段判 corrupt）。**升级后默认组合不写这些值；一旦产生，回退到 0.2.2-rc.5 就打不开那些会话。**

- **profile 自动摘除两条退役 bundle**：`deepseek-chat-import`、`personalized-recommendations`（功能不丢，web-app 已自带挂载）。摘除会写回 profile manifest，**回退内核不会撤销**；升级前快照在 `.ssid-build/upgrade-anchors/2026-12-14-pre-0.3.0-rc.2/`。

- **回退锚点**：`ssid-releases/ssid-1.1.13-win-x64-unsigned.exe`。

- **macOS 版**：本版只有 Windows x64 未签名包，mac 包走 GitHub Actions 另行构建。

## 下载与校验

| 资产 | 大小 | SHA256 |
|---|---|---|
| `ssid-1.1.14-win-x64-unsigned.exe` | 452.0 MB | `8A9CE0AE2613056BCDFDA0EA78512246C8B11499B5593C0B04A735BC94C7826E` |
| `ssid-1.1.14-win-x64-unsigned.exe.blockmap` | 0.5 MB | `C2185AA44D952D0A8917B5B73D2EDB12F9AE892FF4F06426B50D16217F51CE7F` |

安装包未签名，SmartScreen 会提示，属预期。

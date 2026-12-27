/** Electron Node-mode child lifecycle for the shared Web application. */

import { spawn, type ChildProcess, type Serializable } from 'node:child_process'
import { DesktopParentAuthentication } from './parent-authentication.ts'
import { join } from 'node:path'
import { z } from 'zod'
import type { PlatformSession } from '@deepseek-ai/dsh-deepseek-account'
import { parsePluginOperationRecord, type PluginOperationRecord, type PluginOperationRunId } from '@deepseek-ai/dsh-plugin-manager/diagnostic'
import { desktopNodeEnvironment } from './node-environment.ts'
import { createHostLogSink, hostLogPath, type HostLogSink } from './ssid/host-log.ts'
import { invalidCredentialsDocument, parseCredentialsDocumentFailure } from '@deepseek-ai/dsh-credentials-local/document-recovery'

/** The parts of a spawned Host process a {@link DesktopHostChannel} uses; a `ChildProcess` satisfies it. */
export interface DesktopHostChild {
  readonly pid?: number | undefined
  readonly connected: boolean
  send(message: Serializable, callback?: (error: Error | null) => void): boolean
  kill(signal?: NodeJS.Signals): boolean
}

/**
 * An additional message exchange over one Host process's IPC channel, owned by a Main feature.
 * `attach` runs once per spawned Host before any message arrives.
 */
export interface DesktopHostChannel {
  /**
   * @param child - The spawned Host process; the channel sends on it only while it is connected.
   * @param host - `fail` reports an unexpected Host failure; `stopping` is true once Main requested teardown.
   * @returns Receiver offered every Host message first; true claims the message, false leaves it to the shell events.
   */
  attach(child: DesktopHostChild, host: { fail(error: Error): void; stopping(): boolean }): (message: unknown) => boolean
}

interface ReadyEvent {
  readonly type: 'ready'
  readonly url: string
  readonly injections?: readonly unknown[] | undefined
}

interface FatalEvent {
  readonly type: 'fatal'
  readonly message: string
  /** The Host's complete inspected error: stack, enumerable properties, cause chain. */
  readonly diagnostic?: string
  /** The rejected credentials document behind the failure; a malformed value is ignored, never a reason to drop the event. */
  readonly credentialsDocument?: unknown
}

interface PlatformSessionEvent {
  readonly type: 'platform-session'
  readonly session: PlatformSession | null
}

/** SSiD 通知事件：壳按 `~/.ssid/notify.json` 决定是否投递为原生通知。 */
interface SsidNotifyEvent {
  readonly type: 'ssid-notify'
  readonly scene: 'replyDone' | 'approval' | 'question'
  readonly toolName?: string
  readonly startedAt?: number
  readonly endedAt?: number
}

/** 截图浮层可执行的动作。`trigger` 开浮层，`apply` 改配置后重注册全局热键。 */
type SsidScreenshotAction = 'trigger' | 'apply'

/** 保活状态机关心的两个事实。 */
type SsidKeepAwakePhase = 'turnStart' | 'turnEnd'

/**
 * 保活事实（Host → 壳）。
 *
 * 与 `ssid-notify` **分道**：保活要任何 `turn/end` 都递减计数，通知只在
 * `reason.kind === 'completed'` 时播报。合并成一条会让中断的回合漏减，保活再也释放不掉。
 */
interface SsidKeepAwakeEvent {
  readonly type: 'ssid-keep-awake'
  readonly phase: SsidKeepAwakePhase
}

/**
 * Host 请壳执行一次截图动作（**Host → 壳**方向）。
 *
 * 截图浮层与全局快捷键都在 Electron 主进程，Host 子进程没有这些 API；这条消息
 * 是唯一的通道。`apply` 带 `requestId`（要等壳回执才知道键位是否占上），
 * `trigger` 不带（单向——截图结果由壳直接派发页面事件给 dsh-capture，Host 不需要信号）。
 */
interface SsidScreenshotRequestEvent {
  readonly type: 'screenshot-request'
  readonly action: SsidScreenshotAction
  readonly requestId?: number
}

/** 壳对一次 `apply` 的答复。`trigger` 是单向的，壳不回执。 */
interface SsidScreenshotResultEvent {
  readonly type: 'screenshot-result'
  readonly requestId: number
  readonly ok: boolean
  /** 壳执行失败时的原因；与另外两条控制答复保持同一字段。 */
  readonly error?: string
}

type DesktopHostEvent = ReadyEvent | FatalEvent | PlatformSessionEvent | SsidNotifyEvent | SsidScreenshotRequestEvent
  | SsidScreenshotResultEvent | SsidKeepAwakeEvent | {
    readonly type: 'starting'
    readonly runId: PluginOperationRunId
  } | { readonly type: 'shutdown-complete' } | {
    readonly type: 'file-drag-resource'
    readonly requestId: number
    readonly resource: { readonly path: string; readonly sha256: string; readonly size: number } | null
    readonly error?: string
  } | {
    readonly type: 'update-tasks'
    readonly requestId: number
    readonly work: 'session' | 'background' | null
    readonly error?: string
  } | {
    readonly type: 'quit-inspection'
    readonly requestId: number
    readonly activeTasks: boolean
    readonly scheduledTasks: boolean
    readonly error?: string
  }

/** Correlated answer to one shell control request. */
type DesktopHostControlResponse = Extract<DesktopHostEvent, { readonly requestId: number }>

/** What quitting now would affect, as reported by the Host. */
export interface DesktopQuitInspection {
  readonly activeTasks: boolean
  readonly scheduledTasks: boolean
}

/** Quit inspection deadline; a slower Host counts as unknown work and the shell asks before quitting. */
export const QUIT_INSPECTION_DEADLINE_MS = 2_000

const MAX_HOST_DIAGNOSTIC_CHARS = 64 * 1024
const runIdSchema = z.uuid()

function isOwnedHostUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false
  try {
    const url = new URL(value)
    return (url.protocol === 'http:' || url.protocol === 'https:')
      && url.hostname === '127.0.0.1' && url.username === '' && url.password === ''
      && url.pathname === '/' && url.search === '' && url.hash === ''
  } catch (_invalidUrl) {
    return false
  }
}

function isDesktopHostEvent(message: unknown): message is DesktopHostEvent {
  if (typeof message !== 'object' || message === null || !('type' in message)) return false
  const candidate = message as Record<string, unknown>
  switch (candidate.type) {
    case 'starting':
      return runIdSchema.safeParse(candidate.runId).success
    case 'shutdown-complete':
      return true
    case 'ready':
      return isOwnedHostUrl(candidate.url)
    case 'platform-session': {
      const session = candidate.session
      if (session === null) return true
      if (typeof session !== 'object' || !('origin' in session) || !('token' in session)
        || typeof session.origin !== 'string' || typeof session.token !== 'string' || session.token.length === 0) return false
      if (!('userId' in session) || (session.userId !== null
        && (typeof session.userId !== 'string' || session.userId.length === 0))) return false
      if ('embeddedPageDist' in session && typeof session.embeddedPageDist !== 'string') return false
      if ('requestHeaders' in session && (typeof session.requestHeaders !== 'object' || session.requestHeaders === null
        || Array.isArray(session.requestHeaders)
        || Object.entries(session.requestHeaders).some(([name, value]) => typeof value !== 'string'
          || name !== name.toLowerCase() || /[\r\n]/.test(value)
          || ['authorization', 'x-dsh-auth-token', 'host', 'content-length', 'transfer-encoding', 'connection', 'content-type'].includes(name)))) return false
      try {
        const url = new URL(session.origin)
        return url.origin === session.origin && !url.username && !url.password
          && (url.protocol === 'https:' || (url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)))
      } catch { return false }
    }
    case 'ssid-notify': {
      const scene = candidate.scene
      if (scene !== 'replyDone' && scene !== 'approval' && scene !== 'question') return false
      if ('toolName' in candidate && typeof candidate.toolName !== 'string') return false
      if ('startedAt' in candidate && typeof candidate.startedAt !== 'number') return false
      if ('endedAt' in candidate && typeof candidate.endedAt !== 'number') return false
      return true
    }
    case 'fatal':
      return typeof candidate.message === 'string' && (candidate.diagnostic === undefined || typeof candidate.diagnostic === 'string')
    case 'update-tasks':
      return Number.isSafeInteger(candidate.requestId) && (candidate.work === null || candidate.work === 'session' || candidate.work === 'background')
        && (candidate.error === undefined || typeof candidate.error === 'string')
    case 'file-drag-resource': {
      const resource = candidate.resource
      return Number.isSafeInteger(candidate.requestId) && (candidate.error === undefined || typeof candidate.error === 'string')
        && (resource === null || (typeof resource === 'object' && 'path' in resource && typeof resource.path === 'string'
          && 'sha256' in resource && typeof resource.sha256 === 'string' && /^[a-f0-9]{64}$/u.test(resource.sha256)
          && 'size' in resource && typeof resource.size === 'number' && Number.isSafeInteger(resource.size) && resource.size >= 0))
    }
    case 'quit-inspection':
      return Number.isSafeInteger(candidate.requestId) && typeof candidate.activeTasks === 'boolean'
        && typeof candidate.scheduledTasks === 'boolean' && (candidate.error === undefined || typeof candidate.error === 'string')
    case 'screenshot-request': {
      if (candidate.action !== 'trigger' && candidate.action !== 'apply') return false
      // `trigger` 单向（无 requestId）；`apply` 必须带配对号，否则壳无法回执。
      return candidate.requestId === undefined
        ? candidate.action === 'trigger'
        : Number.isSafeInteger(candidate.requestId)
    }
    case 'screenshot-result':
      return Number.isSafeInteger(candidate.requestId) && typeof candidate.ok === 'boolean'
    case 'ssid-keep-awake':
      return candidate.phase === 'turnStart' || candidate.phase === 'turnEnd'
    default:
      return false
  }
}

async function exitsWithin(exit: Promise<void>, milliseconds: number): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<false>((resolve) => {
    timer = setTimeout(() => { resolve(false) }, milliseconds)
    timer.unref()
  })
  try {
    return await Promise.race([exit.then(() => true), timeout])
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}

/** Host readiness plus the parent-owned credential used only by the main process. */
export interface DesktopHostReady {
  readonly url: string
  readonly injections?: readonly unknown[] | undefined
  /** Cookie header for the owned Host; synthesized locally and never received from the renderer. */
  readonly authenticationCookie: string
}

/** The child has exited, but task teardown did not finish successfully. */
export class DesktopHostUncleanExitError extends Error {}

/**
 * A Host failure reported over IPC before the process exited. `message` is what
 * the Host chose to show; `diagnostic` is its complete inspected error, kept
 * separately so a crash report can print it verbatim instead of a string escaped
 * inside another error's properties.
 */
export class DesktopHostFatalError extends Error {
  readonly #diagnostic: string | undefined

  /**
   * @param message - The Host's failure message.
   * @param diagnostic - The Host's inspected error, when the Host supplied one.
   */
  constructor(message: string, diagnostic: string | undefined) {
    super(message)
    this.#diagnostic = diagnostic
  }

  /** The Host's inspected error; a getter so `util.inspect` of this error does not repeat it as an escaped property. */
  get diagnostic(): string | undefined { return this.#diagnostic }
}

/** Launch configuration and Main-process listeners for one Desktop Host. */
export interface DesktopHostProcessOptions {
  /** Loopback inspector port for workspace development. */
  readonly inspectPort?: number | undefined
  /** Environment inherited by the Host and its plugin subprocesses. Defaults to the current process environment. */
  readonly environment?: NodeJS.ProcessEnv
  /** Dependency payload exposed to the profile as `DSH_PRIMARY_RUNTIME`. */
  readonly primaryRuntime?: string
  /** Bundled pnpm entry and Node launcher directory, scoped to package operations. */
  readonly packageManager?: { readonly pnpm: string; readonly nodeBin: string }
  /** Absolute path of the receiver preinstalled by Desktop. */
  readonly frameReceiverPath?: string
  /** Receives the first unexpected child failure, including after readiness. */
  readonly onFailure?: ((error: Error) => void) | undefined
  /** Private credential updates for embedded Platform views. */
  readonly onPlatformSession?: (session: PlatformSession | null) => void
  /** Diagnostic sink; malformed records are ignored without failing the Host. */
  readonly onPluginOperation?: (record: PluginOperationRecord) => void
  /** SSiD notification events; the shell renders them as native notifications. */
  readonly onSsidNotify?: (event: SsidNotifyEvent) => void
  /** SSiD 截图：Host 的插件请求壳执行一次截图动作（壳回 `ok` 作为答复）。 */
  readonly onScreenshot?: (action: SsidScreenshotAction) => Promise<boolean>
  /** SSiD 保活：Host 上报一轮的开始/结束，壳据此持有或释放 `powerSaveBlocker`。 */
  readonly onKeepAwake?: (phase: SsidKeepAwakePhase) => void
  /** Feature exchanges attached before the spawned Host sends its first message. */
  readonly channels?: readonly DesktopHostChannel[]
}

/** One Web backend running under the Electron executable in Node mode. */
export class DesktopHostProcess {
  readonly #authentication = new DesktopParentAuthentication()
  private runId: PluginOperationRunId | undefined
  private child: ChildProcess | undefined
  private readyResolve!: (ready: DesktopHostReady) => void
  private readyReject!: (error: Error) => void
  private readonly readyPromise = new Promise<DesktopHostReady>((resolve, reject) => {
    this.readyResolve = resolve
    this.readyReject = reject
  })
  private exitPromise: Promise<void> | undefined
  private stderr = ''
  /** Host 输出的落盘目标；首次 `start()` 打开，Host 退出时关闭。 */
  private hostLog: HostLogSink | undefined
  private failureReported = false
  private stopping = false
  private shutdownCompleted = false
  private nextControlId = 1
  private readonly controlRequests = new Map<number, {
    resolve: (response: DesktopHostControlResponse) => void
    reject: (error: Error) => void
  }>()

  /**
   * @param node - Absolute Electron executable in Node mode.
   * @param runtimeDir - Immutable packages carried by the current application.
   * @param projectDir - Desktop plugin profile and child working directory.
   * @param options - Launch configuration and listeners for this child.
   */
  constructor(
    private readonly node: string,
    private readonly runtimeDir: string,
    private readonly projectDir: string,
    private readonly options: DesktopHostProcessOptions = {},
  ) {}

  /**
   * Start this child once and await its Web application URL.
   * @returns Ready facts supplied by the child after application startup.
   */
  async start(): Promise<DesktopHostReady> {
    if (this.child !== undefined) return this.readyPromise
    const entry = join(this.runtimeDir, 'node_modules', '@deepseek-ai', 'dsh-desktop-host', 'lib', 'index.js')
    const { inspectPort, primaryRuntime, packageManager, frameReceiverPath, environment = process.env, channels = [] } = this.options
    const child = spawn(this.node, [
      '--expose-internals',
      ...(inspectPort === undefined ? [] : [`--inspect=127.0.0.1:${String(inspectPort)}`]),
      entry,
      this.runtimeDir,
      this.projectDir,
      // Empty asks the Host for the payload beside its runtime directory, so that layout has one owner.
      primaryRuntime ?? '',
      ...packageManager === undefined ? [] : [packageManager.pnpm, packageManager.nodeBin],
      ...(frameReceiverPath === undefined ? [] : ['--frame-receiver-path', frameReceiverPath]),
    ], {
      cwd: this.projectDir,
      env: desktopNodeEnvironment(this.node, undefined, environment),
      stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
    })
    this.child = child
    // Host 的异常原本没有去处：stdout 在 GUI 进程里没有控制台可去，stderr 只留在内存
    // 供崩溃时拼诊断。排查 `present.open` 500 时因此拿不到堆栈 —— 两路同时落盘，
    // 见 ssid/host-log.ts。
    const hostLog = this.hostLog = createHostLogSink(hostLogPath(environment))
    child.stderr?.setEncoding('utf8')
    child.stderr?.on('data', (chunk: string) => {
      this.stderr = (this.stderr + chunk).slice(-MAX_HOST_DIAGNOSTIC_CHARS)
      hostLog.write(chunk)
    })
    child.stdout?.setEncoding('utf8')
    child.stdout?.on('data', (chunk: string) => { hostLog.write(chunk) })
    child.stdout?.pipe(process.stdout)
    const receivers = channels.map(channel => channel.attach(child, {
      fail: (error) => { this.fail(error) },
      stopping: () => this.stopping,
    }))
    child.on('message', (message: unknown) => {
      if (typeof message === 'object' && message !== null && 'type' in message && message.type === 'plugin-operation') {
        const record = 'record' in message ? parsePluginOperationRecord(message.record) : undefined
        if (record !== undefined && record.runId === this.runId) {
          try { this.options.onPluginOperation?.(record) }
          catch (_error) {
            // Diagnostic persistence cannot invalidate the Host's business IPC channel.
            console.error('desktop plugin operation diagnostic sink failed')
          }
        }
        return
      }
      if (receivers.some(receive => receive(message))) return
      if (!isDesktopHostEvent(message)) {
        this.fail(new Error('dsh desktop host sent an invalid IPC event'))
        child.kill('SIGTERM')
        return
      }
      if (message.type === 'starting') {
        if (this.runId === undefined && !this.failureReported && !this.stopping) {
          this.runId = message.runId
          void this.#authentication.deliver(child).catch((error: unknown) => {
            this.fail(error instanceof Error ? error : new Error(String(error)))
            child.kill('SIGTERM')
          })
        }
      }
      else if (message.type === 'ready') {
        void this.#authentication.readyCookie().then((authenticationCookie) => {
          if (this.failureReported || this.stopping) return
          this.readyResolve({ url: message.url, injections: message.injections, authenticationCookie })
        }, (error: unknown) => {
          this.fail(error instanceof Error ? error : new Error(String(error)))
          child.kill('SIGTERM')
        })
      }
      else if (message.type === 'platform-session') this.options.onPlatformSession?.(message.session)
      else if (message.type === 'ssid-notify') this.options.onSsidNotify?.(message)
      else if (message.type === 'ssid-keep-awake') this.options.onKeepAwake?.(message.phase)
      // 截图动作：Host 的插件经 `ssid.shell.screenshot` 发起，壳在这里执行。
      else if (message.type === 'screenshot-request') void this.answerScreenshot(message)
      else if (message.type === 'shutdown-complete') {
        if (this.stopping) this.shutdownCompleted = true
        else this.fail(new Error('dsh desktop host acknowledged an unrequested shutdown'))
      }
      else if (message.type === 'fatal') {
        const error = new DesktopHostFatalError(message.message, message.diagnostic)
        // The Host's typed rejection is rebuilt as the cause, so recovery routes on its name and code as it would in the Host.
        const rejected = parseCredentialsDocumentFailure(message.credentialsDocument)
        if (rejected !== undefined) {
          error.cause = invalidCredentialsDocument(rejected.path, rejected.issue, `credentials-local: the Host rejected the document at ${rejected.path}`)
        }
        this.fail(error)
      }
      else {
        const request = this.controlRequests.get(message.requestId)
        if (message.error === undefined) request?.resolve(message)
        else request?.reject(new Error(message.error))
      }
    })
    child.once('error', (error) => { this.fail(error) })
    this.exitPromise = new Promise<void>((resolve) => {
      child.once('close', (code) => {
        // `close` 在 stdio 流关闭之后触发，Host 的输出此时已全部投递，可以安全收尾。
        const log = this.hostLog
        this.hostLog = undefined
        void log?.close()
        const suffix = this.stderr.trim() === '' ? '' : `: ${this.stderr.trim()}`
        if (code !== 0 && code !== null) this.fail(new Error(`dsh desktop host exited with ${String(code)}${suffix}`))
        else this.fail(new Error(`dsh desktop host stopped${suffix}`))
        resolve()
      })
    })
    return this.readyPromise
  }

  /**
   * Inspect active work or lock request admission for update handoff.
   * @param action - Read-only inspection, admission lock, or recovery unlock.
   * @returns Affected work or null when idle. Locking waits briefly for admitted requests before inspection.
   */
  async updateTasks(action: 'inspect' | 'lock' | 'unlock'): Promise<'session' | 'background' | null> {
    const response = await this.control({ type: 'update-tasks', action }, 10_000, 'desktop update: task inspection timed out', 'desktop update')
    if (response.type !== 'update-tasks') throw new Error('desktop update: Host answered with a different control response')
    return response.work
  }

  /**
   * 转达 Host 的一次截图动作请求，并把壳的结果答复回去。
   *
   * `trigger` 也要回一条：Host 侧等的是「壳收到了」这个事实本身，用不到成功位，
   * 但回一条能让它的 5 秒兜底定时器立刻清掉，而不是每次截图都空等。
   * @param request - 宿主发来的动作与配对号。
   */
  private async answerScreenshot(request: SsidScreenshotRequestEvent): Promise<void> {
    let ok = false
    let error: string | undefined
    try {
      ok = this.options.onScreenshot === undefined ? false : await this.options.onScreenshot(request.action)
    } catch (caught) {
      // `caught` 是 IPC 边界的未知值，按惯例取 message 字符串。
      error = caught instanceof Error ? caught.message : String(caught)
      console.warn('[screenshot] shell action failed:', error)
      ok = false
    }
    // `trigger` 是单向的：没有配对号就不回执——回一条 `requestId: undefined` 会被
    // Host 侧的事件校验判为非法，直接 kill 掉整个 Host 子进程（2026-09-26 实测）。
    if (request.requestId === undefined) return
    this.child?.send?.({ type: 'screenshot-result', requestId: request.requestId, ok, ...(error === undefined ? {} : { error }) } satisfies SsidScreenshotResultEvent)
  }

  /**
   * Ask the Host what quitting now would interrupt.
   * @returns Active tasks and armed scheduled reminders; rejects when the Host is unavailable or misses
   * {@link QUIT_INSPECTION_DEADLINE_MS}, and the shell then asks before quitting.
   */
  async inspectQuit(): Promise<DesktopQuitInspection> {
    const response = await this.control({ type: 'quit-inspection' }, QUIT_INSPECTION_DEADLINE_MS, 'desktop quit: inspection timed out', 'desktop quit')
    if (response.type !== 'quit-inspection') throw new Error('desktop quit: Host answered with a different control response')
    return { activeTasks: response.activeTasks, scheduledTasks: response.scheduledTasks }
  }

  /**
   * @param address - Session-scoped file reference.
   * @param signal - preparation cancellation.
   * @returns privately authorized local resource, or null when nonlocal.
   */
  async resolveDragResource(address: string, signal?: AbortSignal): Promise<
    { readonly path: string; readonly sha256: string; readonly size: number } | null
  > {
    const response = await this.control({ type: 'file-drag-resource', address }, 12_000, 'File drag authorization timed out', 'file drag', signal)
    if (response.type !== 'file-drag-resource') throw new Error('Host returned a different control response')
    return response.resource
  }

  private async control(
    request: { readonly type: 'update-tasks'; readonly action: 'inspect' | 'lock' | 'unlock' } | { readonly type: 'quit-inspection' }
      | { readonly type: 'file-drag-resource'; readonly address: string },
    deadlineMs: number, deadlineMessage: string, operation: string, signal?: AbortSignal,
  ): Promise<DesktopHostControlResponse> {
    const child = this.child
    if (child === undefined || !child.connected || this.failureReported || this.stopping) {
      throw new Error(`${operation}: Host is unavailable`)
    }
    signal?.throwIfAborted()
    const requestId = this.nextControlId++
    let timer: ReturnType<typeof setTimeout> | undefined
    const abort = (): void => {
      if (request.type === 'file-drag-resource' && child.connected) child.send({ type: 'file-drag-cancel', requestId }, (_error) => {
        // The request still rejects locally if the Host has disconnected.
      })
      const reason: unknown = signal?.reason
      this.controlRequests.get(requestId)?.reject(reason instanceof Error ? reason : new Error(deadlineMessage))
    }
    try {
      return await new Promise<DesktopHostControlResponse>((resolve, reject) => {
        this.controlRequests.set(requestId, { resolve, reject })
        timer = setTimeout(abort, deadlineMs)
        signal?.addEventListener('abort', abort, { once: true })
        child.send({ ...request, requestId }, (error) => { if (error !== null) reject(error) })
      })
    } finally {
      clearTimeout(timer)
      signal?.removeEventListener('abort', abort)
      this.controlRequests.delete(requestId)
    }
  }

  /**
   * Request teardown and await child exit, escalating termination when needed.
   * @param requireGraceful - Reject update handoff after forced termination or unsuccessful child exit.
   * @returns Completion of owned process teardown. DesktopHostUncleanExitError confirms exit but refuses installation;
   * other failures do not confirm exit.
   */
  async stop(requireGraceful = false): Promise<void> {
    const child = this.child
    if (child === undefined) return
    this.stopping = true
    this.options.onPlatformSession?.(null)
    if (child.connected) child.send({ type: 'shutdown' }, (error) => { if (error !== null) this.fail(error) })
    const exited = this.exitPromise ?? Promise.resolve()
    const graceful = await exitsWithin(exited, 10_000)
    if (!graceful) child.kill('SIGTERM')
    if (!await exitsWithin(exited, 5_000)) {
      child.kill('SIGKILL')
      if (!await exitsWithin(exited, 5_000)) {
        throw new Error('dsh desktop host did not exit after SIGKILL')
      }
    }
    this.child = undefined
    if (requireGraceful && (!graceful || child.exitCode !== 0 || !this.shutdownCompleted)) {
      // This diagnostic reaches expandable UI; arbitrary plugin stderr can contain credentials.
      throw new DesktopHostUncleanExitError(`desktop update: Host did not complete graceful task teardown (exit ${String(child.exitCode)}, signal ${String(child.signalCode)}, shutdown acknowledged ${String(this.shutdownCompleted)}, graceful deadline exceeded ${String(!graceful)})`)
    }
  }

  private fail(error: Error): void {
    if (this.runId !== undefined) Object.assign(error, { hostRunId: this.runId })
    this.options.onPlatformSession?.(null)
    this.readyReject(error)
    for (const request of this.controlRequests.values()) request.reject(error)
    this.controlRequests.clear()
    if (!this.failureReported && !this.stopping) {
      this.failureReported = true
      try { this.options.onFailure?.(error) } catch (listenerError) {
        console.error('desktop host failure listener failed', listenerError)
      }
    }
  }
}

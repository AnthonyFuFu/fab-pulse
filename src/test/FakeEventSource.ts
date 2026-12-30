/** 代替瀏覽器的 EventSource，由測試決定何時送出通知或中斷。 */
export class FakeEventSource extends EventTarget {
  static readonly CLOSED = 2
  static instances: FakeEventSource[] = []

  readonly url: string
  readyState = 0
  onerror: (() => void) | null = null

  constructor(url: string) {
    super()
    this.url = url
    FakeEventSource.instances.push(this)
  }

  static latest() {
    return FakeEventSource.instances[FakeEventSource.instances.length - 1]
  }

  push(event: string) {
    this.dispatchEvent(new Event(event))
  }

  fail(readyState: number) {
    this.readyState = readyState
    this.onerror?.()
  }

  close() {
    this.readyState = FakeEventSource.CLOSED
  }
}

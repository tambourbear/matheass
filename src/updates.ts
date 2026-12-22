const ACTIVATION_TIMEOUT_MS = 3000

/** Installs the offline copy and switches to new versions only when it is safe. */
export class Updates {
  private registration?: ServiceWorkerRegistration

  /** `onReady` is called when a new version is waiting. */
  async start(onReady: () => void): Promise<void> {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
    try {
      const base = import.meta.env.BASE_URL
      const registration = await navigator.serviceWorker.register(`${base}sw.js`, { scope: base })
      this.registration = registration
      const watch = (worker: ServiceWorker | null) =>
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) onReady()
        })
      watch(registration.installing)
      registration.addEventListener('updatefound', () => watch(registration.installing))
      if (this.isWaiting) onReady()
    } catch {
      // The app also works without an offline copy.
    }
  }

  get isWaiting(): boolean {
    return Boolean(this.registration?.waiting && navigator.serviceWorker.controller)
  }

  check(): void {
    this.registration?.update().catch(() => {})
  }

  /** Resolves with true when the new version took over and the page can be reloaded. */
  activate(): Promise<boolean> {
    return new Promise((resolve) => {
      navigator.serviceWorker.addEventListener('controllerchange', () => resolve(true), { once: true })
      setTimeout(() => resolve(false), ACTIVATION_TIMEOUT_MS)
      this.registration?.waiting?.postMessage({ type: 'SKIP_WAITING' })
    })
  }
}

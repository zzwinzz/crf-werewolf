/**
 * Screen WakeLock API to keep device awake while moderating the game
 */
class WakeLockService {
  private sentinel: WakeLockSentinel | null = null;
  private isRequested: boolean = false;

  public async requestWakeLock(): Promise<boolean> {
    this.isRequested = true;
    if ('wakeLock' in navigator) {
      try {
        this.sentinel = await navigator.wakeLock.request('screen');
        this.sentinel.addEventListener('release', () => {
          this.sentinel = null;
        });
        return true;
      } catch (err) {
        console.warn('Wake Lock error:', err);
        return false;
      }
    }
    return false;
  }

  public releaseWakeLock() {
    this.isRequested = false;
    if (this.sentinel) {
      this.sentinel.release().catch(() => {});
      this.sentinel = null;
    }
  }

  public isLocked(): boolean {
    return this.sentinel !== null;
  }
}

export const wakeLockService = new WakeLockService();

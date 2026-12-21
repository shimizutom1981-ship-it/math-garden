// Look at completed foreground frames, never the device name. Keep the
// original image for still poses. Slow bursts like the first shader upload
// should have very little weight in an otherwise smooth window.
export class Detail {
  compact = false;
  frames = 0;
  elapsed = 0;
  fast = 0;

  sample(dt) {
    if (dt <= 0) return false;
    this.elapsed += Math.min(0.12, dt);
    if (++this.frames < 18) return false;
    const fps = this.frames / this.elapsed;
    this.elapsed = this.frames = 0;
    if (!this.compact && fps < 18) {
      this.compact = true;
      this.fast = 0;
      return true;
    }
    // Hysteresis keeps us from alternating materials on a marginal GPU.
    if (this.compact) {
      this.fast = fps > 42 ? this.fast + 1 : 0;
      if (this.fast >= 6) {
        this.compact = false;
        return true;
      }
    }
    return false;
  }
}

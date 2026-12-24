const least = 64;
const most = 1024;

/**
 * How much may change on the page in one frame, so that scrolling stays smooth
 * on any device: less after a frame that came late, more after one in time.
 * A frame is on time at 60 a second, also on screens that can do 120.
 *
 * `least` still fills a screen of the smallest tiles within a few frames, for
 * browsers that never draw more than 30 frames a second to save power.
 */
export function nextBudget(budget: number, frameTime: number): number {
  return frameTime > 25
    ? Math.max(least, Math.floor(budget / 2))
    : Math.min(most, Math.round(budget * 1.1));
}

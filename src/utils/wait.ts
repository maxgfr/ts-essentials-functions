import { MAX_DELAY } from './_maxDelay';

/**
 * Returns a promise that resolves after the specified delay.
 *
 * @param ms - Delay in milliseconds
 * @returns A promise that resolves after the delay
 *
 * @example
 * ```typescript
 * await wait(1000); // Wait 1 second
 * ```
 */
export async function wait(ms: number): Promise<void> {
  let remaining = ms;
  while (remaining > MAX_DELAY) {
    await new Promise((resolve) => setTimeout(resolve, MAX_DELAY));
    remaining -= MAX_DELAY;
  }
  await new Promise((resolve) => setTimeout(resolve, remaining));
}

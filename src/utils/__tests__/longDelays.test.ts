import { debounce } from '../debounce';
import { preventMultipleExecution } from '../preventMultipleExecution';
import { retry } from '../retry';
import { throttle } from '../throttle';
import { wait } from '../wait';

// setTimeout fires at once above 2 ** 31 - 1 ms
const DAY = 24 * 60 * 60 * 1000;

describe('delays longer than a timer can hold', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should let wait last as long as it is told', async () => {
    const done = jest.fn();
    void wait(60 * DAY).then(done);
    await jest.advanceTimersByTimeAsync(60 * DAY - 1);
    expect(done).not.toHaveBeenCalled();
    await jest.advanceTimersByTimeAsync(1);
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('should let retry wait between two attempts', async () => {
    const fn = jest.fn().mockRejectedValueOnce(new Error('x'));
    fn.mockResolvedValue('ok');
    const result = retry(fn, { delay: 30 * DAY });
    await jest.advanceTimersByTimeAsync(30 * DAY - 1);
    expect(fn).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(1);
    await expect(result).resolves.toBe('ok');
  });

  it('should not let the other timers fire at once', () => {
    const fn = jest.fn();
    debounce(fn, 30 * DAY)();
    throttle(fn, 30 * DAY)();
    jest.advanceTimersByTime(20 * DAY);
    expect(fn).not.toHaveBeenCalled();

    const guarded = preventMultipleExecution(fn, 30 * DAY);
    guarded();
    jest.advanceTimersByTime(1 * DAY);
    guarded();
    expect(fn).toHaveBeenCalledTimes(1);
  });
});

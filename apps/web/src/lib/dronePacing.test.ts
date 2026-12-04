import { describe, expect, it } from 'vitest';
import { computeArrivalTimeline, parseDroneFrameDelay } from './dronePacing';

describe('parseDroneFrameDelay', () => {
  it('defaults to 5500 ms when unset or invalid', () => {
    expect(parseDroneFrameDelay(undefined)).toBe(5500);
    expect(parseDroneFrameDelay('')).toBe(5500);
    expect(parseDroneFrameDelay('-10')).toBe(5500);
    expect(parseDroneFrameDelay('abc')).toBe(5500);
  });

  it('accepts valid non-negative millisecond overrides', () => {
    expect(parseDroneFrameDelay('0')).toBe(0);
    expect(parseDroneFrameDelay('2500')).toBe(2500);
    expect(parseDroneFrameDelay('6000')).toBe(6000);
  });
});

describe('computeArrivalTimeline', () => {
  const anchor = '2026-12-05T00:00:00.000Z';
  const anchorMs = Date.parse(anchor);

  it('reveals frames one by one across the pacing window', () => {
    expect(computeArrivalTimeline(4, anchor, anchorMs, 5000, false)).toEqual({
      active: true,
      revealed: 1,
      total: 4,
    });
    expect(computeArrivalTimeline(4, anchor, anchorMs + 5000, 5000, false)).toEqual({
      active: true,
      revealed: 2,
      total: 4,
    });
    expect(computeArrivalTimeline(4, anchor, anchorMs + 19999, 5000, false)).toEqual({
      active: true,
      revealed: 4,
      total: 4,
    });
    expect(computeArrivalTimeline(4, anchor, anchorMs + 20000, 5000, false)).toEqual({
      active: false,
      revealed: 4,
      total: 4,
    });
  });

  it('stops pacing immediately if delay is 0 or job is already terminal', () => {
    expect(computeArrivalTimeline(4, anchor, anchorMs + 1000, 0, false).active).toBe(false);
    expect(computeArrivalTimeline(4, anchor, anchorMs + 1000, 5000, true).active).toBe(false);
  });
});

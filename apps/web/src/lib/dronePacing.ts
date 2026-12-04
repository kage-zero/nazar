const DEFAULT_FRAME_DELAY_MS = 5500;

/**
 * Parses `VITE_DRONE_FRAME_DELAY_MS` from environment, defaulting to 5500 ms.
 * Set to `0` in `.env` to disable visual per-frame pacing.
 */
export function parseDroneFrameDelay(raw: string | undefined): number {
  if (raw === undefined || raw.trim() === '') return DEFAULT_FRAME_DELAY_MS;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : DEFAULT_FRAME_DELAY_MS;
}

export const DRONE_FRAME_DELAY_MS = parseDroneFrameDelay(
  import.meta.env.VITE_DRONE_FRAME_DELAY_MS as string | undefined,
);

export interface ArrivalTimeline {
  active: boolean;
  revealed: number;
  total: number;
}

/** Computes how many frames should appear visually received at `nowMs`. */
export function computeArrivalTimeline(
  totalFrames: number,
  anchorIso: string,
  nowMs: number,
  delayMs: number,
  jobTerminal: boolean,
): ArrivalTimeline {
  if (totalFrames <= 0 || delayMs <= 0 || jobTerminal) {
    return { active: false, revealed: totalFrames, total: totalFrames };
  }
  const anchorMs = Date.parse(anchorIso);
  if (!Number.isFinite(anchorMs)) {
    return { active: false, revealed: totalFrames, total: totalFrames };
  }
  const elapsedMs = Math.max(0, nowMs - anchorMs);
  const totalWindowMs = totalFrames * delayMs;
  if (elapsedMs >= totalWindowMs) {
    return { active: false, revealed: totalFrames, total: totalFrames };
  }
  const revealed = Math.min(totalFrames, Math.floor(elapsedMs / delayMs) + 1);
  return { active: true, revealed, total: totalFrames };
}

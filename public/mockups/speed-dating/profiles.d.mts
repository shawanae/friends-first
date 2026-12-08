import type {
  Preference,
  SpeedPilot,
} from '../../../lib/friends-first-speed-dating';
export function buildPilot(
  preferences: Preference[],
  seed?: string,
): SpeedPilot;
export const qualityDescriptions: Record<
  string,
  { strong: string[]; moderate: string[] }
>;

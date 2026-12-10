import type {
  Preference,
  SpeedPilot,
  SpeedReflection,
} from '../../../lib/friends-first-speed-dating';
export function focusedPriorities(
  points?: Record<string, number>,
  essential?: string,
): string[];
export function buildFocusedPilot(
  preferences: Preference[],
  seed: string,
  points: Record<string, number>,
  essential: string,
): SpeedPilot;
export function buildFocusedReflection(
  answers: Record<
    string,
    {
      considered: string[];
      preference: string | string[] | null;
      reasons?: Record<string, string[]>;
    }
  >,
  pilot: SpeedPilot,
): SpeedReflection;

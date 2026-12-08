import type {
  SpeedPilot,
  SpeedReflection,
} from '../../../lib/friends-first-speed-dating';
type ReflectionAnswer = {
  considered: string[];
  preference: string | string[] | null;
};
export function buildReflection(
  answers: Record<string, ReflectionAnswer>,
  pilot?: SpeedPilot,
): SpeedReflection;

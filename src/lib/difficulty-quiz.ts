/**
 * Course difficulty quiz used to personalise "Recommended for you" courses.
 *
 * Each question offers options ordered from the easiest to the hardest. An
 * option's index is its points, so the total score is compared against the
 * highest possible score to pick a course level.
 */

export const DIFFICULTY_LEVEL_KEY = 'sorobanlard_difficulty_level';

export const DIFFICULTY_LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const;

export type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number];

export interface DifficultyQuestion {
  id: string;
  prompt: string;
  /** Ordered easiest → hardest; the option index is its point value. */
  options: string[];
}

export const DIFFICULTY_QUIZ: DifficultyQuestion[] = [
  {
    id: 'experience',
    prompt: 'How much hands-on experience do you have with practical skills?',
    options: ['None yet', 'A little, from practice', 'I work in this field'],
  },
  {
    id: 'confidence',
    prompt: 'How comfortable are you following step-by-step technical instructions?',
    options: ['Not very comfortable', 'Comfortable with guidance', 'Very comfortable on my own'],
  },
  {
    id: 'depth',
    prompt: 'How deep do you want to go?',
    options: ['The basics', 'Solid working skills', 'Expert-level mastery'],
  },
];

/**
 * Maps the learner's chosen option index for each question to a course level.
 *
 * `selectedIndexes[i]` is the option picked for `DIFFICULTY_QUIZ[i]`. Scores are
 * bucketed by how close the total is to the maximum possible score.
 */
export function getDifficultyLevel(selectedIndexes: number[]): DifficultyLevel {
  const maxPerQuestion = DIFFICULTY_LEVELS.length - 1;
  const total = selectedIndexes.reduce((sum, index) => sum + Math.max(0, index), 0);
  const max = maxPerQuestion * DIFFICULTY_QUIZ.length;

  if (total * 3 < max) return 'Beginner';
  if (total * 3 < 2 * max) return 'Intermediate';
  return 'Advanced';
}

function isDifficultyLevel(value: unknown): value is DifficultyLevel {
  return typeof value === 'string' && (DIFFICULTY_LEVELS as readonly string[]).includes(value);
}

/** Returns the stored level, or `null` when the quiz has not been taken. */
export function loadDifficultyLevel(): DifficultyLevel | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem(DIFFICULTY_LEVEL_KEY);
    return isDifficultyLevel(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function saveDifficultyLevel(level: DifficultyLevel): void {
  try {
    localStorage.setItem(DIFFICULTY_LEVEL_KEY, level);
  } catch {
    // Storage may be full or disabled; the learner will just see the quiz again.
  }
}

export function clearDifficultyLevel(): void {
  try {
    localStorage.removeItem(DIFFICULTY_LEVEL_KEY);
  } catch {
    // Ignore: nothing to clear if storage is unavailable.
  }
}

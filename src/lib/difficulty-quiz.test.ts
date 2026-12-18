import { beforeEach, describe, expect, it } from 'vitest';
import {
  DIFFICULTY_LEVEL_KEY,
  DIFFICULTY_QUIZ,
  clearDifficultyLevel,
  getDifficultyLevel,
  loadDifficultyLevel,
  saveDifficultyLevel,
} from './difficulty-quiz';

describe('getDifficultyLevel', () => {
  it('maps all-easiest answers to Beginner', () => {
    expect(getDifficultyLevel([0, 0, 0])).toBe('Beginner');
    expect(getDifficultyLevel([0, 1, 0])).toBe('Beginner');
  });

  it('maps mid-range answers to Intermediate', () => {
    expect(getDifficultyLevel([1, 1, 0])).toBe('Intermediate');
    expect(getDifficultyLevel([2, 1, 0])).toBe('Intermediate');
    expect(getDifficultyLevel([1, 1, 1])).toBe('Intermediate');
  });

  it('maps high-scoring answers to Advanced', () => {
    expect(getDifficultyLevel([2, 2, 0])).toBe('Advanced');
    expect(getDifficultyLevel([2, 2, 2])).toBe('Advanced');
  });

  it('has one answer per quiz question', () => {
    expect(DIFFICULTY_QUIZ).toHaveLength(3);
  });
});

describe('difficulty level storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns null when no level has been saved', () => {
    expect(loadDifficultyLevel()).toBeNull();
  });

  it('round-trips a saved level and clears it', () => {
    saveDifficultyLevel('Intermediate');
    expect(localStorage.getItem(DIFFICULTY_LEVEL_KEY)).toBe('Intermediate');
    expect(loadDifficultyLevel()).toBe('Intermediate');

    clearDifficultyLevel();
    expect(loadDifficultyLevel()).toBeNull();
  });

  it('ignores stored values that are not a known level', () => {
    localStorage.setItem(DIFFICULTY_LEVEL_KEY, 'Expert');
    expect(loadDifficultyLevel()).toBeNull();
  });
});

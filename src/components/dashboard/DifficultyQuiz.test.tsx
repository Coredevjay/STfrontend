import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { DifficultyQuiz } from './DifficultyQuiz';
import { DIFFICULTY_LEVEL_KEY, DIFFICULTY_QUIZ } from '@/lib/difficulty-quiz';

describe('DifficultyQuiz', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('walks through every question and reports the matched level', () => {
    const onComplete = vi.fn();
    render(<DifficultyQuiz onComplete={onComplete} />);

    expect(screen.getByText('Question 1 of 3')).toBeInTheDocument();
    expect(screen.getByText(DIFFICULTY_QUIZ[0].prompt)).toBeInTheDocument();

    // Pick the hardest option for every question.
    for (const question of DIFFICULTY_QUIZ) {
      const hardest = question.options[question.options.length - 1];
      fireEvent.click(screen.getByRole('button', { name: hardest }));
    }

    expect(onComplete).toHaveBeenCalledWith('Advanced');
    expect(localStorage.getItem(DIFFICULTY_LEVEL_KEY)).toBe('Advanced');
  });

  it('reports Beginner when the easiest options are chosen', () => {
    const onComplete = vi.fn();
    render(<DifficultyQuiz onComplete={onComplete} />);

    for (const question of DIFFICULTY_QUIZ) {
      fireEvent.click(screen.getByRole('button', { name: question.options[0] }));
    }

    expect(onComplete).toHaveBeenCalledWith('Beginner');
  });

  it('calls onSkip without saving a level', () => {
    const onSkip = vi.fn();
    const onComplete = vi.fn();
    render(<DifficultyQuiz onComplete={onComplete} onSkip={onSkip} />);

    fireEvent.click(screen.getByRole('button', { name: 'Skip for now' }));

    expect(onSkip).toHaveBeenCalledTimes(1);
    expect(onComplete).not.toHaveBeenCalled();
    expect(localStorage.getItem(DIFFICULTY_LEVEL_KEY)).toBeNull();
  });
});

'use client';

import React, { useState } from 'react';
import {
  DIFFICULTY_QUIZ,
  getDifficultyLevel,
  saveDifficultyLevel,
  type DifficultyLevel,
} from '@/lib/difficulty-quiz';

interface Props {
  /** Called with the level the learner's answers map to, after it is saved. */
  onComplete: (level: DifficultyLevel) => void;
  /** Called when the learner chooses to skip the quiz for this visit. */
  onSkip?: () => void;
}

export function DifficultyQuiz({ onComplete, onSkip }: Props) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);

  const question = DIFFICULTY_QUIZ[step];

  const handleSelect = (optionIndex: number) => {
    const nextAnswers = [...answers, optionIndex];
    if (step + 1 < DIFFICULTY_QUIZ.length) {
      setAnswers(nextAnswers);
      setStep(step + 1);
      return;
    }
    const level = getDifficultyLevel(nextAnswers);
    saveDifficultyLevel(level);
    onComplete(level);
  };

  return (
    <div className="card p-4" aria-labelledby="difficulty-quiz-heading">
      <div className="flex items-center justify-between">
        <h3 id="difficulty-quiz-heading" className="text-sm font-semibold">
          Find courses at your level
        </h3>
        <span className="text-xs text-ink-500">
          Question {step + 1} of {DIFFICULTY_QUIZ.length}
        </span>
      </div>

      <p className="text-sm text-ink-800 mt-3">{question.prompt}</p>

      <div className="mt-3 flex flex-col gap-2">
        {question.options.map((option, index) => (
          <button
            key={option}
            type="button"
            onClick={() => handleSelect(index)}
            className="btn-secondary text-xs justify-start"
          >
            {option}
          </button>
        ))}
      </div>

      {onSkip && (
        <button
          type="button"
          onClick={onSkip}
          className="mt-3 text-xs text-ink-500 underline hover:text-ink-700"
        >
          Skip for now
        </button>
      )}
    </div>
  );
}

export default DifficultyQuiz;

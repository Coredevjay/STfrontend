# Course difficulty quiz

The "Recommended for you" section on the student dashboard (`/dashboard/home`)
asks learners three short questions to find their course level.

## How it works

- Questions and scoring live in `src/lib/difficulty-quiz.ts`. Each question has
  options ordered easiest → hardest; an option's index is its points.
- `getDifficultyLevel` maps the total score to `Beginner`, `Intermediate` or
  `Advanced`.
- The chosen level is stored in `localStorage` under `sorobanlard_difficulty_level`.
- Recommendations call `coursesApi.list({ level })`, so only courses at the
  matched level are shown.

## Learner controls

- **Skip for now** shows courses from all levels for the current visit only;
  the quiz is offered again on the next visit.
- **Retake the quiz** clears the stored level and shows the quiz again.

## Components

- `src/components/dashboard/DifficultyQuiz.tsx` — the one-question-at-a-time card.
- `src/app/dashboard/home/page.tsx` — `CourseGridSection` decides between the
  quiz, the loading state and the filtered course grid.

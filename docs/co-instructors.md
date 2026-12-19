# Course co-instructors (#272)

A course has one primary instructor (`instructorAddress` / `instructor`) and may have
any number of co-instructors (`coInstructors`). Co-instructors share teaching duties
and are listed alongside the primary instructor.

## Data

- `Course.coInstructors?: CourseCoInstructor[]` — `{ stellarAddress, name, avatarUrl }`.
  Absent or empty when the course has no co-instructors.

## API (expected backend contract)

- `coursesApi.addCoInstructor(courseId, stellarAddress)` → `POST /courses/:id/co-instructors`
- `coursesApi.removeCoInstructor(courseId, stellarAddress)` → `DELETE /courses/:id/co-instructors/:stellarAddress`

Both return the updated `Course`.

## Helpers (`src/lib/co-instructors.ts`)

- `getCourseInstructors(course)` — primary first, then co-instructors, de-duplicated by address.
- `isCourseInstructor(course, address)` — true for the primary instructor or any co-instructor.
- `getCourseInstructorLabel(course, fallback?)` — "Ada", "Ada and Bola", "Ada, Bola and Chidi".

## Display

- Course detail pages (`/dashboard/courses/[id]` and `/courses/[id]`) list all instructors.

## Not yet included

- A management UI to add or remove co-instructors. The API methods above are ready for it.

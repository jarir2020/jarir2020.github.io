# A Practical Architecture for Laravel + Next.js LMS Features

A learning platform usually starts with a simple promise: students should be able to open a course, read a lesson, and submit an answer.

Then the real requirements arrive. Teachers need their own dashboard. Guardians need progress reports. Administrators need moderation tools. Exams need timers, scoring, retries, and review. Suddenly the project is not a collection of screens. It is a set of workflows shared by several kinds of users.

The most useful architectural decision is to model those workflows before modeling the pages.

## Start with capabilities

I like to list the capabilities first:

- Identity and access: users, roles, sessions, and permissions.
- Learning content: courses, lessons, attachments, and publishing state.
- Assessment: questions, attempts, answers, scoring, and review.
- Progress: enrolment, completion, streaks, and reports.
- Communication: notifications, announcements, and support messages.

These are not necessarily microservices. They are boundaries that help the team decide where business rules belong. A single Laravel application can own all of them while keeping each capability in a clear module.

## Keep the API boring and explicit

Next.js should not need to know how a score is calculated. It should send an answer and receive a stable result:

```json
{
  "data": {
    "attempt_id": "att_123",
    "question_id": "q_42",
    "is_correct": true,
    "score": 1,
    "remaining_questions": 7
  }
}
```

The Laravel side owns validation, authorization, attempt state, and scoring. The frontend owns presentation, optimistic loading states, and navigation. When a rule changes, there is one place to change it.

That separation matters even more when another client—an Android app, for example—uses the same API. A UI-specific response shape may feel convenient today, but it becomes hidden coupling tomorrow.

## Treat dashboards as clients

Teacher, student, guardian, and admin dashboards can share components without sharing responsibilities. Each dashboard should ask for the data it needs through use-case-oriented endpoints:

```text
GET  /api/student/courses
GET  /api/student/courses/{course}/progress
POST /api/attempts/{attempt}/answers
GET  /api/teacher/courses/{course}/submissions
```

The endpoint names are less important than the rule behind them: the client requests a meaningful operation, not a raw database table. An endpoint that exports everything is usually a warning sign. It means the server is exporting its internal shape and asking the frontend to assemble a domain model.

## Make state transitions visible

Learning workflows have state. An attempt can be `started`, `submitted`, `scored`, or `expired`. A lesson can be `draft`, `published`, or `archived`.

Represent those transitions deliberately. Validate them on the server, record who caused them, and reject impossible moves:

```php
if ($attempt->status !== AttemptStatus::STARTED) {
    throw ValidationException::withMessages([
        'attempt' => 'This attempt is no longer accepting answers.',
    ]);
}
```

This is safer than relying on a button disappearing in Next.js. Buttons are user interface. Authorization and state rules are application behavior.

## Design for slow work

PDF generation, large imports, notifications, and AI-assisted evaluation should not make a student wait for a fragile request to finish. Put the work behind a job or a service boundary, persist its status, and let the client poll or receive an event.

The user experience then becomes honest:

1. The API accepts the request.
2. The server records a job and returns its identifier.
3. A worker performs the expensive operation.
4. The client reads the job status and presents success or failure.

This also makes retries possible. A timeout does not have to mean that the whole operation is lost.

## The rule I keep coming back to

Do not let the number of dashboards decide your architecture. Let the number of independent workflows decide your boundaries. Start with a well-structured Laravel application, give Next.js stable use-case APIs, and split a capability only when its ownership, scaling, or failure behavior genuinely requires it.

That path leaves room to grow without making the first version pay the operational cost of a system it does not need yet.

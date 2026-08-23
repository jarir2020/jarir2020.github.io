# Microservices Should Follow Failure Boundaries

The easiest way to create microservices is to split a database into pieces. The hardest part is making the result easier to operate than the original application.

I prefer a different question: **which workflows need to fail, scale, deploy, or be owned independently?** The answer gives better boundaries than a list of tables.

## A table is not a service

Suppose an education platform has tables for users, courses, lessons, attempts, payments, and notifications. Splitting those tables into six services sounds organized, but the first real workflow immediately crosses them:

1. A student purchases a course.
2. The payment is confirmed.
3. Enrolment is created.
4. A notification is sent.
5. The dashboard shows the new course.

If every step requires a synchronous call to a different service, one slow dependency can make the entire purchase fail. The architecture has distributed the tables but also distributed every failure.

## Find the independent workflow

Useful service boundaries often look like these:

- Identity and authentication.
- Course content and publishing.
- Assessment and scoring.
- Payments and entitlements.
- Document generation.
- Notifications.

Even then, these are candidate boundaries, not a command to deploy six repositories. A modular Laravel application can enforce the same ownership while the team learns where the real pressure is.

The boundary becomes a strong service candidate when it has a clear owner, a stable contract, an independent scaling need, or a different failure policy.

## Prefer events for side effects

The core transaction should do the smallest amount of work required to be correct. After a payment is confirmed, creating the entitlement may be part of the critical path. Sending three notifications and generating a receipt probably should not be.

An event can represent the fact that something happened:

```php
event(new CoursePurchaseConfirmed(
    purchaseId: $purchase->id,
    userId: $purchase->user_id,
    courseId: $purchase->course_id,
));
```

Consumers can handle email, push notifications, analytics, and document generation independently. The event should contain stable identifiers and the minimum facts consumers need. Avoid publishing an entire Eloquent model as an accidental public contract.

## Idempotency is not optional

Queues retry. HTTP clients retry. Payment providers retry webhooks. If the handler is not idempotent, a normal network problem can create duplicate enrolments, duplicate invoices, or duplicate notifications.

Use a provider event ID or an idempotency key and enforce uniqueness in the database:

```php
Schema::create('processed_events', function (Blueprint $table) {
    $table->string('event_id')->unique();
    $table->timestamp('processed_at');
});
```

The handler can safely exit when the event has already been recorded. This is more reliable than hoping the queue will only deliver a message once.

## Give every request a trace

Once a workflow crosses a process boundary, a single application log is no longer enough. Pass a correlation ID through the request, job, and event metadata:

```text
X-Request-ID: 7f2d1d5a-...
```

Every service should log it with the operation name, entity ID, duration, and outcome. When a user reports “my payment succeeded but the course is missing,” the ID lets you follow the story instead of searching several unrelated timestamps.

## Do not share a database by convenience

A service that owns a table should own the writes to that table. Other services can receive events or use a documented read API. Direct cross-service writes feel fast during the first week and become a migration trap later.

If a report needs data from multiple boundaries, build a read model or reporting pipeline. It is better to make the replication explicit than to hide a distributed transaction inside a SQL join that no service truly owns.

## A gradual migration path

When the monolith is still healthy, a safe extraction sequence is:

1. Define the module boundary inside the existing application.
2. Give it an explicit interface and tests.
3. Move side effects behind jobs or events.
4. Measure its load and failure behavior.
5. Extract it only when the operational benefit is clear.

Microservices are a tool for independent change and failure isolation. If splitting a module does not improve either, keep the module in the application and spend the saved time on correctness, observability, and user-facing work.

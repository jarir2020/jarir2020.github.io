# API Contracts That Survive Web and Mobile Clients

An API used by a React dashboard is easy to change accidentally. An API used by a React dashboard, a Next.js frontend, and an Android client has a much longer memory.

The safest contract is usually the least clever one: predictable envelopes, explicit validation errors, stable identifiers, and dates that do not depend on the server's locale.

## Use one response shape

Successful responses can consistently expose the result under `data`:

```json
{
  "data": {
    "id": "course_42",
    "title": "Laravel Fundamentals",
    "published_at": "2026-08-23T10:30:00Z"
  }
}
```

Collections can add pagination metadata without changing the top-level shape:

```json
{
  "data": [],
  "meta": {
    "current_page": 1,
    "last_page": 4,
    "per_page": 20,
    "total": 73
  }
}
```

Clients should not have to guess whether a response is an object on one endpoint and a bare array on another.

## Make validation errors actionable

Returning a generic `Validation failed` forces every client to invent its own parsing rules. Return a predictable map of field names to messages:

```json
{
  "message": "The given data was invalid.",
  "errors": {
    "email": ["The email field must be a valid email address."],
    "password": ["The password field is required."]
  }
}
```

Laravel already makes this style natural for web requests. Keep the API response stable even if the internal FormRequest or validation library changes.

## Dates must carry their timezone

`2026-08-23 10:30:00` is not a complete API timestamp. Is it Dhaka time, UTC, or the timezone of the worker that created it?

Use ISO 8601 with an explicit timezone, preferably UTC:

```text
2026-08-23T10:30:00Z
```

Convert for display at the edge of the application. Do not make every client reverse-engineer the server's timezone.

## Separate resources from view models

An endpoint for a mobile course list does not need to expose every column on the course table. It needs the fields required by that screen. At the same time, do not make the client assemble a course from five raw endpoints just because the server refuses to define a useful view.

Use explicit resources or transformers:

```php
return CourseResource::collection(
    $courses->with('thumbnail')->paginate(20)
);
```

The resource is a contract. It is the place to decide whether a field is public, how a relationship is represented, and which values are safe to cache.

## Treat pagination as a contract

Offset pagination is simple and works well for admin tables. For a feed that changes while a user scrolls, cursor pagination avoids many duplicate and missing rows. Pick one deliberately and document it.

Also document the defaults:

- maximum page size;
- default sort order;
- whether filters are combined with `AND` or `OR`;
- whether an empty result is `200` with an empty `data` array.

The client should not need to discover these rules through trial and error.

## Test the contract, not just the controller

A controller test that checks a `200` status is not enough. Assert the response keys, data types, validation shape, authorization behavior, and pagination metadata:

```php
$response->assertOk()
    ->assertJsonStructure([
        'data' => [['id', 'title', 'published_at']],
        'meta' => ['current_page', 'last_page', 'per_page', 'total'],
    ]);
```

When a mobile client depends on the contract, these assertions are cheap insurance. A refactor can change the database query without silently removing a field the client needs.

## Version only when you need to

Do not add `/v2` because a response gained one optional field. Add a version when the meaning or required shape changes and old clients cannot migrate immediately. Prefer additive changes first: new optional fields, new endpoints, and deprecation notices.

The goal of an API contract is not to freeze the backend forever. It is to make change visible, deliberate, and survivable for every client that depends on it.

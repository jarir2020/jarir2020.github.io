# The API Performance Budget I Use Before Optimizing

“The API is slow” is a useful report from a user and a poor diagnosis for a developer. A request can spend its time in the network, authentication, database, serialization, or an external provider.

Before changing code, I split the request into stages and measure each one.

## Measure the whole request first

Start with the number the user experiences: time to receive the response. Record it for a representative request with a realistic dataset, not an empty local database.

Then break it down:

```text
total request
├── network and TLS
├── middleware and authentication
├── controller and domain logic
├── database queries
├── external services
└── response serialization
```

The first slow component worth fixing is usually not the one that looks most interesting in a profiler. It is the one that consumes the largest share of the budget and affects the most requests.

## Set a budget by endpoint type

Not every endpoint needs the same target. A type-ahead search, dashboard summary, file upload, and report export have different expectations.

For a normal interactive JSON endpoint, a reasonable starting budget might be:

- 50ms for application overhead;
- 100ms for database work;
- 50ms for serialization and response preparation;
- enough remaining time for network conditions outside the server.

The exact numbers depend on the product. The value is in making the trade-off visible. If a new feature spends 700ms on a query, the team can discuss that cost before it becomes normal.

## Count queries before rewriting them

An ORM query is not automatically slow. Ten small, indexed queries can be better than one enormous query that returns unused columns and relationships.

Measure query count, total query time, rows examined, and payload size. Then look for familiar problems:

- relationships loaded inside a loop;
- missing indexes on filter and sort columns;
- selecting every column for a small card;
- pagination performed after loading the full collection;
- an expensive count query repeated on every request.

Fix the data access shape first. Replacing readable application code with clever SQL before measuring usually makes the next change harder.

## Keep external calls out of the critical path

An API that calls payment, email, AI, and document services in sequence has a performance budget controlled by the slowest dependency. If the user does not need the result to continue, move the side effect to a job.

The synchronous response can record the request and return a status. The worker can retry the dependency without holding the browser request open. This improves both latency and failure recovery.

## Cache stable work, not confusion

Caching is useful when the data is expensive to produce, read frequently, and safe to serve for a known period. It is not a substitute for understanding a slow query.

Before adding a cache, write down:

1. What is the cache key?
2. When does the value expire?
3. Which write invalidates it?
4. What happens when the cache is unavailable?

If those answers are unclear, the cache will probably create a stale-data bug that is harder to diagnose than the original slowdown.

## Measure after every meaningful change

Keep the test request and dataset stable. Compare p50 and p95 latency, query count, memory, and response size. A change that improves the median but makes the slow tail worse may be a bad trade for real users.

Performance work becomes much less mysterious when it has a budget, a trace, and a before-and-after measurement. The goal is not to make every endpoint instant. It is to make every delay explainable and worth its cost.

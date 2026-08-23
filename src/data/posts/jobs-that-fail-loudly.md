# A Queue Job Is a User-Facing Feature

When a user clicks “generate PDF,” “send notification,” or “import spreadsheet,” the work may happen in the background. That does not make it invisible to the user.

Background jobs are part of the product experience. The user still needs to know whether the request was accepted, whether it is running, and what happened when it failed.

## Start with a status model

An asynchronous operation needs a durable state. A small status model is often enough:

```text
pending -> processing -> completed
                    \-> failed
```

Store the job identifier, the resource it belongs to, timestamps, and a safe error message. Do not make the frontend infer state from whether a request timed out. A timeout means the network stopped talking; it does not tell you whether the worker continued.

## Return an operation, not a fake result

The initial request should acknowledge the work and return an identifier:

```json
{
  "data": {
    "operation_id": "op_123",
    "status": "pending",
    "status_url": "/api/operations/op_123"
  }
}
```

The client can poll the status endpoint, subscribe to an event, or refresh when the user returns to the page. All three approaches are better than holding an HTTP request open while a worker generates a document.

## Retry only safe work

Retries are useful when a dependency has a temporary failure. They are dangerous when the job performs a non-idempotent action.

Before enabling retries, ask what happens if the job runs twice. Generating the same PDF twice may be harmless. Charging a payment twice is not. Sending two password-reset emails may confuse a user. Creating two enrolments can corrupt the business workflow.

Use a unique operation key or an idempotency record for actions that must happen once:

```php
if (ProcessedOperation::where('key', $operationKey)->exists()) {
    return;
}

ProcessedOperation::create(['key' => $operationKey]);
// Perform the side effect only after the key is reserved.
```

The unique database constraint matters more than the application check. Two workers can pass a non-atomic check at the same time.

## Make failure useful but safe

Users need a useful explanation, but they should not see a stack trace, SQL statement, or provider credential. Store the detailed exception in a protected log and expose a short public message:

```json
{
  "status": "failed",
  "message": "The document could not be generated. Please try again."
}
```

Give support staff the operation ID so they can find the detailed trace without asking the user to reproduce the problem blindly.

## Design the retry experience

A retry button should create a new attempt or safely requeue the old operation. It should not let a user click five times and create five independent jobs.

Disable the button while the request is being submitted, use an idempotency key, and make the status page show the last attempt. These details are small, but they are the difference between a reliable workflow and a queue that quietly amplifies user frustration.

## Background does not mean unobservable

Every job should record enough information to answer four questions:

- What operation was requested?
- Who requested it?
- How long did it take?
- Why did it succeed or fail?

Log a correlation ID, job name, entity ID, attempt number, duration, and outcome. Track queue depth and failure counts too. A job system without visibility is just a delayed place to hide errors.

The best asynchronous feature is not the one with the most workers. It is the one that gives users a clear answer even when the network, a dependency, or the worker itself has a bad day.

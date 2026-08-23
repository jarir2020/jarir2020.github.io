# React + Capacitor: Keep the Mobile Boundary Small

Capacitor makes it practical to take a React application to mobile without maintaining a completely separate frontend. That is powerful, but it is not a reason to pretend a browser and a phone are the same runtime.

The best results come from keeping the boundary explicit: most UI stays web code, while native capabilities are isolated behind small adapters.

## Keep the core browser-friendly

Components should render from state and call application services. They should not know whether a file came from a browser input, a native file picker, or a camera plugin.

```js
export async function chooseAvatar() {
  if (isNativePlatform()) {
    return nativeFilePicker()
  }

  return browserFilePicker()
}
```

The rest of the React tree receives the same result. This keeps desktop development fast and stops platform checks from spreading through every button and form.

## Native features need failure states

Permissions can be denied. A device can be offline. A plugin can be missing from a development build. A native call can be interrupted when the app is backgrounded.

Treat those outcomes as normal states:

- permission not granted;
- capability unavailable;
- request cancelled;
- temporary network failure;
- operation resumed or abandoned.

Do not let a rejected native promise become an unhandled error that leaves the UI permanently loading.

## Separate storage from UI state

Mobile storage is not a magical replacement for a backend. Store small, deliberate pieces of state locally: a theme preference, a draft, or a last-known timestamp. Keep sensitive tokens in the platform-appropriate secure storage and define when they expire.

For offline drafts, include a version and synchronization status:

```json
{
  "version": 3,
  "sync_status": "pending",
  "updated_at": "2026-08-23T10:30:00Z"
}
```

When the API changes, the app can migrate or discard an old draft intentionally instead of trying to render an unknown shape.

## Make network behavior visible

A desktop user may tolerate a brief spinner. A mobile user on an unreliable connection needs a more honest interface. Show when data is cached, when a request is retrying, and when an action has been queued for later.

Use request helpers so every screen gets the same behavior:

```js
const result = await api.request('/courses')

if (result.ok) {
  setCourses(result.data)
} else {
  setError(result.message)
}
```

The helper can handle authorization refresh, JSON parsing, timeout limits, and consistent error messages in one place.

## Test both runtimes

Browser success does not prove mobile success. Test at least:

- a fresh install with no permissions granted;
- a denied permission followed by a retry;
- an interrupted upload;
- a cold start without network access;
- an API response with an expired session;
- a platform where the native plugin is unavailable.

The goal is not to duplicate every browser test on a device. It is to test the boundary where behavior can diverge.

## Do not hide platform differences

If iOS, Android, and the browser have different capabilities, document the difference in the adapter. A cleanly named `shareFile()` function with platform-specific implementations is easier to maintain than a generic `runNativeThing()` scattered across the app.

Capacitor is most useful when it reduces duplicated product logic, not when it hides every platform detail. Keep the web core portable, keep native integrations small, and make failure states first-class. That is how a shared React codebase becomes a dependable mobile product instead of a browser inside a phone-shaped frame.

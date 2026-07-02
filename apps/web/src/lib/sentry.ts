export function initSentry() {
  if (typeof window !== 'undefined') {
    // Client-side will use @sentry/nextjs browser instrumentation
    return;
  }
}

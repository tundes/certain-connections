"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="restricted-card">
      <p className="eyebrow">Something went wrong</p>
      <h1>We could not load this page</h1>
      <p>Please try again. Your data has not been intentionally removed.</p>
      <button className="button button-primary" onClick={reset} type="button">Try again</button>
    </main>
  );
}

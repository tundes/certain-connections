export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="logo">
      <span className="official-logo" aria-hidden="true">
        <span className="logo-cross">†</span>
      </span>
      {!compact && (
        <div>
          <strong>Deeper Life</strong>
          <span>Connect</span>
        </div>
      )}
    </div>
  );
}

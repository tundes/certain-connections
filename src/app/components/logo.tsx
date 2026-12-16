import Image from "next/image";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="logo">
      <Image
        className="official-logo"
        src="/deeper-life-logo.png"
        alt="Certain Connections"
        width={459}
        height={400}
        priority
      />
      {!compact && (
        <div>
          <strong>Certain Connections</strong>
        </div>
      )}
    </div>
  );
}

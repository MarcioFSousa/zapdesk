import { Zap } from "lucide-react";

export function Logo({ className }: { className: string }) {
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center bg-linear-to-b from-petrol-hi to-petrol text-white shadow-button ${className}`}
    >
      <Zap className="size-[55%]" fill="currentColor" strokeWidth={1.5} />
    </span>
  );
}

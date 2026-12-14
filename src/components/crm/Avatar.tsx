import { formatInitials } from "@/lib/format";

export function Avatar({ name }: { name: string }) {
  return (
    <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-selected text-xs font-medium text-petrol">
      {formatInitials(name)}
    </span>
  );
}

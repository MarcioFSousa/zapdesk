import type { Metadata } from "next";
import { Crm } from "@/components/crm/Crm";

export const metadata: Metadata = { title: "CRM | zapdesk" };

export default function CrmPage() {
  return (
    <main className="h-dvh">
      <Crm />
    </main>
  );
}

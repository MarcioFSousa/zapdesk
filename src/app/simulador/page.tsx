import type { Metadata } from "next";
import { Simulator } from "@/components/simulator/Simulator";

export const metadata: Metadata = { title: "Simulador | zapdesk" };

export default function SimulatorPage() {
  return (
    <main className="h-dvh">
      <Simulator />
    </main>
  );
}

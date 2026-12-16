import { Crm } from "@/components/crm/Crm";
import { Simulator } from "@/components/simulator/Simulator";

export default function Home() {
  return (
    <main className="grid min-h-dvh grid-cols-1 lg:h-dvh lg:overflow-hidden lg:grid-cols-[22rem_1fr] xl:grid-cols-[26rem_1fr]">
      <Simulator />
      <div className="min-h-[40rem] lg:min-h-0">
        <Crm />
      </div>
    </main>
  );
}

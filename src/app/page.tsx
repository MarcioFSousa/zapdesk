import { Crm } from "@/components/crm/Crm";
import { Simulator } from "@/components/simulator/Simulator";

export default function Home() {
  return (
    <main className="grid min-h-dvh lg:h-dvh lg:grid-cols-[minmax(22rem,28rem)_1fr]">
      <Simulator />
      <div className="min-h-[40rem] lg:min-h-0">
        <Crm />
      </div>
    </main>
  );
}

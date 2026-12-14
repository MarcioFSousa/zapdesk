import { Crm } from "@/components/crm/Crm";
import { Simulator } from "@/components/simulator/Simulator";

export default function Home() {
  return (
    <main className="grid min-h-dvh lg:h-dvh lg:grid-cols-[minmax(22rem,28rem)_1fr]">
      <section aria-label="Simulador de WhatsApp" className="grid place-items-center bg-forest p-6 lg:p-10">
        <div className="h-[44rem] max-h-full w-full max-w-sm overflow-hidden rounded-[2.5rem] bg-forest-deep/60 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.5)] ring-8 ring-forest-deep">
          <Simulator />
        </div>
      </section>
      <section aria-label="CRM" className="min-h-[40rem] lg:min-h-0">
        <Crm />
      </section>
    </main>
  );
}

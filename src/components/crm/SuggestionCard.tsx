"use client";

import { useState } from "react";

type Props = {
  suggestion: string;
  onUse: () => void;
  onDiscard: () => void;
};

export function SuggestionCard({ suggestion, onUse, onDiscard }: Props) {
  // A ação só roda quando a saída termina, para o cartão não sumir de um quadro para o outro.
  const [leaving, setLeaving] = useState<"use" | "discard" | null>(null);

  return (
    <div
      onAnimationEnd={(event) => {
        // O fim da entrada também dispara este evento: com um clique rápido, ele chegaria antes da saída.
        if (event.animationName !== "card-out") return;
        if (leaving === "use") onUse();
        if (leaving === "discard") onDiscard();
      }}
      className={`mx-4 mb-3 origin-bottom-left rounded-2xl bg-amber/15 p-4 ring-1 ring-amber/50 ${
        leaving ? "animate-card-out" : "animate-card-in"
      }`}
    >
      <p className="mb-1.5 text-xs font-medium text-muted">✦ Sugestão da IA, revise antes de enviar</p>
      <p className="text-[15px] leading-snug">{suggestion}</p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          disabled={leaving !== null}
          onClick={() => setLeaving("use")}
          className="press h-9 rounded-full bg-amber px-4 text-sm font-medium text-ink"
        >
          Usar resposta
        </button>
        <button
          type="button"
          disabled={leaving !== null}
          onClick={() => setLeaving("discard")}
          className="press h-9 rounded-full px-4 text-sm text-muted hover:text-ink"
        >
          Descartar
        </button>
      </div>
    </div>
  );
}

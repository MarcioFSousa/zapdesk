type Props = {
  suggestion: string;
  onUse: () => void;
  onDiscard: () => void;
};

export function SuggestionCard({ suggestion, onUse, onDiscard }: Props) {
  return (
    <div className="mx-4 mb-3 animate-message-in rounded-2xl bg-amber/15 p-4 ring-1 ring-amber/50">
      <p className="mb-1.5 text-xs font-medium text-muted">✦ Sugestão da IA, revise antes de enviar</p>
      <p className="text-[15px] leading-snug">{suggestion}</p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={onUse} className="h-9 rounded-full bg-amber px-4 text-sm font-medium text-ink">
          Usar resposta
        </button>
        <button type="button" onClick={onDiscard} className="h-9 rounded-full px-4 text-sm text-muted hover:text-ink">
          Descartar
        </button>
      </div>
    </div>
  );
}

import { useEffect, useEffectEvent } from "react";

/** Marca a conversa como lida quando há mensagem nova na tela. Com a aba escondida, espera ela voltar. */
export function useMarkAsRead(unreadId: string | undefined, markAsRead: () => Promise<void>) {
  const markIfVisible = useEffectEvent(() => {
    // Se falhar, a mensagem só continua como não lida. Não vale interromper a conversa com um erro.
    if (!document.hidden) markAsRead().catch(() => {});
  });

  useEffect(() => {
    if (!unreadId) return;
    const onVisibilityChange = () => markIfVisible();
    markIfVisible();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [unreadId]);
}

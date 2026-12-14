import { flushSync } from "react-dom";

// Anima mudanças de posição na tela (um contato subindo na lista) com a API nativa do navegador.
export function withViewTransition(update: () => void) {
  if (typeof document.startViewTransition !== "function") {
    update();
    return;
  }
  document.startViewTransition(() => flushSync(update));
}

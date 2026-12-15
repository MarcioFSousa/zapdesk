import { flushSync } from "react-dom";

// Anima mudanças de posição na tela (um contato subindo na lista) com a API nativa do navegador.
export function withViewTransition(update: () => void) {
  if (typeof document.startViewTransition !== "function") {
    update();
    return;
  }
  // Se outra transição começa antes desta acabar, o navegador pula a primeira e avisa com um erro. A tela já está certa.
  document.startViewTransition(() => flushSync(update)).ready.catch(() => {});
}

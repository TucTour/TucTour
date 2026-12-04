// Anonymous validation events (REQ-15). Fire and forget: measuring never breaks the journey.
import { postEvent, type EventInput } from "@/api/client";

const KEY = "tt.tuc.session.v1";

/** Random id that lives as long as the tab; it identifies nobody. */
function sessionId() {
  const stored = window.sessionStorage.getItem(KEY);
  if (stored) return stored;
  const id = crypto.randomUUID();
  window.sessionStorage.setItem(KEY, id);
  return id;
}

export function track(nome: EventInput["nome"], extra: Pick<EventInput, "destino" | "valor"> = {}) {
  try {
    postEvent({ sessao: sessionId(), nome, ...extra }).catch(() => {});
  } catch {
    // Storage blocked or no crypto.randomUUID: skip the measurement.
  }
}

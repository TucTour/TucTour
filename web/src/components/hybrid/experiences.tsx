"use client";

import { useEffect, useState } from "react";
import { getPlaceMunicipalities, postInterpret, postRecommend, type Recommendation } from "@/api/client";
import { categoryName, mapUrl, outingPreferences, reasonMark, type OutingPreferences } from "@/lib/tuc/experiences";
import { intentFromPreferences, interpret } from "@/lib/tuc/engine";
import { Button, focusRing, TucSays } from "./ui";

const SUGGESTIONS = ["Quero conhecer uma cachoeira", "Quero uma praia", "Quero conhecer a história de uma cidade"];
const DEFAULT_RADIUS_KM = 50;

type Origin = { lat: number; lng: number } | { municipality: number };
type State =
  | { step: "idle" | "loading" | "error" }
  | { step: "done"; result: Recommendation };

export function Experiences() {
  const [text, setText] = useState("");
  const [wanted, setWanted] = useState<OutingPreferences>({});
  const [radius, setRadius] = useState(DEFAULT_RADIUS_KM);
  const [origin, setOrigin] = useState<Origin | null>(null);
  const [state, setState] = useState<State>({ step: "idle" });
  const [towns, setTowns] = useState<{ code: number; name: string }[] | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getPlaceMunicipalities().then(setTowns, () => setTowns(null));
  }, []);

  const search = async (from: Origin, preferences: OutingPreferences, radiusKm: number) => {
    setOrigin(from);
    setWanted(preferences);
    setRadius(radiusKm);
    setState({ step: "loading" });
    try {
      const result = await postRecommend({
        ...from,
        radius_km: radiusKm,
        // The radius on screen is the one used, so a wider search is not undone by the sentence.
        preferences: { ...preferences, radius_km: null },
      });
      setState({ step: "done", result });
    } catch {
      setState({ step: "error" });
    }
  };

  // The model reads the sentence; without it the word rules do.
  const understand = async (sentence: string) => {
    const preferences = await postInterpret(sentence).then(
      (r) => r.preferences,
      () => null,
    );
    const intent = preferences ? intentFromPreferences(preferences) : interpret(sentence);
    const next = outingPreferences(intent);
    setWanted(next);
    const said = next.radius_km ?? radius;
    setRadius(said);
    if (origin) await search(origin, next, said);
    else setNotice("Agora me diga de onde procurar.");
  };

  const locate = () => {
    setNotice("");
    const refused = () => setNotice("Sem problema: escolha uma cidade na lista.");
    if (!navigator.geolocation) return refused();
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => void search({ lat: coords.latitude, lng: coords.longitude }, wanted, radius),
      refused,
      { timeout: 10_000 },
    );
  };

  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-titulo mb-4 text-3xl font-semibold">Passeios perto de você</h1>
      <TucSays>O que você quer fazer? Eu procuro lugares de verdade, e digo o que não sei.</TucSays>

      <p id="outing-privacy" className="mt-6 text-sm text-[#011e69]/80">
        Não escreva dados pessoais: a frase pode ser lida por um serviço de IA externo. Sua localização só é usada na
        busca, não fica guardada.
      </p>
      <form
        className="mt-2 flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          setNotice("");
          if (text.trim()) void understand(text.trim());
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="O que você quer fazer"
          aria-describedby="outing-privacy"
          placeholder="Ex.: cachoeira até 100 km"
          maxLength={300}
          className={`min-w-0 flex-1 rounded-xl border border-[#011e69]/25 bg-white px-4 py-3 ${focusRing}`}
        />
        <Button type="submit" variant="hot" disabled={!text.trim() || state.step === "loading"}>
          Procurar
        </Button>
      </form>
      <ul className="mt-3 flex flex-wrap gap-2">
        {SUGGESTIONS.map((phrase) => (
          <li key={phrase}>
            <Button
              variant="chip"
              onClick={() => {
                setText(phrase);
                setNotice("");
                void understand(phrase);
              }}
            >
              {phrase}
            </Button>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button variant="ghost" onClick={locate}>
          Usar minha localização
        </Button>
        {towns && towns.length > 0 && (
          <label className="flex items-center gap-2 text-sm">
            ou uma cidade
            <select
              value={origin && "municipality" in origin ? origin.municipality : ""}
              onChange={(e) => {
                setNotice("");
                if (e.target.value) void search({ municipality: Number(e.target.value) }, wanted, radius);
              }}
              className={`min-w-0 flex-1 rounded-lg border border-[#011e69]/25 bg-white px-2 py-2 ${focusRing}`}
            >
              <option value="">Escolha</option>
              {towns.map((t) => (
                <option key={t.code} value={t.code}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div aria-live="polite" className="mt-6">
        {notice && <p className="font-semibold">{notice}</p>}
        {towns?.length === 0 && <p>Ainda não há lugares publicados. Volte em breve.</p>}
        {state.step === "loading" && <p>Procurando…</p>}
        {state.step === "error" && (
          <div>
            <p>Não consegui procurar agora.</p>
            {origin && (
              <Button variant="ghost" className="mt-2" onClick={() => void search(origin, wanted, radius)}>
                Tentar de novo
              </Button>
            )}
          </div>
        )}
        {state.step === "done" && (
          <Results
            result={state.result}
            radius={radius}
            widen={(km) => origin && void search(origin, wanted, km)}
          />
        )}
      </div>
    </section>
  );
}

function Results({ result, radius, widen }: { result: Recommendation; radius: number; widen: (km: number) => void }) {
  if (!result.items.length) {
    const wider = result.suggested_radius_km;
    return (
      <div>
        <p>Não achei nada disso em {radius} km.</p>
        {wider ? (
          <Button variant="ghost" className="mt-2" onClick={() => widen(wider)}>
            Procurar em até {wider} km
          </Button>
        ) : null}
      </div>
    );
  }
  return (
    <>
      {result.message && <p className="mb-3 rounded-xl bg-[#f59e0b]/15 p-3 font-semibold">{result.message}</p>}
      <p className="text-sm">
        {result.total} {result.total === 1 ? "lugar" : "lugares"} em até {radius} km, distância em linha reta
        {result.origin === "municipality_estimate" ? " a partir do meio dos lugares conhecidos da cidade" : ""}.
      </p>
      <ol className="mt-3 space-y-3">
        {result.items.map((p) => (
          <li key={p.id}>
            <details className="rounded-2xl border border-[#011e69]/15 bg-white p-4">
              <summary className={`cursor-pointer ${focusRing}`}>
                <span className="font-titulo text-lg font-semibold">{p.name}</span>
                <span className="block text-sm text-[#011e69]/75">
                  {categoryName(p.category)}
                  {p.municipality ? ` · ${p.municipality.name}` : ""} · {p.distance_km.toLocaleString("pt-BR")} km
                </span>
              </summary>
              <ul className="mt-3 space-y-1 text-sm">
                {p.reasons.map((r) => (
                  <li key={r.key} className={r.score === null ? "text-[#011e69]/60" : ""}>
                    {reasonMark(r.score)} {r.note}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm">
                <a href={mapUrl(p.lat, p.lng)} target="_blank" rel="noreferrer" className="font-semibold underline">
                  Ver no mapa
                </a>
              </p>
              <p className="mt-2 text-xs text-[#011e69]/70">
                Fonte:{" "}
                {[p.source, ...p.also_from].map((s) => (
                  <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="mr-2 underline">
                    {s.attribution}
                  </a>
                ))}
                · atualizado em {new Date(p.collected_at).toLocaleDateString("pt-BR")}
              </p>
            </details>
          </li>
        ))}
      </ol>
      {/* Attribution has to be visible without opening anything (ADR 0003). */}
      <p className="mt-4 text-xs">
        {[...new Map(result.items.map((p) => [p.source.url, p.source])).values()].map((s) => (
          <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="mr-3 underline">
            {s.attribution}
          </a>
        ))}
      </p>
    </>
  );
}

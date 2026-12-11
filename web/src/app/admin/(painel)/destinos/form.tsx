"use client";

import { startTransition, useActionState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/hybrid/ui";
import { PROFILES, REGIONS, VIBES, type Values } from "@/lib/admin/destination-form";
import { save } from "./actions";

const input = "mt-1 block min-h-11 w-full rounded-xl border border-mata/20 bg-white px-3 py-2 text-[15px] font-normal focus:border-anil aria-invalid:border-urucum aria-invalid:border-2";
const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

export function DestinationForm({ initial, updatedAt }: { initial: Values; updatedAt: string }) {
  const [state, action, pending] = useActionState(save.bind(null, updatedAt), null);
  // After a refusal the form shows what was typed, not what was stored.
  const values = state?.values ?? initial;
  const errors = state?.errors ?? {};
  // React resets a form after its action, and a <select> then falls back to the stored value, not the
  // typed one: submitting by hand skips the reset.
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  };

  const error = (name: string) =>
    errors[name] && (
      <span id={`erro-${name}`} className="block text-sm font-semibold text-urucum">
        {errors[name]}
      </span>
    );
  const attributes = (name: string, field = name) => ({
    name: field,
    defaultValue: values[field] ?? "",
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `erro-${name}` : undefined,
  });
  // The message sits outside the label, so the field keeps its name when it is refused.
  const text = (name: string, label: string, props: { readOnly?: boolean; inputMode?: "decimal" | "numeric" } = {}) => (
    <div>
      <label className="block font-semibold">
        {label}
        <input className={input} {...attributes(name)} {...props} />
      </label>
      {error(name)}
    </div>
  );
  const area = (name: string, label: string, rows: number, hint?: string) => (
    <div>
      <label className="block font-semibold">
        {label}
        {hint && <span className="block text-sm font-normal text-mata/70">{hint}</span>}
        <textarea className={input} rows={rows} {...attributes(name)} />
      </label>
      {error(name)}
    </div>
  );
  const level = (group: string, key: string, empty: string) => (
    <label key={key} className="block font-semibold capitalize">
      {key}
      <select className={input} {...attributes(group, `${group}.${key}`)}>
        <option value="">{empty}</option>
        <option value="1">1</option>
        <option value="2">2</option>
        <option value="3">3</option>
      </select>
    </label>
  );
  const check = (field: string, label: ReactNode) => (
    <label key={field} className="flex min-h-9 items-center gap-2">
      <input type="checkbox" name={field} defaultChecked={values[field] === "on"} />
      {label}
    </label>
  );
  const group = (name: string, label: string, children: ReactNode) => (
    <fieldset>
      <legend className="font-titulo text-xl">{label}</legend>
      <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">{children}</div>
      {error(name)}
    </fieldset>
  );

  return (
    <form action={action} onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {text("name", "Nome")}
        {text("id", "Identificador (no endereço da página)", { readOnly: !!updatedAt })}
        {text("uf", "UF")}
        <div>
          <label className="block font-semibold">
            Região
            <select className={input} {...attributes("region")}>
              {REGIONS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          {error("region")}
        </div>
        {text("lat", "Latitude", { inputMode: "decimal" })}
        {text("lng", "Longitude", { inputMode: "decimal" })}
        {text("daily", "Diária por pessoa (R$)", { inputMode: "numeric" })}
        {text("minDays", "Mínimo de dias", { inputMode: "numeric" })}
      </div>
      <input type="hidden" name="monthOrder" value={values.monthOrder ?? ""} />
      {check("hidden", "Destino menos óbvio")}
      {text("tagline", "Frase de capa")}
      {area("story", "História", 4)}
      {area("culture", "Cultura", 4)}
      {area("temps", "Temperatura média por mês (°C)", 2, "12 números inteiros, de janeiro a dezembro, separados por vírgula.")}
      {area("rain", "Chuva por mês (mm)", 2, "12 números inteiros, de janeiro a dezembro, separados por vírgula.")}
      {group("bestMonths", "Melhores meses", MONTHS.map((m, i) => check(`bestMonths.${i}`, m)))}
      {group("vibes", "Estilos", VIBES.map((k) => level("vibes", k, "não")))}
      {group("fit", "Para quem (1 a 3)", PROFILES.map((p) => level("fit", p, "escolha")))}
      {PROFILES.map((p) => (
        <label key={p} className="block font-semibold">
          Abertura do Tuc ({p})
          <textarea className={input} rows={2} {...attributes("intro", `intro.${p}`)} />
        </label>
      ))}
      {error("intro")}
      {area("attractions", "Passeios", 6, "Um por linha: nome | perfis (casal, familia, amigos, solo) | texto")}
      {area("food", "Comidas", 4, "Uma por linha: nome | perfis | texto")}
      {area("gallery", "Fotos", 3, "Um caminho por linha, de um arquivo que já está no site (ex.: /tuc/gramado.jpg).")}
      {area("sources", "Fontes", 3, "Uma por linha: nome | https://endereço")}
      {state && (
        <p role="alert" className="font-semibold text-urucum">
          {state.message}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        Salvar
      </Button>
    </form>
  );
}

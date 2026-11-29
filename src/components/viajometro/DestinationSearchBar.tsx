"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowRight, MapPin, Search, X } from "lucide-react";
import type { BiomeType } from "@/data/viajometro/types";
import { getBiomePresentation } from "@/lib/viajometro/biome-adapter";

export interface DestinationSearchOption {
  slug: string;
  name: string;
  state: string;
  stateName: string;
  region: string;
  biome: BiomeType;
}

interface DestinationSearchBarProps {
  options: DestinationSearchOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  onSelectDestination: (option: DestinationSearchOption) => void;
  placeholder?: string;
  variant?: "hero" | "compact";
  currentCitySlug?: string;
  className?: string;
  ariaLabel?: string;
}

export function normalizeSearchText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * Filtra e ordena os destinos atendidos com busca sem acentos:
 * 1) Nomes que começam pelo texto digitado (ex.: "j" -> Jericoacoara, João Pessoa);
 * 2) Palavras internas/subdestinos que começam pelo texto (ex.: "j" -> Maragogi & Japaratinga, "canela" -> Gramado & Canela);
 * 3) Com 2+ letras, também encontra por estado, região ou bioma (ex.: "pb", "rj", "serra").
 */
export function filterDestinationOptions(
  options: DestinationSearchOption[],
  rawQuery: string
): DestinationSearchOption[] {
  const query = normalizeSearchText(rawQuery);
  const sortedAll = [...options].sort((a, b) =>
    a.name.localeCompare(b.name, "pt-BR")
  );

  if (!query) {
    return sortedAll;
  }

  const tier1: DestinationSearchOption[] = [];
  const tier2: DestinationSearchOption[] = [];
  const tier3: DestinationSearchOption[] = [];

  for (const opt of sortedAll) {
    const normName = normalizeSearchText(opt.name);
    if (normName.startsWith(query)) {
      tier1.push(opt);
      continue;
    }

    const nameWords = normName.split(/[\s,&\-/]+/).filter(Boolean);
    if (nameWords.some((word) => word.startsWith(query))) {
      tier2.push(opt);
      continue;
    }

    if (query.length >= 2) {
      const biomeLabel = normalizeSearchText(
        getBiomePresentation(opt.biome).badgeLabel
      );
      const haystack = normalizeSearchText(
        `${opt.name} ${opt.state} ${opt.stateName} ${opt.region} ${biomeLabel}`
      );
      if (haystack.includes(query)) {
        tier3.push(opt);
      }
    }
  }

  return [...tier1, ...tier2, ...tier3];
}

export function DestinationSearchBar({
  options,
  value,
  onValueChange,
  onSelectDestination,
  placeholder = "Para onde você quer ir?",
  variant = "hero",
  currentCitySlug,
  className = "",
  ariaLabel = "Buscar destino atendido",
}: DestinationSearchBarProps) {
  const [internalQuery, setInternalQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const isControlled = value !== undefined;
  const queryValue = isControlled ? value : internalQuery;

  function setQuery(next: string) {
    if (!isControlled) {
      setInternalQuery(next);
    }
    onValueChange?.(next);
  }

  const matches = useMemo(
    () => filterDestinationOptions(options, queryValue),
    [options, queryValue]
  );

  useEffect(() => {
    setHighlightedIndex(0);
  }, [queryValue]);

  useEffect(() => {
    function handleOutsidePointerDown(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsidePointerDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsidePointerDown);
    };
  }, []);

  function handleSelect(option: DestinationSearchOption) {
    setIsOpen(false);
    if (!isControlled) {
      setInternalQuery("");
    }
    onSelectDestination(option);
  }

  function handleClear() {
    setQuery("");
    setIsOpen(true);
    setHighlightedIndex(0);
    inputRef.current?.focus();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setIsOpen(false);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setIsOpen(true);
      if (matches.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % matches.length);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setIsOpen(true);
      if (matches.length > 0) {
        setHighlightedIndex((prev) =>
          prev - 1 < 0 ? matches.length - 1 : prev - 1
        );
      }
      return;
    }

    if (event.key === "Enter" && isOpen && matches.length > 0) {
      event.preventDefault();
      const chosen = matches[highlightedIndex] ?? matches[0];
      if (chosen) {
        handleSelect(chosen);
      }
    }
  }

  const isHero = variant === "hero";
  const hasQuery = queryValue.trim().length > 0;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <label className="relative block">
        <span className="sr-only">{ariaLabel}</span>
        <Search
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-bv-accent ${
            isHero ? "left-4 h-5 w-5" : "left-3 h-4 w-4"
          }`}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-label={ariaLabel}
          value={queryValue}
          onFocus={() => setIsOpen(true)}
          onClick={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={
            isHero
              ? "min-h-12 w-full rounded-2xl border bv-border-subtle bg-bv-surface py-3 pr-10 pl-12 text-sm font-medium text-bv-primary shadow-md placeholder:text-bv-primary/65 focus:border-bv-accent focus:outline-none sm:text-base"
              : "min-h-9 w-full rounded-full border bv-border-subtle bg-bv-bg py-1.5 pr-9 pl-9 text-xs font-semibold text-bv-primary shadow-2xs placeholder:text-bv-primary/65 focus:border-bv-accent focus:bg-bv-surface focus:outline-none"
          }
        />
        {hasQuery && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Limpar busca"
            className={`absolute top-1/2 -translate-y-1/2 rounded-full p-1 text-bv-primary/55 transition-colors hover:bg-bv-bg hover:text-bv-primary ${
              isHero ? "right-3" : "right-2"
            }`}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </label>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Sugestões de destinos"
          className="absolute top-full right-0 left-0 z-50 mt-1.5 max-h-72 overflow-y-auto rounded-2xl border bv-border-subtle bg-bv-surface text-left shadow-xl"
        >
          <div className="sticky top-0 z-10 border-b bv-border-subtle bg-bv-bg/95 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wide bv-muted-text backdrop-blur-xs">
            {hasQuery
              ? `${matches.length} ${matches.length === 1 ? "destino encontrado" : "destinos encontrados"}`
              : `Todos os ${options.length} destinos atendidos`}
          </div>

          {matches.length === 0 ? (
            <div className="px-4 py-3.5 text-xs bv-muted-text">
              Nenhum destino encontrado com &ldquo;{queryValue.trim()}&rdquo;. Tente outro nome ou
              limpe a busca para ver todos os {options.length} destinos.
            </div>
          ) : (
            <ul className="divide-y divide-black/5 py-1">
              {matches.map((opt, idx) => {
                const biome = getBiomePresentation(opt.biome);
                const isActiveHighlight = idx === highlightedIndex;
                const isCurrent = opt.slug === currentCitySlug;

                return (
                  <li key={opt.slug} role="option" aria-selected={isActiveHighlight}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      onClick={() => handleSelect(opt)}
                      className={`flex w-full items-center justify-between gap-2.5 px-3.5 py-2.5 text-left transition-colors ${
                        isActiveHighlight
                          ? "bv-tint-accent text-bv-primary"
                          : "bg-bv-surface text-bv-primary hover:bg-bv-bg"
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <MapPin
                          className="mt-0.5 h-4 w-4 shrink-0 text-bv-accent"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate text-xs font-extrabold sm:text-sm">
                              {opt.name} - {opt.state}
                            </span>
                            {isCurrent && (
                              <span className="rounded-full bv-tint-gold px-2 py-0.5 text-[10px] font-bold text-bv-primary">
                                Atual
                              </span>
                            )}
                          </div>
                          <p className="truncate text-[11px] font-medium bv-muted-text">
                            {opt.stateName} · {biome.badgeLabel}
                          </p>
                        </div>
                      </div>
                      <ArrowRight
                        className="h-3.5 w-3.5 shrink-0 text-bv-accent"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

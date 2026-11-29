import { useEffect, useState } from "react";
import api_aw from "@/api/api_aw";
import { findCardByExactName } from "@/services/card";

/** Résultat de recherche image : l'API renvoie souvent l'id en string. */
type CardSearchHit = {
  id: string | number;
  name: string;
  artwork_url?: string | null;
};

export const cardArtworkUrl = (card: CardSearchHit): string | null => {
  const fromField =
    typeof card.artwork_url === "string" && card.artwork_url.trim()
      ? card.artwork_url.trim()
      : null;
  if (fromField) return fromField;
  const id = String(card.id);
  return id
    ? `https://images.ygoprodeck.com/images/cards_cropped/${id}.jpg`
    : null;
};

interface QuizImageCardSearchProps {
  selectedName: string | null;
  onSelect: (artworkUrl: string, cardName: string) => void;
  onClear: () => void;
  /**
   * Quiz only: exact name first (FR/EN), then fuzzy name-only (no description).
   * Leave false for tournois / archétypes.
   */
  preferExactMatch?: boolean;
}

const QuizImageCardSearch = ({
  selectedName,
  onSelect,
  onClear,
  preferExactMatch = false,
}: QuizImageCardSearchProps) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CardSearchHit[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const needle = query.trim();
    if (needle.length < 1) {
      setResults([]);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        if (preferExactMatch) {
          const exact = await findCardByExactName(
            needle,
            "fr",
            controller.signal
          );
          if (controller.signal.aborted) return;
          if (exact) {
            setResults([
              {
                id: exact.id,
                name: exact.name,
                artwork_url: exact.artwork_url,
              },
            ]);
            return;
          }
        }

        // Fuzzy nécessite ≥ 2 caractères côté API
        if (needle.length < 2) {
          setResults([]);
          return;
        }

        const params = new URLSearchParams({
          size: "15",
          page: "1",
          name: needle,
          locale: "fr",
        });
        if (preferExactMatch) {
          params.set("name_only", "1");
        }
        const response = await api_aw.get(`/cards/search?${params}`, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setResults((response.data?.data ?? []) as CardSearchHit[]);
      } catch {
        if (!controller.signal.aborted) setResults([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query, preferExactMatch]);

  if (selectedName) {
    return (
      <div className="flex items-center justify-between gap-2 bg-white rounded p-2">
        <p className="text-sm font-medium truncate">{selectedName}</p>
        <button
          type="button"
          className="text-sm text-red-600 hover:underline shrink-0"
          onClick={onClear}
        >
          Changer
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <input
        type="text"
        className="w-full p-2 rounded text-sm border border-gray-300"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Rechercher une carte (artwork croppé)…"
      />
      {loading && <p className="text-xs text-gray-500">Recherche…</p>}
      {results.length > 0 && (
        <ul className="max-h-48 overflow-y-auto bg-white border border-gray-200 rounded divide-y">
          {results.map((card) => {
            const artwork = cardArtworkUrl(card);
            return (
              <li key={String(card.id)}>
                <button
                  type="button"
                  className="w-full flex items-center gap-2 px-2 py-1.5 text-left hover:bg-slate-100"
                  onClick={() => {
                    if (!artwork) return;
                    onSelect(artwork, card.name);
                    setQuery("");
                    setResults([]);
                  }}
                >
                  {artwork && (
                    <img
                      src={artwork}
                      alt=""
                      className="h-10 w-10 object-cover rounded"
                    />
                  )}
                  <span className="text-sm truncate">{card.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default QuizImageCardSearch;

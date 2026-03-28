import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

const SWARAS = [
  { abbr: "Sa", full: "Shadja" },
  { abbr: "Re", full: "Rishabha" },
  { abbr: "Ga", full: "Gandhara" },
  { abbr: "Ma", full: "Madhyama" },
  { abbr: "Pa", full: "Panchama" },
  { abbr: "Dha", full: "Dhaivata" },
  { abbr: "Ni", full: "Nishada" },
];

type Swara = (typeof SWARAS)[number];
const NOTE_LENGTHS = [3, 4, 5, 6, 7] as const;
type NoteLength = (typeof NOTE_LENGTHS)[number];
const ITEMS_PER_PAGE = 60;

type PageEntry =
  | { kind: "page"; value: number }
  | { kind: "ellipsis"; id: string };

function factorial(n: number): number {
  if (n <= 1) return 1;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

function permCount(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  return factorial(n) / factorial(n - r);
}

function kthPermutation(k: number, r: number): Swara[] {
  const available = [...SWARAS];
  const result: Swara[] = [];
  let remaining = k;
  for (let i = 0; i < r; i++) {
    const permsBelow = permCount(available.length - 1, r - i - 1);
    const idx = Math.floor(remaining / permsBelow);
    remaining = remaining % permsBelow;
    result.push(available[idx]);
    available.splice(idx, 1);
  }
  return result;
}

function getFilteredIndices(r: number, query: string): number[] {
  const terms = query
    .toLowerCase()
    .split(/[,\s]+/)
    .filter(Boolean);
  if (!terms.length) return [];
  const total = permCount(7, r);
  const matches: number[] = [];
  for (let k = 0; k < total; k++) {
    const perm = kthPermutation(k, r);
    const labels = perm.map((s) => s.abbr.toLowerCase());
    if (terms.every((t) => labels.some((l) => l.startsWith(t)))) {
      matches.push(k);
    }
  }
  return matches;
}

function buildPageEntries(
  currentPage: number,
  totalPages: number,
): PageEntry[] {
  const entries: PageEntry[] = [];
  const delta = 2;
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - delta && i <= currentPage + delta)
    ) {
      entries.push({ kind: "page", value: i });
    } else if (entries[entries.length - 1]?.kind !== "ellipsis") {
      entries.push({ kind: "ellipsis", id: `before-${i}` });
    }
  }
  return entries;
}

function Header({
  activeLength,
  onLengthChange,
  search,
  onSearchChange,
}: {
  activeLength: NoteLength;
  onLengthChange: (n: NoteLength) => void;
  search: string;
  onSearchChange: (v: string) => void;
}) {
  return (
    <header className="sticky top-0 z-50 bg-card border-b border-border">
      <div className="max-w-[1200px] mx-auto px-6 h-14 flex items-center gap-6">
        <span className="font-sans font-semibold text-[11px] tracking-[0.18em] uppercase text-foreground shrink-0">
          Swara Explorer
        </span>
        <nav className="hidden md:flex items-center gap-1 flex-1">
          {NOTE_LENGTHS.map((n) => (
            <button
              type="button"
              key={n}
              onClick={() => onLengthChange(n)}
              data-ocid={`nav.tab.${n - 2}`}
              className={`px-3 py-1 rounded-full text-[10px] font-sans font-semibold tracking-widest uppercase transition-all ${
                activeLength === n
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {n} Notes
            </button>
          ))}
        </nav>
        <div className="relative ml-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
          <Input
            data-ocid="search.input"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search swaras…"
            className="pl-8 h-8 w-44 text-xs rounded-full bg-background border-border focus-visible:ring-1 focus-visible:ring-primary"
          />
        </div>
      </div>
    </header>
  );
}

function HeroSection({ activeLength }: { activeLength: NoteLength }) {
  const total = permCount(7, activeLength);
  return (
    <section className="bg-background border-b border-border py-12 text-center">
      <h1 className="font-serif text-5xl font-bold text-foreground mb-3 tracking-tight">
        Swara Permutations
      </h1>
      <p className="font-sans text-sm text-muted-foreground">
        All {total.toLocaleString()} arrangements of {activeLength} notes drawn
        from Sa · Re · Ga · Ma · Pa · Dha · Ni
      </p>
    </section>
  );
}

function FilterTabs({
  activeLength,
  onLengthChange,
}: {
  activeLength: NoteLength;
  onLengthChange: (n: NoteLength) => void;
}) {
  return (
    <div className="flex justify-center gap-2 py-6">
      {NOTE_LENGTHS.map((n) => (
        <button
          type="button"
          key={n}
          onClick={() => onLengthChange(n)}
          data-ocid={`filter.tab.${n - 2}`}
          className={`px-5 py-2 rounded-full text-[10px] font-sans font-semibold tracking-widest uppercase transition-all ${
            activeLength === n
              ? "bg-primary text-primary-foreground shadow-xs"
              : "bg-card text-muted-foreground border border-border hover:text-foreground hover:border-foreground/30"
          }`}
        >
          {n} Notes
        </button>
      ))}
    </div>
  );
}

function PermCard({
  globalIndex,
  swaras,
}: { globalIndex: number; swaras: Swara[] }) {
  return (
    <article className="bg-card rounded-[10px] shadow-card p-5 flex flex-col gap-3">
      <span className="font-sans text-[11px] text-muted-foreground tracking-wider">
        #{(globalIndex + 1).toLocaleString()}
      </span>
      <div className="flex flex-wrap items-baseline gap-x-1 gap-y-1">
        {swaras.map((s, i) => (
          <span
            key={s.abbr}
            className="font-serif text-[28px] font-bold text-foreground leading-none"
          >
            {s.abbr}
            {i < swaras.length - 1 && (
              <span className="font-sans text-muted-foreground text-base mx-0.5">
                ·
              </span>
            )}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-x-2 gap-y-0.5">
        {swaras.map((s) => (
          <span
            key={s.full}
            className="font-sans text-[9px] uppercase tracking-widest text-muted-foreground"
          >
            {s.full}
          </span>
        ))}
      </div>
    </article>
  );
}

function PaginationBar({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}) {
  if (totalPages <= 1) return null;
  const entries = buildPageEntries(currentPage, totalPages);

  return (
    <nav
      className="flex justify-center items-center gap-1.5 py-10"
      aria-label="Pagination"
    >
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        data-ocid="perm.pagination_prev"
        className="px-3 py-1.5 rounded-full text-xs font-sans text-muted-foreground border border-border hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        ← Prev
      </button>
      {entries.map((entry) =>
        entry.kind === "ellipsis" ? (
          <span key={entry.id} className="px-2 text-muted-foreground text-xs">
            …
          </span>
        ) : (
          <button
            type="button"
            key={entry.value}
            onClick={() => onPageChange(entry.value)}
            data-ocid={`perm.pagination.${entry.value}`}
            className={`w-8 h-8 rounded-full text-xs font-sans font-medium transition-all ${
              currentPage === entry.value
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground border border-border hover:text-foreground"
            }`}
          >
            {entry.value}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        data-ocid="perm.pagination_next"
        className="px-3 py-1.5 rounded-full text-xs font-sans text-muted-foreground border border-border hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        Next →
      </button>
    </nav>
  );
}

export default function App() {
  const [activeLength, setActiveLength] = useState<NoteLength>(3);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const handleLengthChange = useCallback((n: NoteLength) => {
    setActiveLength(n);
    setCurrentPage(1);
    setSearch("");
  }, []);

  const handleSearchChange = useCallback((v: string) => {
    setSearch(v);
    setCurrentPage(1);
  }, []);

  const total = permCount(7, activeLength);

  const filteredIndices = useMemo(() => {
    if (!search.trim()) return null;
    return getFilteredIndices(activeLength, search);
  }, [activeLength, search]);

  const displayCount = filteredIndices ? filteredIndices.length : total;
  const totalPages = Math.max(1, Math.ceil(displayCount / ITEMS_PER_PAGE));

  const pageItems = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = Math.min(start + ITEMS_PER_PAGE, displayCount);
    const items: { globalIndex: number; swaras: Swara[] }[] = [];
    for (let i = start; i < end; i++) {
      const k = filteredIndices ? filteredIndices[i] : i;
      items.push({ globalIndex: k, swaras: kthPermutation(k, activeLength) });
    }
    return items;
  }, [currentPage, activeLength, filteredIndices, displayCount]);

  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header
        activeLength={activeLength}
        onLengthChange={handleLengthChange}
        search={search}
        onSearchChange={handleSearchChange}
      />

      <HeroSection activeLength={activeLength} />

      <main className="flex-1 max-w-[1200px] mx-auto w-full px-6 pb-6">
        <FilterTabs
          activeLength={activeLength}
          onLengthChange={handleLengthChange}
        />

        <p className="text-center text-xs font-sans text-muted-foreground mb-6">
          {search.trim() ? (
            <>
              <span className="text-foreground font-medium">
                {displayCount.toLocaleString()}
              </span>{" "}
              results for &ldquo;{search}&rdquo;
            </>
          ) : (
            <>
              Showing{" "}
              <span className="text-foreground font-medium">
                {((currentPage - 1) * ITEMS_PER_PAGE + 1).toLocaleString()}–
                {Math.min(
                  currentPage * ITEMS_PER_PAGE,
                  displayCount,
                ).toLocaleString()}
              </span>{" "}
              of{" "}
              <span className="text-foreground font-medium">
                {displayCount.toLocaleString()}
              </span>{" "}
              permutations
            </>
          )}
        </p>

        {pageItems.length === 0 ? (
          <div
            className="py-20 text-center text-muted-foreground font-sans text-sm"
            data-ocid="perm.empty_state"
          >
            No permutations found for &ldquo;{search}&rdquo;. Try Sa, Re, Ga…
          </div>
        ) : (
          <div
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5"
            data-ocid="perm.list"
          >
            {pageItems.map(({ globalIndex, swaras }) => (
              <PermCard
                key={globalIndex}
                globalIndex={globalIndex}
                swaras={swaras}
              />
            ))}
          </div>
        )}

        <PaginationBar
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </main>

      <footer className="border-t border-border bg-card py-4 text-center">
        <p className="font-sans text-[11px] text-muted-foreground">
          © {year}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}

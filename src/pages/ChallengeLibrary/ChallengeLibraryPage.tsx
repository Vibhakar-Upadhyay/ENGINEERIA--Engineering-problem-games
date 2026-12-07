import React, { useMemo, useState } from 'react';
import { Search, Star } from 'lucide-react';
import { CHALLENGE_REGISTRY } from '@/data/challengeRegistry';
import { DOMAINS } from '@/data/domains';
import { ChallengeCard } from '@/components/cards/ChallengeCard';
import { useProgressStore } from '@/store/progressStore';
import { Difficulty, DomainId } from '@/types/challenge';
import { useSeo } from '@/hooks/useSeo';

type CompletionFilter = 'all' | 'completed' | 'uncompleted' | 'favorites';
type SortOption = 'number' | 'difficulty' | 'time' | 'title';

const DIFFICULTY_ORDER: Record<Difficulty, number> = {
  Foundational: 1,
  Intermediate: 2,
  Advanced: 3,
  Expert: 4,
};

export const ChallengeLibraryPage: React.FC = () => {
  useSeo({
    title: 'All 51 Engineering Challenges | ENGINEERIA Lab Library',
    description:
      'Browse and filter all 51 playable engineering simulations across Logic & Systems, Computer Science, Mechanical & Physics, Electrical & Math, and AI & ML.',
    canonicalPath: '/library',
    keywords: [
      'engineering challenge library',
      '51 STEM simulations',
      'interactive physics labs',
      'CS algorithm games',
      'AI alignment simulations',
    ],
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'ENGINEERIA Challenge Library',
      description: 'Complete catalog of 51 interactive engineering challenges.',
      url: 'https://engineeria.app/library',
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: CHALLENGE_REGISTRY.length,
        itemListElement: CHALLENGE_REGISTRY.map((c) => ({
          '@type': 'ListItem',
          position: c.number,
          name: c.title,
          url: `https://engineeria.app/challenge/${c.slug}`,
        })),
      },
    },
  });

  const records = useProgressStore((s) => s.records);

  const [query, setQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState<'all' | DomainId>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | Difficulty>('all');
  const [statusFilter, setStatusFilter] = useState<CompletionFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('number');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = CHALLENGE_REGISTRY.filter((c) => {
      if (domainFilter !== 'all' && c.domain !== domainFilter) return false;
      if (difficultyFilter !== 'all' && c.difficulty !== difficultyFilter) return false;

      const rec = records[c.id];
      if (statusFilter === 'completed' && !rec?.completed) return false;
      if (statusFilter === 'uncompleted' && rec?.completed) return false;
      if (statusFilter === 'favorites' && !rec?.favorite) return false;

      if (q) {
        const hay = [c.title, c.shortSummary, ...c.conceptTags].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'difficulty':
          return DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty];
        case 'time':
          return a.estimatedMinutes - b.estimatedMinutes;
        case 'title':
          return a.title.localeCompare(b.title);
        default:
          return a.number - b.number;
      }
    });
  }, [query, domainFilter, difficultyFilter, statusFilter, sortBy, records]);

  const clearFilters = () => {
    setQuery('');
    setDomainFilter('all');
    setDifficultyFilter('all');
    setStatusFilter('all');
    setSortBy('number');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-lab-text">All Challenges</h1>
          <p className="text-sm text-lab-muted">
            Pick any puzzle or simulation to open it directly.
          </p>
        </div>
        <div className="font-mono text-xs text-cyan-400">
          Showing {filtered.length} of {CHALLENGE_REGISTRY.length}
        </div>
      </div>

      {/* Simple Topic Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setDomainFilter('all')}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
            domainFilter === 'all'
              ? 'border-cyan-500/60 bg-cyan-500/15 text-cyan-300'
              : 'border-lab-border bg-lab-surface text-lab-muted hover:text-lab-text'
          }`}
        >
          All (51)
        </button>
        {DOMAINS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setDomainFilter(d.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
              domainFilter === d.id
                ? 'border-cyan-500/60 bg-cyan-500/15 text-cyan-300'
                : 'border-lab-border bg-lab-surface text-lab-muted hover:text-lab-text'
            }`}
          >
            {d.shortName} ({d.challengeCount})
          </button>
        ))}
      </div>

      {/* Clean Search + Compact Filter Row */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="h-4 w-4 text-lab-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Search challenges"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or topic (e.g. Monty Hall, Dijkstra, Cart-Pole)..."
            className="w-full rounded-xl border border-lab-border bg-lab-surface pl-9 pr-3 py-2 text-sm text-lab-text placeholder:text-lab-muted focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter by difficulty"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as 'all' | Difficulty)}
            className="rounded-xl border border-lab-border bg-lab-surface px-3 py-2 text-xs text-lab-text"
          >
            <option value="all">Any Difficulty</option>
            <option value="Foundational">Easy</option>
            <option value="Intermediate">Medium</option>
            <option value="Advanced">Hard</option>
            <option value="Expert">Expert</option>
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as CompletionFilter)}
            className="rounded-xl border border-lab-border bg-lab-surface px-3 py-2 text-xs text-lab-text"
          >
            <option value="all">All Status</option>
            <option value="uncompleted">Unsolved</option>
            <option value="completed">Solved</option>
            <option value="favorites">Favorites</option>
          </select>

          <select
            aria-label="Sort challenges"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-xl border border-lab-border bg-lab-surface px-3 py-2 text-xs text-lab-text"
          >
            <option value="number">Order (#01–#51)</option>
            <option value="difficulty">Easiest First</option>
            <option value="time">Shortest First</option>
            <option value="title">A–Z</option>
          </select>

          {statusFilter === 'favorites' && (
            <span className="inline-flex items-center gap-1 rounded-xl border border-amber-500/40 bg-amber-500/10 px-2.5 text-xs text-amber-300">
              <Star className="h-3 w-3 fill-amber-400" />
            </span>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-lab-border bg-lab-surface p-10 text-center space-y-3">
          <p className="text-sm text-lab-muted">No challenges match those filters.</p>
          <button
            type="button"
            onClick={clearFilters}
            className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
          >
            Show All 51 Challenges
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((challenge) => (
            <ChallengeCard key={challenge.id} challenge={challenge} />
          ))}
        </div>
      )}
    </div>
  );
};

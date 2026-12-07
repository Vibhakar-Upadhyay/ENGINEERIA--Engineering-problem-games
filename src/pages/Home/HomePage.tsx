import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Binary, BrainCircuit, Cog, Cpu, Play, Zap } from 'lucide-react';
import { DOMAINS } from '@/data/domains';
import { CHALLENGE_REGISTRY } from '@/data/challengeRegistry';
import { useProgressStore } from '@/store/progressStore';
import { calculateOverallMastery } from '@/lib/calculations/mastery';
import { ChallengeCard } from '@/components/cards/ChallengeCard';
import { useSeo } from '@/hooks/useSeo';

const domainIcons = {
  Cpu,
  Binary,
  Cog,
  Zap,
  BrainCircuit,
};

const STARTER_IDS = [
  'water-jug',
  'monty-hall',
  'fox-goose-beans',
  'tower-of-hanoi',
  'monkey-and-hunter',
  'birthday-paradox',
];

export const HomePage: React.FC = () => {
  useSeo({
    title: 'ENGINEERIA — Interactive Engineering & STEM Simulations',
    description:
      'Play 51 interactive engineering, physics, computer science, electrical, math, and AI simulations. Experiment, learn visually, and solve.',
    canonicalPath: '/',
    keywords: [
      'ENGINEERIA',
      'interactive engineering lab',
      'STEM simulations',
      'physics puzzles',
      'computer science algorithms',
      'AI alignment games',
    ],
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'ENGINEERIA Five Engineering Domains',
      numberOfItems: DOMAINS.length,
      itemListElement: DOMAINS.map((d, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: d.name,
        url: `https://engineeria.app/domain/${d.id}`,
      })),
    },
  });

  const records = useProgressStore((s) => s.records);
  const mastery = calculateOverallMastery(CHALLENGE_REGISTRY, records);
  const starters = STARTER_IDS.map((id) =>
    CHALLENGE_REGISTRY.find((c) => c.id === id)
  ).filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <div className="space-y-10">
      {/* Bright Arcade Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#1474E0] to-[#0E52A8] border-b-4 border-[#093A7A] p-6 sm:p-10 shadow-md text-white">
        <div className="max-w-2xl space-y-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Learn engineering by playing with it.
          </h1>
          <p className="text-base text-blue-50/95 leading-relaxed">
            51 interactive puzzles and simulations across logic, programming, physics, circuits,
            and AI. No lectures or multiple-choice quizzes — just click, test ideas, and see how
            things actually work.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/library"
              className="game-btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold"
            >
              Browse All 51 Challenges
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/challenge/water-jug"
              className="game-btn-green inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold"
            >
              <Play className="h-4 w-4 fill-current" />
              Try Water Jug First
            </Link>
          </div>
        </div>
      </section>

      {/* Easy Starting Challenges */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-lab-text">Great Places to Start</h2>
            <p className="text-sm text-lab-muted">
              Jump straight into a 5-minute interactive puzzle — no setup needed.
            </p>
          </div>
          <Link to="/library" className="text-xs font-bold text-[#1474E0] hover:underline">
            See all 51 →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {starters.map((challenge) => (
            <ChallengeCard key={challenge.id} challenge={challenge} />
          ))}
        </div>
      </section>

      {/* Five Topics */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-lab-text">Browse by Topic</h2>
          <p className="text-sm text-lab-muted">
            Pick a subject area to explore its interactive simulations.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {DOMAINS.map((domain) => {
            const Icon = domainIcons[domain.iconName];
            const stat = mastery.domainStats.find((d) => d.domainId === domain.id);
            const done = stat?.completed ?? 0;

            return (
              <Link
                key={domain.id}
                to={`/domain/${domain.id}`}
                className="group rounded-2xl border-2 border-lab-border bg-lab-surface p-4 shadow-sm hover:border-[#1474E0] hover:shadow-md transition-all flex items-start gap-3.5"
              >
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
                  style={{ backgroundColor: domain.accentColor }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-lab-text group-hover:text-[#1474E0] transition-colors truncate">
                      {domain.shortName}
                    </h3>
                    <span className="rounded-md bg-lab-panel px-2 py-0.5 font-mono text-xs font-bold text-lab-text shrink-0">
                      {done}/{domain.challengeCount}
                    </span>
                  </div>
                  <p className="text-xs text-lab-muted line-clamp-2">{domain.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
};

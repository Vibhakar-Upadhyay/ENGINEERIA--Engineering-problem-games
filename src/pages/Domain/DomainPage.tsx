import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { DOMAINS, DOMAIN_MAP } from '@/data/domains';
import { CHALLENGE_REGISTRY, getChallengesByDomain } from '@/data/challengeRegistry';
import { ChallengeCard } from '@/components/cards/ChallengeCard';
import { useProgressStore } from '@/store/progressStore';
import { calculateDomainMastery } from '@/lib/calculations/mastery';
import { DomainId } from '@/types/challenge';
import { useSeo } from '@/hooks/useSeo';

export const DomainPage: React.FC = () => {
  const { domainId } = useParams<{ domainId: string }>();
  const resolvedId: DomainId =
    domainId && domainId in DOMAIN_MAP ? (domainId as DomainId) : 'logic-systems';
  const domain = DOMAIN_MAP[resolvedId];
  const challenges = getChallengesByDomain(resolvedId);

  useSeo({
    title: `${domain.name} (${domain.challengeCount} Labs) | ENGINEERIA`,
    description: `${domain.description} Explore ${domain.challengeCount} interactive simulations in ENGINEERIA.`,
    canonicalPath: `/domain/${domain.id}`,
    keywords: [domain.name, domain.shortName, 'engineering simulations', 'ENGINEERIA'],
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: domain.name,
        description: domain.description,
        url: `https://engineeria.app/domain/${domain.id}`,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: challenges.length,
          itemListElement: challenges.map((c, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: c.title,
            url: `https://engineeria.app/challenge/${c.slug}`,
          })),
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Lab Home', item: 'https://engineeria.app/' },
          {
            '@type': 'ListItem',
            position: 2,
            name: domain.name,
            item: `https://engineeria.app/domain/${domain.id}`,
          },
        ],
      },
    ],
  });
  const records = useProgressStore((s) => s.records);
  const stats = calculateDomainMastery(resolvedId, CHALLENGE_REGISTRY, records);

  return (
    <div className="space-y-6">
      {/* Domain switcher tabs */}
      <div className="flex flex-wrap gap-2">
        {DOMAINS.map((d) => (
          <Link
            key={d.id}
            to={`/domain/${d.id}`}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              d.id === resolvedId
                ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-300'
                : 'border-lab-border bg-lab-surface text-lab-muted hover:text-lab-text'
            }`}
          >
            {d.shortName} ({d.challengeCount})
          </Link>
        ))}
      </div>

      {/* Domain Header */}
      <section className="rounded-2xl border border-lab-border bg-lab-surface p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div
              className="text-xs font-mono uppercase tracking-widest"
              style={{ color: domain.accentColor }}
            >
              {domain.code}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-lab-text">{domain.name}</h1>
            <p className="text-sm text-lab-muted max-w-2xl">{domain.description}</p>
          </div>

          <div className="rounded-xl border border-lab-border bg-lab-panel px-5 py-4 min-w-[210px] space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-lab-muted">Domain Mastery</span>
              <span className="text-cyan-400 font-semibold">{stats.levelLabel}</span>
            </div>
            <div className="text-2xl font-bold font-mono text-lab-text">
              {stats.completed}/{stats.total} Solved
            </div>
            <div className="h-1.5 w-full rounded-full bg-lab-bg overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.round((stats.completed / stats.total) * 100)}%`,
                  backgroundColor: domain.accentColor,
                }}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {challenges.map((challenge) => (
          <ChallengeCard key={challenge.id} challenge={challenge} />
        ))}
      </div>
    </div>
  );
};

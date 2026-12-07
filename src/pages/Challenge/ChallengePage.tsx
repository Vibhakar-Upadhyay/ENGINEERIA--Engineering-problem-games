import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { getChallengeByIdOrSlug } from '@/data/challengeRegistry';
import { CHALLENGE_COMPONENTS } from '@/features/challenges/challengeComponents';
import { ChallengeWorkbench } from '@/components/shared/ChallengeWorkbench';
import { DOMAIN_MAP } from '@/data/domains';
import { useSeo } from '@/hooks/useSeo';

export const ChallengePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const meta = getChallengeByIdOrSlug(slug);
  const domain = meta ? DOMAIN_MAP[meta.domain] : null;

  useSeo(
    meta && domain
      ? {
          title: `${meta.title} — ${domain.shortName} Simulation | ENGINEERIA`,
          description: `${meta.shortSummary} Interactive ${meta.difficulty} ${domain.shortName} lab (~${meta.estimatedMinutes} min) with Concept X-Ray and guided analysis.`,
          canonicalPath: `/challenge/${meta.slug}`,
          ogType: 'article',
          keywords: [...meta.conceptTags, domain.shortName, 'engineering simulation', 'ENGINEERIA'],
          jsonLd: [
            {
              '@context': 'https://schema.org',
              '@type': 'LearningResource',
              name: meta.title,
              description: meta.problemStatement,
              learningResourceType: 'Interactive Simulation',
              educationalUse: 'Simulation',
              educationalLevel: meta.difficulty,
              timeRequired: `PT${meta.estimatedMinutes}M`,
              teaches: meta.learningObjectives,
              keywords: meta.conceptTags.join(', '),
              isAccessibleForFree: true,
              inLanguage: 'en',
              url: `https://engineeria.app/challenge/${meta.slug}`,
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
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: meta.title,
                  item: `https://engineeria.app/challenge/${meta.slug}`,
                },
              ],
            },
          ],
        }
      : {
          title: 'Challenge Not Found | ENGINEERIA',
          description: 'Requested interactive engineering challenge module was not found.',
          canonicalPath: '/library',
          noindex: true,
        }
  );

  if (!meta) {
    return (
      <div className="rounded-xl border border-lab-border bg-lab-surface p-10 text-center space-y-3">
        <h1 className="text-xl font-bold text-lab-text">Challenge Not Found</h1>
        <p className="text-sm text-lab-muted">
          No challenge module matched <code className="text-cyan-400">{slug}</code>.
        </p>
        <Link
          to="/library"
          className="inline-block rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950"
        >
          Browse All 51 Challenges
        </Link>
      </div>
    );
  }

  const GameComponent = CHALLENGE_COMPONENTS[meta.id];
  if (!GameComponent) {
    return (
      <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-8 text-center">
        <p className="text-sm text-rose-200">
          Missing interactive component registration for {meta.id}.
        </p>
      </div>
    );
  }

  return <ChallengeWorkbench meta={meta} GameComponent={GameComponent} />;
};

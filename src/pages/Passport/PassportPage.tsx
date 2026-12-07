import React from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Clock, HelpCircle, ShieldCheck } from 'lucide-react';
import { CHALLENGE_REGISTRY } from '@/data/challengeRegistry';
import { DOMAIN_MAP } from '@/data/domains';
import { useProgressStore } from '@/store/progressStore';
import { calculateOverallMastery } from '@/lib/calculations/mastery';
import { useSeo } from '@/hooks/useSeo';

export const PassportPage: React.FC = () => {
  useSeo({
    title: 'Engineering Lab Passport | ENGINEERIA',
    description: 'Local engineering mastery progress, completed challenges, and earned badges.',
    canonicalPath: '/passport',
    noindex: true,
  });
  const records = useProgressStore((s) => s.records);
  const badges = useProgressStore((s) => s.badges);
  const mastery = calculateOverallMastery(CHALLENGE_REGISTRY, records);

  const history = Object.values(records)
    .filter((r) => r.attempts > 0 || r.completed)
    .sort((a, b) => b.lastPlayedAt.localeCompare(a.lastPlayedAt));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-lab-text">
            Engineering Lab Passport
          </h1>
          <p className="text-sm text-lab-muted">
            Transparent local mastery metrics computed directly from your completed experiments.
          </p>
        </div>
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-right">
          <div className="text-[11px] font-mono uppercase text-cyan-300">Overall Mastery</div>
          <div className="text-xl font-bold font-mono text-lab-text">
            {mastery.overallPercent}% ({mastery.totalCompleted}/{mastery.totalChallenges})
          </div>
        </div>
      </div>

      {/* Transparent Formula Note */}
      <div className="rounded-xl border border-lab-border bg-lab-surface px-4 py-3 text-xs text-lab-muted flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-cyan-400 shrink-0" />
        <span>
          Mastery formula per domain: <code className="text-lab-text">70% × (Solved / Total) + 30% × (Mean Best Score / 100) × (Solved / Total)</code>. Stored locally in your browser.
        </span>
      </div>

      {/* Domain Mastery Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mastery.domainStats.map((stat) => {
          const dom = DOMAIN_MAP[stat.domainId];
          return (
            <Link
              key={stat.domainId}
              to={`/domain/${stat.domainId}`}
              className="rounded-xl border border-lab-border bg-lab-surface p-5 space-y-3 hover:border-cyan-500/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono" style={{ color: dom.accentColor }}>
                  {dom.shortName}
                </span>
                <span className="rounded bg-lab-panel px-2 py-0.5 text-[11px] font-mono text-lab-text">
                  {stat.levelLabel}
                </span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold font-mono text-lab-text">
                  {stat.completed}/{stat.total}
                </span>
                <span className="text-xs font-mono text-lab-muted">
                  Avg Score: {stat.averageScore}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-lab-panel overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${stat.masteryPercent}%`, backgroundColor: dom.accentColor }}
                />
              </div>
            </Link>
          );
        })}
      </section>

      {/* Earned Badges */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-lab-text flex items-center gap-2">
          <Award className="h-5 w-5 text-amber-400" />
          Earned Engineering Credentials ({badges.length})
        </h2>
        {badges.length === 0 ? (
          <div className="rounded-xl border border-lab-border bg-lab-surface p-6 text-sm text-lab-muted">
            No badges earned yet. Complete your first challenge to unlock your First Experiment credential!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {badges.map((b) => (
              <div
                key={b.id}
                className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-1"
              >
                <div className="font-semibold text-sm text-amber-300">{b.title}</div>
                <p className="text-xs text-lab-muted">{b.description}</p>
                <div className="text-[11px] font-mono text-lab-muted pt-1">
                  Earned {new Date(b.earnedAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Challenge Log Table */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-lab-text">Recorded Lab History</h2>
        {history.length === 0 ? (
          <div className="rounded-xl border border-lab-border bg-lab-surface p-6 text-sm text-lab-muted">
            No attempts recorded yet. Visit the{' '}
            <Link to="/library" className="text-cyan-400 hover:underline">
              Challenge Library
            </Link>{' '}
            to launch an experiment.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-lab-border bg-lab-surface">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-lab-border bg-lab-panel font-mono text-lab-muted uppercase">
                <tr>
                  <th className="px-4 py-3">Challenge</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Best Score</th>
                  <th className="px-4 py-3">Attempts</th>
                  <th className="px-4 py-3">Best Time</th>
                  <th className="px-4 py-3">Min Hints</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-lab-border/60">
                {history.map((rec) => {
                  const meta = CHALLENGE_REGISTRY.find((c) => c.id === rec.challengeId);
                  if (!meta) return null;
                  return (
                    <tr key={rec.challengeId} className="hover:bg-lab-panel/40">
                      <td className="px-4 py-3 font-medium text-lab-text">
                        <Link to={`/challenge/${meta.slug}`} className="hover:text-cyan-400">
                          #{String(meta.number).padStart(2, '0')} {meta.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        {rec.completed ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Solved
                          </span>
                        ) : (
                          <span className="text-amber-400">In Progress</span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-lab-text">{rec.bestScore}%</td>
                      <td className="px-4 py-3 font-mono text-lab-muted">{rec.attempts}</td>
                      <td className="px-4 py-3 font-mono text-lab-muted">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {rec.bestTimeSeconds !== null ? `${rec.bestTimeSeconds}s` : '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-lab-muted">
                        <span className="inline-flex items-center gap-1">
                          <HelpCircle className="h-3 w-3" />
                          {rec.hintsUsedMin !== null ? `${rec.hintsUsedMin}/4` : '—'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

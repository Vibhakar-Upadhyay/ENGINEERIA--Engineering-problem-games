import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, RotateCcw } from 'lucide-react';
import { getChallengeByIdOrSlug } from '@/data/challengeRegistry';
import { useProgressStore } from '@/store/progressStore';
import { useSeo } from '@/hooks/useSeo';

export const ResultsPage: React.FC = () => {
  const { challengeId } = useParams<{ challengeId: string }>();
  const meta = getChallengeByIdOrSlug(challengeId);

  useSeo({
    title: meta ? `${meta.title} Lab Report | ENGINEERIA` : 'Lab Report | ENGINEERIA',
    description: meta
      ? `Personal experiment results and engineering concept breakdown for ${meta.title}.`
      : 'Challenge experiment report.',
    canonicalPath: meta ? `/results/${meta.slug}` : '/library',
    noindex: true,
  });
  const record = useProgressStore((s) => (meta ? s.records[meta.id] : undefined));
  const lastResult = useProgressStore((s) => s.lastResult);

  if (!meta) {
    return (
      <div className="rounded-xl border border-lab-border bg-lab-surface p-8 text-center space-y-3">
        <h1 className="text-xl font-bold text-lab-text">Challenge Report Not Found</h1>
        <Link to="/library" className="text-sm text-cyan-400 hover:underline">
          Return to Challenge Library
        </Link>
      </div>
    );
  }

  const activeSummary =
    lastResult && lastResult.challengeId === meta.id ? lastResult.result : null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        to={`/challenge/${meta.slug}`}
        className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400 hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to {meta.title}
      </Link>

      <section className="rounded-2xl border border-lab-border bg-lab-surface p-6 space-y-5">
        <div className="flex items-center justify-between gap-4 border-b border-lab-border pb-4">
          <div>
            <div className="text-xs font-mono text-lab-muted">
              Challenge #{String(meta.number).padStart(2, '0')}
            </div>
            <h1 className="text-2xl font-bold text-lab-text">{meta.title} — Lab Report</h1>
          </div>
          {record?.completed && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              Verified Best: {record.bestScore}%
            </span>
          )}
        </div>

        {!record && !activeSummary ? (
          <p className="text-sm text-lab-muted">
            No completed runs recorded yet for this challenge.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
              <div className="text-[11px] font-mono text-lab-muted">BEST SCORE</div>
              <div className="text-xl font-bold font-mono text-cyan-400">
                {record?.bestScore ?? activeSummary?.score ?? 0}%
              </div>
            </div>
            <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
              <div className="text-[11px] font-mono text-lab-muted">ATTEMPTS</div>
              <div className="text-xl font-bold font-mono text-lab-text">
                {record?.attempts ?? 1}
              </div>
            </div>
            <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
              <div className="text-[11px] font-mono text-lab-muted">BEST TIME</div>
              <div className="text-xl font-bold font-mono text-lab-text">
                {record?.bestTimeSeconds ?? activeSummary?.elapsedSeconds ?? '—'}s
              </div>
            </div>
            <div className="rounded-lg border border-lab-border bg-lab-panel p-3">
              <div className="text-[11px] font-mono text-lab-muted">MIN HINTS</div>
              <div className="text-xl font-bold font-mono text-amber-400">
                {record?.hintsUsedMin ?? activeSummary?.hintsUsed ?? 0}/4
              </div>
            </div>
          </div>
        )}

        <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-2 text-xs">
          <h2 className="text-sm font-semibold text-lab-text">Engineering Concept Breakdown</h2>
          <p className="text-lab-text leading-relaxed">{meta.deepExplanation.coreConcept}</p>
          <p className="text-lab-muted leading-relaxed">
            {meta.deepExplanation.mathematicalOrPhysicalBasis}
          </p>
          <p className="text-lab-muted leading-relaxed">
            <strong className="text-emerald-400">Application:</strong>{' '}
            {meta.deepExplanation.realWorldEngineering}
          </p>
        </div>

        <Link
          to={`/challenge/${meta.slug}`}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
        >
          <RotateCcw className="h-4 w-4" />
          Re-open Lab Apparatus
        </Link>
      </section>
    </div>
  );
};

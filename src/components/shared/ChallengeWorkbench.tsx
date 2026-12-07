import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  HelpCircle,
  History,
  Lightbulb,
  RotateCcw,
  Sliders,
  Wrench,
} from 'lucide-react';
import {
  ChallengeGameProps,
  ChallengeMeta,
  ChallengeResultSummary,
  ReplayEvent,
} from '@/types/challenge';
import { DOMAIN_MAP } from '@/data/domains';
import { getNextChallenge } from '@/data/challengeRegistry';
import { useProgressStore } from '@/store/progressStore';
import { useSettingsStore } from '@/store/settingsStore';
import { ConceptXRayPanel } from './ConceptXRayPanel';
import { MistakeReplayPanel } from './MistakeReplayPanel';
import { AIMentorPanel } from './AIMentorPanel';

interface ChallengeWorkbenchProps {
  meta: ChallengeMeta;
  GameComponent: React.ComponentType<ChallengeGameProps>;
}

type HelperTab = 'hints' | 'xray' | 'history';

export const ChallengeWorkbench: React.FC<ChallengeWorkbenchProps> = ({
  meta,
  GameComponent,
}) => {
  const domain = DOMAIN_MAP[meta.domain];
  const nextChallenge = getNextChallenge(meta.id);
  const recordAttempt = useProgressStore((s) => s.recordAttempt);
  const recordCompletion = useProgressStore((s) => s.recordCompletion);
  const existingRecord = useProgressStore((s) => s.records[meta.id]);
  const soundEnabled = useSettingsStore((s) => s.soundEnabled);

  const [completedView, setCompletedView] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showPrediction, setShowPrediction] = useState(false);
  const [helperTab, setHelperTab] = useState<HelperTab>('hints');

  const [selectedPrediction, setSelectedPrediction] = useState<string>('');
  const [predictionSubmitted, setPredictionSubmitted] = useState(false);

  const [xrayEnabled, setXrayEnabled] = useState(false);
  const [reverseMode, setReverseMode] = useState(false);
  const [customMode, setCustomMode] = useState(false);

  const [hintsUsed, setHintsUsed] = useState(0);
  const [events, setEvents] = useState<ReplayEvent[]>([]);
  const [result, setResult] = useState<ChallengeResultSummary | null>(null);
  const [gameKey, setGameKey] = useState(0);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    setCompletedView(false);
    setShowGuide(false);
    setShowPrediction(false);
    setHelperTab('hints');
    setSelectedPrediction('');
    setPredictionSubmitted(false);
    setXrayEnabled(false);
    setReverseMode(false);
    setCustomMode(false);
    setHintsUsed(0);
    setEvents([]);
    setResult(null);
    setGameKey((k) => k + 1);
    startTimeRef.current = Date.now();
  }, [meta.id]);

  const handleLogEvent = useCallback(
    (ev: Omit<ReplayEvent, 'id' | 'step' | 'timestamp'>) => {
      setEvents((prev) => [
        ...prev,
        {
          ...ev,
          id: `ev-${prev.length + 1}-${Date.now()}`,
          step: prev.length + 1,
          timestamp: Date.now(),
        },
      ]);
    },
    []
  );

  const handleConfirmPrediction = () => {
    if (!selectedPrediction) return;
    setPredictionSubmitted(true);
    recordAttempt(meta.id, selectedPrediction);
  };

  const handleComplete = useCallback(
    (gameResult: ChallengeResultSummary) => {
      const elapsedSeconds =
        gameResult.elapsedSeconds > 0
          ? gameResult.elapsedSeconds
          : Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));

      const predCorrect =
        meta.prediction.recommendedOptionId === null
          ? null
          : selectedPrediction
          ? selectedPrediction === meta.prediction.recommendedOptionId
          : null;

      const hintPenalty = hintsUsed * 5;
      const adjustedScore = Math.max(10, Math.min(100, Math.round(gameResult.score - hintPenalty)));

      const finalResult: ChallengeResultSummary = {
        ...gameResult,
        score: adjustedScore,
        elapsedSeconds,
        hintsUsed,
        predictionMade: selectedPrediction || undefined,
        predictionCorrect: predCorrect,
      };

      setResult(finalResult);
      recordCompletion(meta.id, finalResult);
      setCompletedView(true);

      if (typeof window !== 'undefined') {
        window.scrollTo?.({ top: 0, behavior: 'smooth' });
      }

      if (soundEnabled && typeof window !== 'undefined' && 'AudioContext' in window) {
        try {
          const ctx = new AudioContext();
          const now = ctx.currentTime;
          [523.25, 659.25, 783.99].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.06, now + i * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.28);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + i * 0.08);
            osc.stop(now + i * 0.08 + 0.3);
          });
        } catch {
          // ignore Web Audio blocks
        }
      }
    },
    [
      hintsUsed,
      meta.id,
      meta.prediction.recommendedOptionId,
      recordCompletion,
      selectedPrediction,
      soundEnabled,
    ]
  );

  const handleRestartAll = () => {
    setEvents([]);
    setResult(null);
    setCompletedView(false);
    setGameKey((k) => k + 1);
    startTimeRef.current = Date.now();
  };

  return (
    <div className="space-y-5">
      {/* Clean Header */}
      <div className="flex flex-col gap-3 border-b border-lab-border pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-lab-muted">
          <div className="flex items-center gap-2">
            <Link to="/library" className="inline-flex items-center gap-1 hover:text-cyan-400">
              <ArrowLeft className="h-3.5 w-3.5" />
              Challenges
            </Link>
            <span>/</span>
            <Link to={`/domain/${meta.domain}`} style={{ color: domain.accentColor }}>
              {domain.shortName}
            </Link>
          </div>

          <div className="flex items-center gap-2 font-mono">
            <span>
              #{String(meta.number).padStart(2, '0')} · {meta.difficulty} · ~{meta.estimatedMinutes}m
            </span>
            {existingRecord?.completed && (
              <span className="inline-flex items-center gap-1 text-cyan-400 font-semibold">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {existingRecord.bestScore}%
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-lab-text">{meta.title}</h1>
            <p className="mt-1 text-sm text-lab-muted">{meta.shortSummary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowGuide((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                showGuide
                  ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-300'
                  : 'border-lab-border bg-lab-surface text-lab-text hover:border-cyan-500/40'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              {showGuide ? 'Hide Guide' : 'How It Works'}
            </button>

            <button
              type="button"
              onClick={() => setShowPrediction((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                showPrediction
                  ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                  : 'border-lab-border bg-lab-surface text-lab-text hover:border-amber-500/40'
              }`}
            >
              <HelpCircle className="h-3.5 w-3.5" />
              Predict First
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible How It Works Guide */}
      {showGuide && (
        <section className="rounded-xl border border-lab-border bg-lab-surface p-5 space-y-4 text-sm">
          <p className="text-lab-text leading-relaxed">{meta.problemStatement}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <div className="font-semibold text-cyan-300">Steps</div>
              <ol className="list-decimal list-inside space-y-1 text-lab-muted">
                {meta.instructions.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ol>
            </div>
            <div className="space-y-2">
              <div>
                <div className="font-semibold text-emerald-400">Assumptions &amp; Limits</div>
                <ul className="list-disc list-inside space-y-1 text-lab-muted mt-1">
                  {meta.assumptions.map((a, i) => (
                    <li key={`a-${i}`}>{a}</li>
                  ))}
                  {meta.limitations.map((l, i) => (
                    <li key={`l-${i}`}>{l}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Optional Quick Prediction Check */}
      {showPrediction && (
        <section className="rounded-xl border border-amber-500/30 bg-lab-surface p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
              <HelpCircle className="h-4 w-4" />
              Quick Prediction (Optional)
            </span>
            <button
              type="button"
              onClick={() => setShowPrediction(false)}
              className="text-xs text-lab-muted hover:text-lab-text"
            >
              Close
            </button>
          </div>
          <p className="text-sm font-medium text-lab-text">{meta.prediction.question}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {meta.prediction.options.map((opt) => {
              const selected = selectedPrediction === opt.id;
              const isRec = meta.prediction.recommendedOptionId === opt.id;
              let cls = 'border-lab-border bg-lab-panel/70 hover:border-cyan-500/40';
              if (predictionSubmitted) {
                if (isRec) cls = 'border-emerald-500/60 bg-emerald-500/10';
                else if (selected && meta.prediction.recommendedOptionId !== null)
                  cls = 'border-amber-500/60 bg-amber-500/10';
              } else if (selected) {
                cls = 'border-cyan-400 bg-cyan-500/15';
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={predictionSubmitted}
                  onClick={() => setSelectedPrediction(opt.id)}
                  className={`rounded-lg border p-3 text-left text-xs transition-colors ${cls}`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          {!predictionSubmitted ? (
            <button
              type="button"
              disabled={!selectedPrediction}
              onClick={handleConfirmPrediction}
              className="rounded-lg bg-amber-500 px-4 py-1.5 text-xs font-semibold text-slate-950 disabled:opacity-40"
            >
              Check Prediction
            </button>
          ) : (
            <p className="text-xs text-cyan-200 leading-relaxed">{meta.prediction.explanation}</p>
          )}
        </section>
      )}

      {/* Main Playable Area OR Completion Debrief */}
      {!completedView ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Interactive Simulation (Front & Center) */}
          <div className="xl:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-lab-border bg-lab-surface px-3.5 py-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={xrayEnabled}
                  onClick={() => {
                    const next = !xrayEnabled;
                    setXrayEnabled(next);
                    if (next) setHelperTab('xray');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    xrayEnabled
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                      : 'border-lab-border bg-lab-panel text-lab-muted hover:text-lab-text'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  X-Ray: {xrayEnabled ? 'ON' : 'OFF'}
                </button>

                {meta.supportsCustomMode && (
                  <button
                    type="button"
                    onClick={() => setCustomMode((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      customMode
                        ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                        : 'border-lab-border bg-lab-panel text-lab-muted hover:text-lab-text'
                    }`}
                  >
                    <Sliders className="h-3.5 w-3.5" />
                    Custom
                  </button>
                )}

                {meta.supportsReverseMode && (
                  <button
                    type="button"
                    onClick={() => setReverseMode((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      reverseMode
                        ? 'border-purple-500/50 bg-purple-500/15 text-purple-300'
                        : 'border-lab-border bg-lab-panel text-lab-muted hover:text-lab-text'
                    }`}
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    Reverse Mode
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleRestartAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-lab-border bg-lab-panel px-2.5 py-1 text-xs text-lab-muted hover:text-lab-text"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <div className="rounded-xl border border-lab-border bg-lab-surface p-4 sm:p-5">
              <Suspense
                fallback={
                  <div className="py-12 text-center text-sm text-lab-muted">
                    Loading simulation...
                  </div>
                }
              >
                <GameComponent
                  key={gameKey}
                  meta={meta}
                  xrayEnabled={xrayEnabled}
                  reverseMode={reverseMode}
                  customMode={customMode}
                  onLogEvent={handleLogEvent}
                  onComplete={handleComplete}
                  onAttempt={() => recordAttempt(meta.id)}
                />
              </Suspense>
            </div>
          </div>

          {/* Calm Single-Panel Tabbed Helper (Hints / X-Ray / History) */}
          <aside className="xl:col-span-4 space-y-3">
            <div className="grid grid-cols-3 gap-1 rounded-xl border border-lab-border bg-lab-surface p-1 text-xs">
              <button
                type="button"
                onClick={() => setHelperTab('hints')}
                className={`inline-flex items-center justify-center gap-1 rounded-lg py-2 font-medium transition-colors ${
                  helperTab === 'hints'
                    ? 'bg-lab-panel text-amber-300'
                    : 'text-lab-muted hover:text-lab-text'
                }`}
              >
                <Lightbulb className="h-3.5 w-3.5" />
                Hints ({hintsUsed}/4)
              </button>
              <button
                type="button"
                onClick={() => setHelperTab('xray')}
                className={`inline-flex items-center justify-center gap-1 rounded-lg py-2 font-medium transition-colors ${
                  helperTab === 'xray'
                    ? 'bg-lab-panel text-cyan-300'
                    : 'text-lab-muted hover:text-lab-text'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                X-Ray
              </button>
              <button
                type="button"
                onClick={() => setHelperTab('history')}
                className={`inline-flex items-center justify-center gap-1 rounded-lg py-2 font-medium transition-colors ${
                  helperTab === 'history'
                    ? 'bg-lab-panel text-emerald-300'
                    : 'text-lab-muted hover:text-lab-text'
                }`}
              >
                <History className="h-3.5 w-3.5" />
                Steps ({events.length})
              </button>
            </div>

            {helperTab === 'hints' && (
              <AIMentorPanel
                meta={meta}
                unlockedStage={hintsUsed}
                onUnlockStage={(next) => setHintsUsed(next)}
              />
            )}

            {helperTab === 'xray' && (
              <ConceptXRayPanel
                meta={meta}
                enabled={xrayEnabled}
                onToggle={() => setXrayEnabled((v) => !v)}
              />
            )}

            {helperTab === 'history' && <MistakeReplayPanel events={events} />}
          </aside>
        </div>
      ) : (
        result && (
          <div className="space-y-5">
            <section className="rounded-2xl border-2 border-[#53CE17] bg-lab-surface p-6 space-y-5 shadow-md">
              {/* Clear Final Solved Message */}
              <div
                role="status"
                className="rounded-xl border-2 border-[#53CE17] bg-[#53CE17]/15 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#53CE17] text-white shadow-sm">
                    <ClipboardCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-[#2F8209] dark:text-[#86EFAC]">
                      {result.score >= 95
                        ? `Awesome! You solved ${meta.title} optimally!`
                        : `Problem Solved! You completed ${meta.title}.`}
                    </div>
                    <p className="text-xs text-lab-text mt-0.5">{result.summaryText}</p>
                  </div>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <div className="inline-block rounded-lg bg-[#FAC602] px-3 py-1 text-xl font-extrabold font-mono text-[#18223D]">
                    {result.score}%
                  </div>
                  <div className="text-[11px] font-mono text-lab-muted mt-1">
                    {result.moves} moves · {result.elapsedSeconds}s · {result.hintsUsed} hints
                  </div>
                </div>
              </div>

              <h2 className="sr-only">{meta.title} — Completed</h2>

              <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-2.5 text-sm">
                <div className="text-xs font-semibold text-cyan-300">
                  Key Idea: {meta.deepExplanation.coreConcept}
                </div>
                {result.optimalComparison && (
                  <p className="text-xs text-amber-300 font-mono">{result.optimalComparison}</p>
                )}
                <p className="text-xs text-lab-muted leading-relaxed">
                  <strong className="text-lab-text">Why it works: </strong>
                  {meta.deepExplanation.mathematicalOrPhysicalBasis}
                </p>
                <p className="text-xs text-lab-muted leading-relaxed">
                  <strong className="text-emerald-400">Real-world use: </strong>
                  {meta.deepExplanation.realWorldEngineering}
                </p>
                {result.predictionCorrect !== null && result.predictionCorrect !== undefined && (
                  <p className="text-xs text-lab-text pt-1">
                    <strong>Your initial prediction: </strong>
                    {result.predictionCorrect
                      ? 'Spot on — your intuition matched the outcome!'
                      : 'Surprising result — experimenting revealed the counterintuitive behavior!'}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setCompletedView(false)}
                    className="inline-flex items-center gap-2 rounded-xl border border-lab-border bg-lab-panel px-4 py-2 text-xs font-medium text-lab-text hover:border-cyan-500/40"
                  >
                    Back to Simulation
                  </button>
                  <button
                    type="button"
                    onClick={handleRestartAll}
                    className="inline-flex items-center gap-2 rounded-xl border border-lab-border bg-lab-panel px-4 py-2 text-xs font-medium text-lab-text hover:border-cyan-500/40"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Play Again
                  </button>
                  <Link
                    to={`/results/${meta.slug}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-lab-border bg-lab-panel px-4 py-2 text-xs font-medium text-lab-text hover:border-cyan-500/40"
                  >
                    Saved Report
                  </Link>
                </div>

                {nextChallenge && (
                  <Link
                    to={`/challenge/${nextChallenge.slug}`}
                    className="game-btn-blue inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold"
                  >
                    Next: {nextChallenge.title}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </section>

            <MistakeReplayPanel events={events} />
          </div>
        )
      )}
    </div>
  );
};

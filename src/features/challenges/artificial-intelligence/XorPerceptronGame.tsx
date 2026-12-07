import React, { useMemo, useState } from 'react';
import { ChallengeGameProps } from '@/types/challenge';
import {
  XOR_DATASET,
  XorMlpWeights,
  evaluateLinearPerceptronXor,
  evaluateXorMlp,
  forwardXorMlp,
  getAnalyticXorMlpWeights,
  trainXorMlp,
} from '@/engines/artificial-intelligence/xorPerceptron';
import { Cpu } from 'lucide-react';

export const XorPerceptronGame: React.FC<ChallengeGameProps> = ({
  xrayEnabled,
  onLogEvent,
  onComplete,
}) => {
  const [mode, setMode] = useState<'linear' | 'mlp'>('linear');
  const [w1, setW1] = useState(1.0);
  const [w2, setW2] = useState(1.0);
  const [bias, setBias] = useState(-0.5);
  const [testedLinearLimit, setTestedLinearLimit] = useState(false);

  const [mlpWeights, setMlpWeights] = useState<XorMlpWeights>({
    wh1: [0.5, -0.5, 0],
    wh2: [-0.5, 0.5, 0],
    wo: [0.5, 0.5, -0.2],
  });

  const linearEval = useMemo(
    () => evaluateLinearPerceptronXor(w1, w2, bias),
    [w1, w2, bias]
  );
  const mlpEval = useMemo(() => evaluateXorMlp(mlpWeights), [mlpWeights]);

  // Precompute heatmap cells for 2D decision contour
  const contourCells = useMemo(() => {
    const cells: { x: number; y: number; val: number }[] = [];
    const steps = 14;
    for (let ix = 0; ix < steps; ix++) {
      for (let iy = 0; iy < steps; iy++) {
        const x1 = (ix + 0.5) / steps;
        const x2 = (iy + 0.5) / steps;
        const val =
          mode === 'linear'
            ? w1 * x1 + w2 * x2 + bias >= 0
              ? 1
              : 0
            : forwardXorMlp(x1, x2, mlpWeights).out;
        cells.push({ x: x1, y: x2, val });
      }
    }
    return cells;
  }, [mode, w1, w2, bias, mlpWeights]);

  const handleTrainBackprop = () => {
    const trained = trainXorMlp(3000, 0.85);
    setMlpWeights(trained);
    const ev = evaluateXorMlp(trained);
    onLogEvent({
      action: 'Train 2-2-1 MLP via Backpropagation',
      detail: `Accuracy = ${ev.correctCount}/4, MSE = ${ev.lossMse.toFixed(4)}`,
      status: ev.correctCount === 4 ? 'valid' : 'suboptimal',
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode('linear')}
          className={`rounded-lg border px-4 py-2 text-xs font-semibold ${
            mode === 'linear'
              ? 'border-amber-400 bg-amber-500/20 text-amber-200'
              : 'border-lab-border bg-lab-panel text-lab-muted'
          }`}
        >
          1. Single Linear Perceptron (Max 3/4)
        </button>
        <button
          type="button"
          onClick={() => {
            setTestedLinearLimit(true);
            setMode('mlp');
          }}
          className={`rounded-lg border px-4 py-2 text-xs font-semibold ${
            mode === 'mlp'
              ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
              : 'border-lab-border bg-lab-panel text-lab-muted'
          }`}
        >
          2. 2-Layer MLP (Hidden Feature Space)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        {/* 2D Decision Plane */}
        <div className="rounded-xl border border-lab-border bg-lab-bg p-4 flex justify-center">
          <svg viewBox="-0.25 -0.25 1.5 1.5" className="w-64 h-64" aria-label="XOR decision plane">
            {contourCells.map((c, idx) => (
              <rect
                key={idx}
                x={c.x - 1 / 28}
                y={1 - c.y - 1 / 28}
                width={1 / 14 + 0.005}
                height={1 / 14 + 0.005}
                fill={c.val >= 0.5 ? '#06b6d4' : '#f59e0b'}
                fillOpacity={mode === 'linear' ? 0.2 : Math.abs(c.val - 0.5) * 0.55 + 0.05}
              />
            ))}
            <rect x="0" y="0" width="1" height="1" fill="none" stroke="#475569" strokeWidth="0.015" />

            {XOR_DATASET.map((pt, idx) => (
              <g key={idx}>
                <circle
                  cx={pt.x1}
                  cy={1 - pt.x2}
                  r="0.07"
                  fill={pt.target === 1 ? '#06b6d4' : '#f59e0b'}
                  stroke="#ffffff"
                  strokeWidth="0.02"
                />
                <text
                  x={pt.x1}
                  y={1 - pt.x2 + 0.025}
                  textAnchor="middle"
                  fill="#0f172a"
                  fontSize="0.08"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {pt.target}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Controls */}
        <div className="rounded-xl border border-lab-border bg-lab-panel p-4 space-y-4 text-xs">
          {mode === 'linear' ? (
            <>
              <div className="font-semibold text-amber-300">
                Linear Boundary: w₁x₁ + w₂x₂ + b ≥ 0 → {linearEval.correctCount}/4 Correct (Ceiling: 75%)
              </div>
              <label className="block space-y-1">
                <span>w₁ = {w1.toFixed(1)}</span>
                <input
                  type="range"
                  min={-3}
                  max={3}
                  step={0.2}
                  value={w1}
                  onChange={(e) => {
                    setW1(Number(e.target.value));
                    setTestedLinearLimit(true);
                  }}
                  className="w-full accent-amber-400"
                />
              </label>
              <label className="block space-y-1">
                <span>w₂ = {w2.toFixed(1)}</span>
                <input
                  type="range"
                  min={-3}
                  max={3}
                  step={0.2}
                  value={w2}
                  onChange={(e) => {
                    setW2(Number(e.target.value));
                    setTestedLinearLimit(true);
                  }}
                  className="w-full accent-amber-400"
                />
              </label>
              <label className="block space-y-1">
                <span>bias b = {bias.toFixed(1)}</span>
                <input
                  type="range"
                  min={-3}
                  max={3}
                  step={0.2}
                  value={bias}
                  onChange={(e) => {
                    setBias(Number(e.target.value));
                    setTestedLinearLimit(true);
                  }}
                  className="w-full accent-amber-400"
                />
              </label>
            </>
          ) : (
            <>
              <div className="font-semibold text-cyan-300 flex items-center gap-1.5">
                <Cpu className="h-4 w-4" />
                2-2-1 MLP Accuracy: {mlpEval.correctCount}/4 (MSE: {mlpEval.lossMse.toFixed(4)})
              </div>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleTrainBackprop}
                  className="w-full rounded-lg bg-cyan-500 py-2 font-semibold text-slate-950 hover:bg-cyan-400"
                >
                  Train MLP via Backpropagation (3,000 steps)
                </button>
                <button
                  type="button"
                  onClick={() => setMlpWeights(getAnalyticXorMlpWeights())}
                  className="w-full rounded-lg border border-lab-border bg-lab-bg py-2 text-lab-text hover:border-cyan-400"
                >
                  Load Analytic OR + NAND → AND Weights
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
                {XOR_DATASET.map((pt, i) => (
                  <div key={i} className="rounded bg-lab-bg p-1.5 border border-lab-border">
                    ({pt.x1},{pt.x2}) → {mlpEval.outputs[i].toFixed(2)} (target {pt.target})
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {xrayEnabled && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs font-mono text-lab-muted">
          X-RAY Hidden Feature Map: Hidden layer maps (0,1) and (1,0) to (h₁≈1, h₂≈1), while (0,0)
          maps to (0,1) and (1,1) maps to (1,0) — making XOR linearly separable in (h₁, h₂) space!
        </div>
      )}

      <button
        type="button"
        disabled={!(testedLinearLimit && mlpEval.correctCount === 4)}
        onClick={() =>
          onComplete({
            completed: true,
            score: 100,
            moves: 2,
            elapsedSeconds: 0,
            hintsUsed: 0,
            summaryText:
              'Confirmed single-layer linear perceptron failure on XOR (max 3/4) and solved 4/4 via a 2-layer MLP.',
          })
        }
        className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
      >
        Complete Neural Network Lab (Test Linear Ceiling + Solve 4/4 with MLP)
      </button>
    </div>
  );
};

export default XorPerceptronGame;

import React from 'react';
import { Eye, Layers, Sparkles } from 'lucide-react';
import { ChallengeMeta } from '@/types/challenge';

interface ConceptXRayPanelProps {
  meta: ChallengeMeta;
  enabled: boolean;
  onToggle: () => void;
}

export const ConceptXRayPanel: React.FC<ConceptXRayPanelProps> = ({
  meta,
  enabled,
  onToggle,
}) => {
  return (
    <section
      aria-label="Concept X-Ray Control"
      className="rounded-xl border border-lab-border bg-lab-surface p-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
            <Eye className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-lab-text">Concept X-Ray</h3>
            <p className="text-xs text-lab-muted">
              Overlay live internal state, graphs, tables & invariants
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          onClick={onToggle}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
            enabled
              ? 'bg-cyan-500 border-cyan-400'
              : 'bg-lab-panel border-lab-border'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              enabled ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {enabled && (
        <div className="mt-3 rounded-lg border border-cyan-500/30 bg-cyan-500/5 p-3 text-xs space-y-1.5">
          <div className="flex items-center gap-1.5 font-semibold text-cyan-300">
            <Layers className="h-3.5 w-3.5" />
            <span>Active Concept Lens: {meta.deepExplanation.coreConcept}</span>
          </div>
          <p className="text-lab-muted leading-relaxed">
            {meta.deepExplanation.mathematicalOrPhysicalBasis}
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {meta.conceptTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded bg-lab-panel px-2 py-0.5 font-mono text-[11px] text-cyan-300 border border-cyan-500/20"
              >
                <Sparkles className="h-2.5 w-2.5" />
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

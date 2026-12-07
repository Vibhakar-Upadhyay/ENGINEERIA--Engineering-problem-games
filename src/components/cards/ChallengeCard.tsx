import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Star, ArrowRight } from 'lucide-react';
import { ChallengeMeta } from '@/types/challenge';
import { DOMAIN_MAP } from '@/data/domains';
import { useProgressStore } from '@/store/progressStore';

interface ChallengeCardProps {
  challenge: ChallengeMeta;
}

const difficultyLabel: Record<ChallengeMeta['difficulty'], { text: string; cls: string }> = {
  Foundational: { text: 'Easy', cls: 'bg-[#53CE17]/15 text-[#2F8209]' },
  Intermediate: { text: 'Medium', cls: 'bg-[#1474E0]/15 text-[#1062C4]' },
  Advanced: { text: 'Hard', cls: 'bg-[#FAC602]/25 text-[#92400E]' },
  Expert: { text: 'Expert', cls: 'bg-[#40436C]/15 text-[#40436C] dark:text-[#C7D2FE]' },
};

export const ChallengeCard: React.FC<ChallengeCardProps> = ({ challenge }) => {
  const record = useProgressStore((s) => s.records[challenge.id]);
  const toggleFavorite = useProgressStore((s) => s.toggleFavorite);
  const domain = DOMAIN_MAP[challenge.domain];
  const diff = difficultyLabel[challenge.difficulty];

  return (
    <article className="group flex flex-col justify-between rounded-2xl border-2 border-lab-border bg-lab-surface p-4 shadow-sm hover:border-[#1474E0] hover:shadow-md transition-all">
      <div>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-mono font-bold" style={{ color: domain.accentColor }}>
            #{String(challenge.number).padStart(2, '0')} · {domain.shortName}
          </span>
          <div className="flex items-center gap-1.5">
            {record?.completed && (
              <span
                className="inline-flex items-center gap-1 rounded-full bg-[#53CE17] px-2 py-0.5 text-[11px] font-bold text-white shadow-sm"
                title={`Best score: ${record.bestScore}%`}
              >
                <CheckCircle2 className="h-3 w-3" />
                {record.bestScore}%
              </span>
            )}
            <button
              type="button"
              onClick={() => toggleFavorite(challenge.id)}
              aria-label={
                record?.favorite
                  ? `Remove ${challenge.title} from favorites`
                  : `Favorite ${challenge.title}`
              }
              className={`rounded p-1 transition-colors ${
                record?.favorite
                  ? 'text-[#E8B300]'
                  : 'text-lab-muted/60 hover:text-lab-text'
              }`}
            >
              <Star className={`h-4 w-4 ${record?.favorite ? 'fill-[#FAC602]' : ''}`} />
            </button>
          </div>
        </div>

        <Link to={`/challenge/${challenge.slug}`} className="mt-2 block">
          <h3 className="text-base font-bold text-lab-text group-hover:text-[#1474E0] transition-colors">
            {challenge.title}
          </h3>
          <p className="mt-1 text-sm text-lab-muted line-clamp-2">{challenge.shortSummary}</p>
        </Link>
      </div>

      <div className="mt-4 pt-3 border-t border-lab-border/70 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 font-mono text-lab-muted">
          <span className={`rounded-md px-2 py-0.5 font-semibold ${diff.cls}`}>{diff.text}</span>
          <span>{challenge.estimatedMinutes} min</span>
        </div>

        <Link
          to={`/challenge/${challenge.slug}`}
          className="inline-flex items-center gap-1 rounded-lg bg-[#1474E0] px-3 py-1 text-xs font-bold text-white hover:bg-[#1E84F5] transition-colors"
        >
          Play
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
};

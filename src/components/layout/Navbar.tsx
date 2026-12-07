import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Award, Compass, FlaskConical, Grid, Home, Settings, CheckCircle2 } from 'lucide-react';
import { useProgressStore } from '@/store/progressStore';
import { CHALLENGE_REGISTRY } from '@/data/challengeRegistry';

export const Navbar: React.FC = () => {
  const records = useProgressStore((s) => s.records);
  const completedCount = Object.values(records).filter((r) => r.completed).length;

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold transition-all ${
      isActive
        ? 'bg-[#FAC602] text-[#18223D] shadow-sm'
        : 'text-white/90 hover:text-white hover:bg-white/15'
    }`;

  const mobileNavClass = ({ isActive }: { isActive: boolean }) =>
    `flex-1 flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 min-h-[48px] text-[11px] font-bold transition-all ${
      isActive
        ? 'bg-[#FAC602] text-[#18223D] shadow-sm'
        : 'text-white/90 hover:text-white active:bg-white/15'
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#1474E0] border-b-4 border-[#0B4FA1] shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 sm:gap-4 px-3 py-2 sm:px-6 sm:py-2.5">
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 group min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FAC602] text-[#18223D] border-b-2 border-[#C49200] shadow-sm">
              <FlaskConical className="h-5 w-5" />
            </div>
            <span className="text-base sm:text-lg font-extrabold tracking-wide text-white truncate">
              ENGINEERIA
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1.5">
            <NavLink to="/" end className={navClass}>
              <Home className="h-4 w-4" />
              Home
            </NavLink>
            <NavLink to="/library" className={navClass}>
              <Grid className="h-4 w-4" />
              Challenges
            </NavLink>
            <NavLink to="/domain/logic-systems" className={navClass}>
              <Compass className="h-4 w-4" />
              Topics
            </NavLink>
            <NavLink to="/passport" className={navClass}>
              <Award className="h-4 w-4" />
              Progress
            </NavLink>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              to="/passport"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D4D9B] border border-white/20 px-2.5 sm:px-3 py-1.5 min-h-[38px] text-xs font-bold font-mono text-white hover:bg-[#0A3D7D] transition-colors"
              title="Completed challenges"
            >
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#53CE17] text-white shrink-0">
                <CheckCircle2 className="h-3 w-3" />
              </span>
              <span>
                {completedCount}/{CHALLENGE_REGISTRY.length}
                <span className="hidden sm:inline"> solved</span>
              </span>
            </Link>
            <Link
              to="/settings"
              aria-label="Settings"
              className="inline-flex items-center justify-center rounded-xl bg-white/15 h-9 w-9 sm:h-10 sm:w-10 text-white hover:bg-white/25 transition-colors"
            >
              <Settings className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Fixed Thumb-Friendly Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-50 md:hidden flex items-center gap-1 border-t-4 border-[#0B4FA1] bg-[#1474E0]/95 backdrop-blur-md px-2 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(11,79,161,0.28)]"
      >
        <NavLink to="/" end className={mobileNavClass}>
          <Home className="h-4 w-4" />
          <span>Home</span>
        </NavLink>
        <NavLink to="/library" className={mobileNavClass}>
          <Grid className="h-4 w-4" />
          <span>Challenges</span>
        </NavLink>
        <NavLink to="/domain/logic-systems" className={mobileNavClass}>
          <Compass className="h-4 w-4" />
          <span>Topics</span>
        </NavLink>
        <NavLink to="/passport" className={mobileNavClass}>
          <Award className="h-4 w-4" />
          <span>Progress</span>
        </NavLink>
        <NavLink to="/settings" className={mobileNavClass}>
          <Settings className="h-4 w-4" />
          <span>Settings</span>
        </NavLink>
      </nav>
    </>
  );
};

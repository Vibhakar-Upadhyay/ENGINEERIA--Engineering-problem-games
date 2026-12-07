import React, { useEffect } from 'react';
import { Navbar } from './Navbar';
import { useSettingsStore } from '@/store/settingsStore';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const theme = useSettingsStore((s) => s.theme);
  const reducedMotion = useSettingsStore((s) => s.reducedMotion);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(theme);
    if (reducedMotion) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }
  }, [theme, reducedMotion]);

  return (
    <div className="min-h-screen flex flex-col bg-lab-bg text-lab-text">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-6xl px-3 py-4 sm:px-6 sm:py-6 lg:py-8">
        {children}
      </main>
      <footer className="border-t border-lab-border bg-lab-surface/60 pt-5 pb-24 md:pb-5 text-xs text-lab-muted">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-2 px-4 sm:px-6">
          <span>
            <strong className="text-lab-text">ENGINEERIA</strong> — Learn. Experiment. Fail. Analyse. Solve.
          </span>
          <span>51 interactive puzzles · Progress saved locally in your browser</span>
        </div>
      </footer>
    </div>
  );
};

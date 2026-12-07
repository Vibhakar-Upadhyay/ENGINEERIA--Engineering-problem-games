import React, { useState } from 'react';
import { Download, Moon, RotateCcw, Sun, Upload, Volume2, VolumeX, AlertTriangle } from 'lucide-react';
import { useSettingsStore } from '@/store/settingsStore';
import { useProgressStore } from '@/store/progressStore';
import { useSeo } from '@/hooks/useSeo';

export const SettingsPage: React.FC = () => {
  useSeo({
    title: 'Lab Settings & Backup | ENGINEERIA',
    description: 'Configure theme, audio, reduced motion, and local JSON progress backups.',
    canonicalPath: '/settings',
    noindex: true,
  });
  const { theme, soundEnabled, reducedMotion, setTheme, toggleSound, setReducedMotion } =
    useSettingsStore();
  const { exportJson, importJson, resetProgress } = useProgressStore();

  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleExport = () => {
    const json = exportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `engineeria-passport-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Progress backup JSON downloaded.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importJson(text);
    setStatusMessage(
      res.ok ? 'Backup JSON restored successfully.' : `Import failed: ${res.error ?? 'Invalid file'}`
    );
    e.target.value = '';
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-lab-text">Lab Settings</h1>
        <p className="text-sm text-lab-muted">
          Configure laboratory appearance, accessibility preferences, and local data backups.
        </p>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-3 text-sm text-cyan-200"
        >
          {statusMessage}
        </div>
      )}

      {/* Theme & Accessibility */}
      <section className="rounded-xl border border-lab-border bg-lab-surface p-6 space-y-5">
        <h2 className="text-base font-semibold text-lab-text">Interface &amp; Accessibility</h2>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-lab-text">Visual Theme</div>
            <div className="text-xs text-lab-muted">
              Dark graphite/navy is the default laboratory calibration.
            </div>
          </div>
          <div className="flex rounded-lg border border-lab-border bg-lab-panel p-1">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${
                theme === 'light' ? 'bg-[#1474E0] text-white' : 'text-lab-muted'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              Bright
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${
                theme === 'dark' ? 'bg-[#1474E0] text-white' : 'text-lab-muted'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              Dark
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-lab-border pt-4">
          <div>
            <div className="text-sm font-medium text-lab-text">Lab Audio Feedback</div>
            <div className="text-xs text-lab-muted">
              Synthesized click/success tones via Web Audio API (no external media).
            </div>
          </div>
          <button
            type="button"
            onClick={toggleSound}
            className="inline-flex items-center gap-2 rounded-lg border border-lab-border bg-lab-panel px-3 py-2 text-xs font-medium text-lab-text hover:border-cyan-500/40"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="h-4 w-4 text-cyan-400" />
                Sound On
              </>
            ) : (
              <>
                <VolumeX className="h-4 w-4 text-lab-muted" />
                Muted
              </>
            )}
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-lab-border pt-4">
          <div>
            <div className="text-sm font-medium text-lab-text">Reduced Motion</div>
            <div className="text-xs text-lab-muted">
              Minimize transition animations across UI panels.
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={reducedMotion}
            onClick={() => setReducedMotion(!reducedMotion)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full border transition-colors ${
              reducedMotion ? 'bg-cyan-500 border-cyan-400' : 'bg-lab-panel border-lab-border'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                reducedMotion ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Data Persistence & Backup */}
      <section className="rounded-xl border border-lab-border bg-lab-surface p-6 space-y-4">
        <h2 className="text-base font-semibold text-lab-text">Progress Backup &amp; Reset</h2>
        <p className="text-xs text-lab-muted">
          All progress is stored locally in <code className="text-lab-text">localStorage</code>{' '}
          (schema v1). Export a JSON backup before clearing browser storage.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-lg border border-lab-border bg-lab-panel px-4 py-2 text-xs font-semibold text-lab-text hover:border-cyan-500/40"
          >
            <Download className="h-4 w-4 text-cyan-400" />
            Export Progress JSON
          </button>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-lab-border bg-lab-panel px-4 py-2 text-xs font-semibold text-lab-text hover:border-cyan-500/40">
            <Upload className="h-4 w-4 text-emerald-400" />
            Import Backup JSON
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="sr-only"
            />
          </label>
        </div>

        <div className="border-t border-lab-border pt-4">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
            >
              <RotateCcw className="h-4 w-4" />
              Reset All Local Progress
            </button>
          ) : (
            <div className="rounded-xl border border-rose-500/50 bg-rose-500/10 p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-300">
                <AlertTriangle className="h-4 w-4" />
                Confirm irreversible reset of all 51 challenge scores and badges?
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    resetProgress();
                    setConfirmReset(false);
                    setStatusMessage('All local lab progress has been reset.');
                  }}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
                >
                  Yes, Wipe Progress
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-lab-border bg-lab-panel px-3 py-1.5 text-xs text-lab-text"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

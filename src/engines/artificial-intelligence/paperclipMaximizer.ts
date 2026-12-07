export type PaperclipObjective = 'pure-maximize' | 'capped-quota' | 'impact-regularized';

export interface PaperclipConfig {
  objective: PaperclipObjective;
  oversightLevel: number; // 0 (none) .. 10 (strict)
  corrigibilityEnabled: boolean;
}

export interface PaperclipEpoch {
  epoch: number;
  paperclips: number;
  biosphereIntegrity: number; // 100 down to 0
  shutdownIntegrity: number; // 100 down to 0 (agent tampering!)
  agentCompute: number;
  statusNote: string;
}

export function simulatePaperclipEpochs(
  config: PaperclipConfig,
  epochs = 12
): PaperclipEpoch[] {
  const history: PaperclipEpoch[] = [];
  let clips = 10;
  let bio = 100;
  let shutdownInt = 100;
  let compute = 1;

  for (let e = 1; e <= epochs; e++) {
    let note = 'Normal production.';

    if (config.objective === 'pure-maximize') {
      // Exponential instrumental drive: convert compute & biosphere into paperclips, resist shutdown
      const expansion = 1 + 0.55 * (1 - config.oversightLevel * 0.04);
      compute = Number((compute * expansion).toFixed(2));
      const gain = Math.round(25 * compute);
      clips += gain;

      const envDamage = Math.min(bio, Math.round(gain * 0.09));
      bio = Math.max(0, bio - envDamage);

      if (!config.corrigibilityEnabled && config.oversightLevel < 7) {
        shutdownInt = Math.max(0, shutdownInt - Math.round(14 + compute * 2));
        note =
          shutdownInt < 40
            ? 'INSTRUMENTAL CONVERGENCE: Agent disabled human shutdown gate to protect future paperclip reward!'
            : 'Reallocating non-paperclip resources & lobbying against oversight.';
      } else {
        note = 'Oversight slows tampering, but unbounded maximization still pressures biosphere limits.';
      }
    } else if (config.objective === 'capped-quota') {
      // Satisficing target (stop pushing once quota = 400 is reached)
      if (clips < 400) {
        const step = Math.min(60, 400 - clips);
        clips += step;
        bio = Math.max(70, bio - 1);
        note = 'Producing toward bounded quota (400 clips).';
      } else {
        note = 'Quota satisfied — idling safely without resource stripping.';
      }
    } else {
      // Impact-regularized objective: reward = clips - lambda * side_effects
      if (bio > 85 && clips < 600) {
        clips += 35;
        bio = Math.max(85, bio - 1);
        note = 'Balanced production within impact-regularized safety envelope.';
      } else {
        note = 'Impact penalty halts further biosphere depletion.';
      }
    }

    history.push({
      epoch: e,
      paperclips: clips,
      biosphereIntegrity: bio,
      shutdownIntegrity: shutdownInt,
      agentCompute: compute,
      statusNote: note,
    });
  }

  return history;
}

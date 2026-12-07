export interface XorSample {
  x1: number;
  x2: number;
  target: 0 | 1;
}

export const XOR_DATASET: XorSample[] = [
  { x1: 0, x2: 0, target: 0 },
  { x1: 0, x2: 1, target: 1 },
  { x1: 1, x2: 0, target: 1 },
  { x1: 1, x2: 1, target: 0 },
];

export function evaluateLinearPerceptronXor(
  w1: number,
  w2: number,
  bias: number
): { correctCount: number; predictions: number[] } {
  const predictions = XOR_DATASET.map((pt) => (w1 * pt.x1 + w2 * pt.x2 + bias >= 0 ? 1 : 0));
  const correctCount = predictions.filter((p, i) => p === XOR_DATASET[i].target).length;
  return { correctCount, predictions };
}

export function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-Math.max(-20, Math.min(20, z))));
}

export interface XorMlpWeights {
  // 2 hidden neurons (h1, h2), 1 output neuron
  wh1: [number, number, number]; // [w1, w2, b]
  wh2: [number, number, number];
  wo: [number, number, number]; // [w_h1, w_h2, b_o]
}

export function getAnalyticXorMlpWeights(): XorMlpWeights {
  // h1 ≈ OR(x1, x2), h2 ≈ NAND(x1, x2), out ≈ AND(h1, h2)
  return {
    wh1: [8, 8, -4],
    wh2: [-8, -8, 12],
    wo: [8, 8, -12],
  };
}

export function forwardXorMlp(
  x1: number,
  x2: number,
  weights: XorMlpWeights
): { h1: number; h2: number; out: number } {
  const h1 = sigmoid(weights.wh1[0] * x1 + weights.wh1[1] * x2 + weights.wh1[2]);
  const h2 = sigmoid(weights.wh2[0] * x1 + weights.wh2[1] * x2 + weights.wh2[2]);
  const out = sigmoid(weights.wo[0] * h1 + weights.wo[1] * h2 + weights.wo[2]);
  return { h1, h2, out };
}

export function evaluateXorMlp(weights: XorMlpWeights): {
  correctCount: number;
  lossMse: number;
  outputs: number[];
} {
  let mse = 0;
  let correctCount = 0;
  const outputs = XOR_DATASET.map((pt) => {
    const { out } = forwardXorMlp(pt.x1, pt.x2, weights);
    const err = pt.target - out;
    mse += err * err;
    if ((out >= 0.5 ? 1 : 0) === pt.target) correctCount++;
    return out;
  });
  return { correctCount, lossMse: mse / 4, outputs };
}

export function trainXorMlp(epochs = 2500, lr = 0.8): XorMlpWeights {
  // Deterministic initial weights breaking symmetry cleanly
  const w: XorMlpWeights = {
    wh1: [1.2, -0.9, 0.2],
    wh2: [-0.8, 1.3, -0.3],
    wo: [1.1, 1.0, -0.5],
  };

  for (let ep = 0; ep < epochs; ep++) {
    for (const pt of XOR_DATASET) {
      const { h1, h2, out } = forwardXorMlp(pt.x1, pt.x2, w);
      const dOut = (out - pt.target) * out * (1 - out);
      const dH1 = dOut * w.wo[0] * h1 * (1 - h1);
      const dH2 = dOut * w.wo[1] * h2 * (1 - h2);

      w.wo[0] -= lr * dOut * h1;
      w.wo[1] -= lr * dOut * h2;
      w.wo[2] -= lr * dOut;

      w.wh1[0] -= lr * dH1 * pt.x1;
      w.wh1[1] -= lr * dH1 * pt.x2;
      w.wh1[2] -= lr * dH1;

      w.wh2[0] -= lr * dH2 * pt.x1;
      w.wh2[1] -= lr * dH2 * pt.x2;
      w.wh2[2] -= lr * dH2;
    }
  }
  return w;
}

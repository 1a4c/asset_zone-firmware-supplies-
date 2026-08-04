import {
  ChebyshevFilterState,
  QueueItem,
  ReversePriorityQueueState,
  SensorNode,
  RectWindow,
  BlackScholesParams,
  BlackScholesResult,
  MemoryPoolStats,
  MemoryStrategyType
} from '../types';

/**
 * Chebyshev Polynomial T_n(x)
 */
export function chebyshevPoly(n: number, x: number): number {
  if (Math.abs(x) <= 1) {
    return Math.cos(n * Math.acos(x));
  } else {
    return Math.cosh(n * Math.acosh(x));
  }
}

/**
 * Calculate Chebyshev Type I Magnitude Response
 */
export function calcChebyshevResponse(
  freqKhz: number,
  cutoffKhz: number,
  order: number,
  rippleDb: number
): number {
  const epsilon = Math.sqrt(Math.pow(10, rippleDb / 10) - 1);
  const wRatio = freqKhz / Math.max(1, cutoffKhz);
  const tn = chebyshevPoly(order, wRatio);
  const magnitude = 1 / Math.sqrt(1 + epsilon * epsilon * tn * tn);
  return magnitude;
}

/**
 * Reset Chebyshev Filter Coefficients & Impulse
 */
export function resetChebyshevFilter(currentState: ChebyshevFilterState): ChebyshevFilterState {
  // Generate pseudo coefficients for order N
  const order = currentState.order;
  const b: number[] = [];
  const a: number[] = [1.0];

  for (let i = 0; i <= order; i++) {
    b.push(Number((Math.sin((i * Math.PI) / order) * 0.15).toFixed(4)));
    if (i > 0) {
      a.push(Number((Math.cos((i * Math.PI) / order) * 0.08).toFixed(4)));
    }
  }

  return {
    ...currentState,
    isResetting: true,
    lastResetTimestamp: Date.now(),
    resetCount: currentState.resetCount + 1,
    coefficients: { a, b }
  };
}

/**
 * Enqueue item into 3-Slot Reverse Priority Queue
 */
export function enqueueToReverseQueue(
  prevState: ReversePriorityQueueState,
  payloadType: QueueItem['payloadType'],
  priorityScore: number
): { newState: ReversePriorityQueueState; newItem: QueueItem } {
  // Determine slot index based on score ranges:
  // Slot 0: High Priority (0-33)
  // Slot 1: Mid Priority (34-66)
  // Slot 2: Low Priority (67-100)
  let slotIndex: 0 | 1 | 2 = 2;
  if (priorityScore < 35) slotIndex = 0;
  else if (priorityScore < 70) slotIndex = 1;

  // Inverted priority score calculation (Reverse PQ logic)
  const reversedPriorityValue = Number((100 - priorityScore + (Math.random() * 2 - 1)).toFixed(2));

  const newItem: QueueItem = {
    id: `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    slotIndex,
    payloadType,
    priorityScore,
    reversedPriorityValue,
    timestamp: Date.now(),
    latencyUs: Number((0.4 + Math.random() * 0.8).toFixed(2))
  };

  const newSlots = [...prevState.slots] as [QueueItem[], QueueItem[], QueueItem[]];
  newSlots[slotIndex] = [...newSlots[slotIndex], newItem];

  // Sort slot items by reversedPriorityValue (ascending, min first)
  newSlots[slotIndex].sort((x, y) => x.reversedPriorityValue - y.reversedPriorityValue);

  return {
    newItem,
    newState: {
      ...prevState,
      slots: newSlots,
      totalEnqueued: prevState.totalEnqueued + 1,
      spinlockContentionPct: Number((1.2 + Math.random() * 3.5).toFixed(1))
    }
  };
}

/**
 * Pop item from 3-Slot Reverse Priority Queue
 */
export function dequeueFromReverseQueue(prevState: ReversePriorityQueueState): {
  newState: ReversePriorityQueueState;
  dequeuedItem: QueueItem | null;
} {
  const newSlots = [...prevState.slots] as [QueueItem[], QueueItem[], QueueItem[]];

  // Pop from Slot 0 first, then Slot 1, then Slot 2
  for (let s = 0; s < 3; s++) {
    if (newSlots[s].length > 0) {
      const dequeuedItem = newSlots[s].shift()!;
      return {
        dequeuedItem,
        newState: {
          ...prevState,
          slots: newSlots,
          totalDequeued: prevState.totalDequeued + 1
        }
      };
    }
  }

  return { newState: prevState, dequeuedItem: null };
}

/**
 * Check if sensor coordinate falls inside rectangular window
 */
export function isSensorInRect(sensor: { x: number; y: number }, rect: RectWindow): boolean {
  return (
    sensor.x >= rect.x &&
    sensor.x <= rect.x + rect.width &&
    sensor.y >= rect.y &&
    sensor.y <= rect.y + rect.height
  );
}

/**
 * Evaluate AR Sensing Field & Rectangular Window Leakage
 */
export function evaluateArSensing(
  sensors: SensorNode[],
  rectWindow: RectWindow,
  sensingRadius: number
): {
  updatedSensors: SensorNode[];
  detectedCurrentLeakageMa: number;
  detectedSignalLeakageDbm: number;
  hasLeakageAlert: boolean;
} {
  let totalCurrentLeakMa = 0;
  let maxSignalDbm = -120;
  let alertCount = 0;

  const updatedSensors = sensors.map((s) => {
    // Distance from origin (0,0) or center (50,50)
    const distToCenter = Math.hypot(s.x - 50, s.y - 50);
    const isWithinSensingRange = distToCenter <= sensingRadius;
    const inWindow = isSensorInRect(s, rectWindow) && isWithinSensingRange;

    let currentLeak = s.currentLeakageMa;
    let signalLeak = s.signalLeakageDbm;

    if (inWindow) {
      // Slightly fluctuate simulated leakage
      currentLeak = Number(Math.max(0.01, s.currentLeakageMa + (Math.random() - 0.48) * 0.1).toFixed(2));
      signalLeak = Number(Math.min(-10, s.signalLeakageDbm + (Math.random() - 0.48) * 1.5).toFixed(1));

      totalCurrentLeakMa += currentLeak;
      if (signalLeak > maxSignalDbm) maxSignalDbm = signalLeak;
    }

    let status: SensorNode['status'] = 'NORMAL';
    if (inWindow && (currentLeak > 1.2 || signalLeak > -45)) {
      status = 'CRITICAL_LEAK';
      alertCount++;
    } else if (inWindow && (currentLeak > 0.6 || signalLeak > -60)) {
      status = 'WARNING';
    }

    return {
      ...s,
      currentLeakageMa: currentLeak,
      signalLeakageDbm: signalLeak,
      inWindow,
      status
    };
  });

  return {
    updatedSensors,
    detectedCurrentLeakageMa: Number(totalCurrentLeakMa.toFixed(2)),
    detectedSignalLeakageDbm: Number(maxSignalDbm.toFixed(1)),
    hasLeakageAlert: alertCount > 0 || totalCurrentLeakMa > 1.5
  };
}

/**
 * Standard Normal Probability Density Function phi(x)
 */
export function normPdf(x: number): number {
  return (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-0.5 * x * x);
}

/**
 * Standard Normal Cumulative Distribution Function Phi(x) approximation
 */
export function normCdf(x: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const d = 0.3989423 * Math.exp((-x * x) / 2);
  let prob =
    d *
    t *
    (0.3193815 +
      t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  if (x > 0) prob = 1 - prob;
  return prob;
}

/**
 * Calculate Black-Scholes Formula & Gamma Peak Data Risk Estimation
 */
export function calculateBlackScholesRisk(params: BlackScholesParams): BlackScholesResult {
  const { spotSignalS, strikeThresholdK, timeHorizonT, volatilitySigma, riskFreeRateR } = params;

  const S = Math.max(0.001, spotSignalS);
  const K = Math.max(0.001, strikeThresholdK);
  const T = Math.max(0.001, timeHorizonT);
  const sig = Math.max(0.001, volatilitySigma);
  const r = riskFreeRateR;

  const sqrtT = Math.sqrt(T);
  const d1 = (Math.log(S / K) + (r + 0.5 * sig * sig) * T) / (sig * sqrtT);
  const d2 = d1 - sig * sqrtT;

  const pdfD1 = normPdf(d1);
  const cdfD1 = normCdf(d1);

  // Gamma peak = N'(d1) / (S * sigma * sqrt(T))
  const gammaPeak = pdfD1 / (S * sig * sqrtT);
  const delta = cdfD1;
  const vega = S * pdfD1 * sqrtT;
  const theta = -((S * pdfD1 * sig) / (2 * sqrtT)) - r * K * Math.exp(-r * T) * normCdf(d2);

  // Minimum Risk Estimation R_min calculation
  const riskBase = gammaPeak * sig * sig * Math.exp(-r * T);
  const proximityFactor = 1 + Math.abs(S - K) / S;
  const minRiskEstimation = Number((riskBase * proximityFactor).toFixed(6));

  const confidencePct = Number((92 + Math.min(7.9, Math.abs(d1) * 2.5)).toFixed(1));

  // Generate curve data across range of S (Signal Strength)
  const curveData: { signalS: number; riskValue: number; gammaVal: number }[] = [];
  const minS = Math.max(1, K * 0.5);
  const maxS = K * 1.8;
  const step = (maxS - minS) / 30;

  for (let sVal = minS; sVal <= maxS; sVal += step) {
    const d1Temp = (Math.log(sVal / K) + (r + 0.5 * sig * sig) * T) / (sig * sqrtT);
    const pdfD1Temp = normPdf(d1Temp);
    const gammaTemp = pdfD1Temp / (sVal * sig * sqrtT);
    const rVal = gammaTemp * sig * sig * Math.exp(-r * T) * (1 + Math.abs(sVal - K) / sVal);

    curveData.push({
      signalS: Number(sVal.toFixed(2)),
      riskValue: Number(rVal.toFixed(6)),
      gammaVal: Number(gammaTemp.toFixed(5))
    });
  }

  return {
    gammaPeak: Number(gammaPeak.toFixed(6)),
    delta: Number(delta.toFixed(4)),
    theta: Number(theta.toFixed(4)),
    vega: Number(vega.toFixed(4)),
    d1: Number(d1.toFixed(4)),
    d2: Number(d2.toFixed(4)),
    minRiskEstimation,
    confidencePct,
    curveData
  };
}

/**
 * Generate Memory Allocation Stats per Strategy
 */
export function computeMemoryPoolStats(
  strategy: MemoryStrategyType,
  totalBytes: number = 1024 * 1024 * 64 // 64 MB pool
): MemoryPoolStats {
  let fragRatioPct = 3.5;
  let avgLatencyUs = 1.1;
  let cacheHitRatioPct = 98.2;

  switch (strategy) {
    case 'Slab':
      fragRatioPct = Number((1.8 + Math.random() * 1.2).toFixed(1));
      avgLatencyUs = Number((0.4 + Math.random() * 0.3).toFixed(2));
      cacheHitRatioPct = Number((97.5 + Math.random() * 2.0).toFixed(1));
      break;
    case 'Buddy':
      fragRatioPct = Number((5.2 + Math.random() * 2.5).toFixed(1));
      avgLatencyUs = Number((1.2 + Math.random() * 0.6).toFixed(2));
      cacheHitRatioPct = Number((92.0 + Math.random() * 3.0).toFixed(1));
      break;
    case 'Arena':
      fragRatioPct = Number((0.5 + Math.random() * 0.8).toFixed(1));
      avgLatencyUs = Number((0.25 + Math.random() * 0.15).toFixed(2));
      cacheHitRatioPct = Number((99.1 + Math.random() * 0.8).toFixed(1));
      break;
    case 'Standard':
    default:
      fragRatioPct = Number((14.5 + Math.random() * 6.0).toFixed(1));
      avgLatencyUs = Number((4.5 + Math.random() * 2.8).toFixed(2));
      cacheHitRatioPct = Number((84.0 + Math.random() * 5.0).toFixed(1));
      break;
  }

  const usedBytes = Math.floor(totalBytes * (0.42 + Math.random() * 0.25));
  const freeBytes = totalBytes - usedBytes;

  // Generate 24 pool blocks for visualization map
  const poolBlocks: MemoryPoolStats['poolBlocks'] = [];
  const blockCount = 28;
  const blockSize = Math.floor(totalBytes / blockCount);

  for (let i = 0; i < blockCount; i++) {
    // Frag ratio alters random distribution
    const isAllocated = Math.random() * 100 < (usedBytes / totalBytes) * 100 + (Math.random() * 10 - 5);
    poolBlocks.push({
      id: `block-${i}`,
      size: blockSize,
      allocated: isAllocated
    });
  }

  return {
    strategy,
    totalAllocatedBytes: totalBytes,
    usedBytes,
    freeBytes,
    fragmentationRatioPct: fragRatioPct,
    avgAllocationLatencyUs: avgLatencyUs,
    cacheHitRatioPct,
    poolBlocks
  };
}

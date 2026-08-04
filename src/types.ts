export type MemoryStrategyType = 'Slab' | 'Buddy' | 'Arena' | 'Standard';

export interface MosfetClockParams {
  frequencyKhz: number; // e.g. 500 kHz
  dutyCyclePct: number; // e.g. 50%
  gateVoltageV: number; // e.g. 12V
  jitterPs: number; // clock jitter in ps
  isClockActive: boolean;
}

export interface ChebyshevFilterState {
  order: number; // e.g. 4, 6, 8
  passbandRippleDb: number; // e.g. 0.5 dB
  cutoffFreqKhz: number; // e.g. 100 kHz
  isResetting: boolean;
  lastResetTimestamp: number;
  resetCount: number;
  coefficients: { a: number[]; b: number[] };
}

export interface QueueItem {
  id: string;
  slotIndex: 0 | 1 | 2; // Slot 0 = Urgent/High, Slot 1 = Medium, Slot 2 = Normal
  payloadType: 'SENSOR_RAW' | 'LEAKAGE_METRIC' | 'GAMMA_PEAK' | 'FPU_MATH';
  priorityScore: number; // Raw priority value
  reversedPriorityValue: number; // Inverted/reversed priority score for min-first handling
  timestamp: number;
  latencyUs: number;
}

export interface ReversePriorityQueueState {
  slots: [QueueItem[], QueueItem[], QueueItem[]];
  popMode: 'REVERSED_MIN_LATENCY' | 'STANDARD';
  totalEnqueued: number;
  totalDequeued: number;
  spinlockContentionPct: number;
}

export interface RectWindow {
  x: number; // percentage or spatial coordinate
  y: number;
  width: number;
  height: number;
}

export interface SensorNode {
  id: string;
  x: number;
  y: number;
  currentLeakageMa: number; // e.g. 0.1 ~ 5.0 mA
  signalLeakageDbm: number; // e.g. -90 ~ -30 dBm
  status: 'NORMAL' | 'WARNING' | 'CRITICAL_LEAK';
  inWindow: boolean;
}

export interface ArSensingState {
  regionActive: boolean;
  sensingRadiusMeters: number; // expanded region radius
  maxRadiusMeters: number;
  rectWindow: RectWindow;
  sensors: SensorNode[];
  detectedCurrentLeakageMa: number;
  detectedSignalLeakageDbm: number;
  hasLeakageAlert: boolean;
}

export interface CpuCoreState {
  coreId: number;
  socketId: 0 | 1;
  loadPct: number;
  fpuFlopsGiga: number;
  tempC: number;
  activeTask?: string;
}

export interface CpuSocketDispatchState {
  socket0: {
    cores: CpuCoreState[];
    totalLoadPct: number;
    assignedTasksCount: number;
  };
  socket1: {
    cores: CpuCoreState[];
    totalLoadPct: number;
    assignedTasksCount: number;
  };
  affinityPolicy: 'ROUND_ROBIN' | 'NUMA_LOWEST_LOAD' | 'THERMAL_BALANCED';
}

export interface BlackScholesParams {
  spotSignalS: number; // Equivalent to Asset Price S (Signal amplitude)
  strikeThresholdK: number; // Equivalent to Strike Price K (Leakage threshold)
  timeHorizonT: number; // Time in years / fractional time
  volatilitySigma: number; // Volatility of signal noise
  riskFreeRateR: number; // Baseline dissipation rate
}

export interface BlackScholesResult {
  gammaPeak: number; // Gamma = d2V / dS2
  delta: number;
  theta: number;
  vega: number;
  d1: number;
  d2: number;
  minRiskEstimation: number; // R_min computed risk score
  confidencePct: number;
  curveData: { signalS: number; riskValue: number; gammaVal: number }[];
}

export interface MemoryPoolStats {
  strategy: MemoryStrategyType;
  totalAllocatedBytes: number;
  usedBytes: number;
  freeBytes: number;
  fragmentationRatioPct: number;
  avgAllocationLatencyUs: number;
  cacheHitRatioPct: number;
  poolBlocks: { size: number; allocated: boolean; id: string }[];
}

export interface SystemEventLog {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'SUCCESS';
  category: 'MOSFET' | 'KERNEL' | 'CHEBYSHEV' | 'QUEUE' | 'AR_SENSING' | 'CPU' | 'BLACK_SCHOLES' | 'MEMORY';
  message: string;
}

export type ActiveTab = 'overview' | 'chebyshev' | 'queue' | 'ar_sensing' | 'cpu_socket' | 'black_scholes' | 'memory';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ActiveTab,
  MosfetClockParams,
  ChebyshevFilterState,
  ReversePriorityQueueState,
  ArSensingState,
  CpuSocketDispatchState,
  BlackScholesParams,
  BlackScholesResult,
  MemoryPoolStats,
  MemoryStrategyType,
  SystemEventLog,
  SensorNode
} from './types';
import {
  resetChebyshevFilter,
  enqueueToReverseQueue,
  dequeueFromReverseQueue,
  evaluateArSensing,
  calculateBlackScholesRisk,
  computeMemoryPoolStats
} from './utils/mathEngine';
import { Header } from './components/Header';
import { MosfetClockControl } from './components/MosfetClockControl';
import { PipelineVisualizer } from './components/PipelineVisualizer';
import { ChebyshevPanel } from './components/ChebyshevPanel';
import { ReverseQueuePanel } from './components/ReverseQueuePanel';
import { ArSensingPanel } from './components/ArSensingPanel';
import { CpuSocketPanel } from './components/CpuSocketPanel';
import { BlackScholesPanel } from './components/BlackScholesPanel';
import { MemoryOptimizerPanel } from './components/MemoryOptimizerPanel';
import { AiDiagnosticsModal } from './components/AiDiagnosticsModal';
import { EventConsole } from './components/EventConsole';

// Pre-seeded sensor nodes in spatial layout
const INITIAL_SENSORS: SensorNode[] = [
  { id: 'SN-01', x: 25, y: 30, currentLeakageMa: 0.12, signalLeakageDbm: -82.0, status: 'NORMAL', inWindow: false },
  { id: 'SN-02', x: 42, y: 38, currentLeakageMa: 0.85, signalLeakageDbm: -58.0, status: 'NORMAL', inWindow: false },
  { id: 'SN-03', x: 55, y: 48, currentLeakageMa: 1.45, signalLeakageDbm: -42.5, status: 'CRITICAL_LEAK', inWindow: true },
  { id: 'SN-04', x: 60, y: 32, currentLeakageMa: 0.42, signalLeakageDbm: -72.0, status: 'NORMAL', inWindow: false },
  { id: 'SN-05', x: 38, y: 62, currentLeakageMa: 0.92, signalLeakageDbm: -51.0, status: 'WARNING', inWindow: true },
  { id: 'SN-06', x: 72, y: 70, currentLeakageMa: 0.18, signalLeakageDbm: -88.0, status: 'NORMAL', inWindow: false },
  { id: 'SN-07', x: 48, y: 42, currentLeakageMa: 1.10, signalLeakageDbm: -46.0, status: 'WARNING', inWindow: true },
  { id: 'SN-08', x: 80, y: 25, currentLeakageMa: 0.05, signalLeakageDbm: -95.0, status: 'NORMAL', inWindow: false }
];

export default function App() {
  // Global States
  const [smartRegionActive, setSmartRegionActive] = useState<boolean>(true);
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [simSpeed, setSimSpeed] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [activePipelineStage, setActivePipelineStage] = useState<number>(0);
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);
  const [showConsole, setShowConsole] = useState<boolean>(false);

  // MOSFET Power Clock
  const [mosfetParams, setMosfetParams] = useState<MosfetClockParams>({
    frequencyKhz: 500,
    dutyCyclePct: 50,
    gateVoltageV: 12.0,
    jitterPs: 14,
    isClockActive: true
  });

  // Chebyshev Filter State
  const [chebyshevState, setChebyshevState] = useState<ChebyshevFilterState>({
    order: 6,
    passbandRippleDb: 0.5,
    cutoffFreqKhz: 100,
    isResetting: false,
    lastResetTimestamp: Date.now(),
    resetCount: 1,
    coefficients: { a: [1.0, 0.08, 0.04], b: [0.12, 0.15, 0.12] }
  });

  // 3-Slot Reverse Priority Queue State
  const [queueState, setQueueState] = useState<ReversePriorityQueueState>({
    slots: [[], [], []],
    popMode: 'REVERSED_MIN_LATENCY',
    totalEnqueued: 12,
    totalDequeued: 8,
    spinlockContentionPct: 2.4
  });

  // AR Sensing & Rect Inspection Window State
  const [arState, setArState] = useState<ArSensingState>({
    regionActive: true,
    sensingRadiusMeters: 120,
    maxRadiusMeters: 200,
    rectWindow: { x: 30, y: 30, width: 35, height: 35 },
    sensors: INITIAL_SENSORS,
    detectedCurrentLeakageMa: 2.37,
    detectedSignalLeakageDbm: -42.5,
    hasLeakageAlert: true
  });

  // CPU Socket Dispatch State
  const [cpuState, setCpuState] = useState<CpuSocketDispatchState>({
    socket0: {
      totalLoadPct: 42,
      assignedTasksCount: 14,
      cores: Array.from({ length: 8 }).map((_, i) => ({
        coreId: i,
        socketId: 0,
        loadPct: 35 + (i * 7) % 40,
        fpuFlopsGiga: Number((12.4 + (i * 1.2)).toFixed(1)),
        tempC: 48 + (i * 2) % 10
      }))
    },
    socket1: {
      totalLoadPct: 58,
      assignedTasksCount: 22,
      cores: Array.from({ length: 8 }).map((_, i) => ({
        coreId: i + 8,
        socketId: 1,
        loadPct: 45 + (i * 8) % 45,
        fpuFlopsGiga: Number((14.1 + (i * 1.1)).toFixed(1)),
        tempC: 52 + (i * 2) % 12
      }))
    },
    affinityPolicy: 'NUMA_LOWEST_LOAD'
  });

  // Black-Scholes & Gamma Risk Parameters
  const [bsParams, setBsParams] = useState<BlackScholesParams>({
    spotSignalS: 85.0,
    strikeThresholdK: 75.0,
    timeHorizonT: 0.25,
    volatilitySigma: 0.25,
    riskFreeRateR: 0.03
  });

  const [bsResult, setBsResult] = useState<BlackScholesResult>(() =>
    calculateBlackScholesRisk({
      spotSignalS: 85.0,
      strikeThresholdK: 75.0,
      timeHorizonT: 0.25,
      volatilitySigma: 0.25,
      riskFreeRateR: 0.03
    })
  );

  // Memory Allocation Strategy
  const [memoryStrategy, setMemoryStrategy] = useState<MemoryStrategyType>('Slab');
  const [memoryStats, setMemoryStats] = useState<MemoryPoolStats>(() =>
    computeMemoryPoolStats('Slab')
  );

  // Console Event Logs
  const [eventLogs, setEventLogs] = useState<SystemEventLog[]>([
    {
      id: 'log-1',
      timestamp: new Date().toLocaleTimeString(),
      level: 'INFO',
      category: 'MOSFET',
      message: 'MOSFET 功率時脈系統啟動於 500 kHz 閘極電壓 12V'
    },
    {
      id: 'log-2',
      timestamp: new Date().toLocaleTimeString(),
      level: 'SUCCESS',
      category: 'CHEBYSHEV',
      message: 'Chebyshev 6階濾波項成功完成歸零與係數重置'
    }
  ]);

  const addLog = useCallback((level: SystemEventLog['level'], category: SystemEventLog['category'], message: string) => {
    const newLog: SystemEventLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toLocaleTimeString(),
      level,
      category,
      message
    };
    setEventLogs((prev) => [newLog, ...prev.slice(0, 99)]);
  }, []);

  // Recalculate Black-Scholes when params change
  useEffect(() => {
    const res = calculateBlackScholesRisk(bsParams);
    setBsResult(res);
  }, [bsParams]);

  // Recalculate Memory Pool Stats when strategy changes
  useEffect(() => {
    const stats = computeMemoryPoolStats(memoryStrategy);
    setMemoryStats(stats);
    addLog('INFO', 'MEMORY', `記憶體分配策略切換為 [${memoryStrategy}] - 碎片化率: ${stats.fragmentationRatioPct}%`);
  }, [memoryStrategy, addLog]);

  // Execution Step Routine
  const executePipelineStep = useCallback(() => {
    if (!smartRegionActive) return;

    // Advance Stage Index (0-7)
    setActivePipelineStage((prev) => (prev + 1) % 8);

    // 1. MOSFET Clock Event fires Linux Parallel Kernel
    const isClockPulse = Math.random() > 0.3;
    if (isClockPulse) {
      // 2. Chebyshev Filter Reset
      const updatedChebyshev = resetChebyshevFilter(chebyshevState);
      setChebyshevState(updatedChebyshev);

      // 3. Enqueue data into 3-Slot Reverse PQ
      const score = Math.floor(Math.random() * 100);
      const { newState: newQState, newItem } = enqueueToReverseQueue(queueState, 'LEAKAGE_METRIC', score);

      // Also attempt Dequeue min item
      const { newState: deqQState, dequeuedItem } = dequeueFromReverseQueue(newQState);
      setQueueState(deqQState);

      // 4. AR Sensing & Rect Leakage Check
      const arResult = evaluateArSensing(arState.sensors, arState.rectWindow, arState.sensingRadiusMeters);
      setArState((prev) => ({
        ...prev,
        sensors: arResult.updatedSensors,
        detectedCurrentLeakageMa: arResult.detectedCurrentLeakageMa,
        detectedSignalLeakageDbm: arResult.detectedSignalLeakageDbm,
        hasLeakageAlert: arResult.hasLeakageAlert
      }));

      // 5. CPU Socket Floating Point Workload Dispatch
      setCpuState((prev) => {
        const s0Load = Math.min(95, Math.max(15, prev.socket0.totalLoadPct + Math.floor((Math.random() - 0.48) * 8)));
        const s1Load = Math.min(95, Math.max(15, prev.socket1.totalLoadPct + Math.floor((Math.random() - 0.48) * 8)));

        return {
          ...prev,
          socket0: {
            ...prev.socket0,
            totalLoadPct: s0Load,
            assignedTasksCount: prev.socket0.assignedTasksCount + 1,
            cores: prev.socket0.cores.map((c) => ({
              ...c,
              loadPct: Math.min(98, Math.max(10, c.loadPct + Math.floor((Math.random() - 0.48) * 12))),
              tempC: Math.min(85, Math.max(40, c.tempC + (Math.random() - 0.48) * 1.5))
            }))
          },
          socket1: {
            ...prev.socket1,
            totalLoadPct: s1Load,
            assignedTasksCount: prev.socket1.assignedTasksCount + 1,
            cores: prev.socket1.cores.map((c) => ({
              ...c,
              loadPct: Math.min(98, Math.max(10, c.loadPct + Math.floor((Math.random() - 0.48) * 12))),
              tempC: Math.min(85, Math.max(40, c.tempC + (Math.random() - 0.48) * 1.5))
            }))
          }
        };
      });

      // 6. Black-Scholes Risk Update
      setBsParams((prev) => {
        const newS = Math.min(180, Math.max(20, Number((prev.spotSignalS + (Math.random() - 0.48) * 2).toFixed(1))));
        return { ...prev, spotSignalS: newS };
      });

      // Log occasional pipeline events
      if (Math.random() > 0.7) {
        if (arResult.hasLeakageAlert) {
          addLog('WARN', 'AR_SENSING', `矩形視窗內偵測到電流漏電: ${arResult.detectedCurrentLeakageMa} mA, 觸發黑天鵝與極限排程`);
        } else {
          addLog('INFO', 'KERNEL', `時脈脈衝觸發: Chebyshev 係數已重置，三槽反向佇列彈出微秒任務 [ID: ${dequeuedItem?.id || 'N/A'}]`);
        }
      }
    }
  }, [smartRegionActive, chebyshevState, queueState, arState, addLog]);

  // Main Simulation Interval
  useEffect(() => {
    if (!isRunning || !smartRegionActive) return;

    const intervalMs = Math.max(100, Math.floor(1000 / (simSpeed * 2)));
    const timer = setInterval(() => {
      executePipelineStep();
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isRunning, smartRegionActive, simSpeed, executePipelineStep]);

  // Manual trigger for MOSFET pulse event
  const handleTriggerMosfetEvent = () => {
    executePipelineStep();
    addLog('SUCCESS', 'MOSFET', `手動發送 MOSFET 功率時脈中斷脈衝 (${mosfetParams.frequencyKhz} kHz)`);
  };

  // Metrics for AI Diagnostics Payload
  const systemMetricsForAi = {
    mosfetFreq: mosfetParams.frequencyKhz,
    mosfetVoltage: mosfetParams.gateVoltageV,
    chebyshevOrder: chebyshevState.order,
    pqSlotsState: {
      slot0Count: queueState.slots[0].length,
      slot1Count: queueState.slots[1].length,
      slot2Count: queueState.slots[2].length
    },
    arSensingArea: Math.round(Math.PI * Math.pow(arState.sensingRadiusMeters, 2)),
    currentLeakage: arState.detectedCurrentLeakageMa,
    signalLeakage: arState.detectedSignalLeakageDbm,
    socket0Load: cpuState.socket0.totalLoadPct,
    socket1Load: cpuState.socket1.totalLoadPct,
    gammaPeak: bsResult.gammaPeak,
    minRiskEstimation: bsResult.minRiskEstimation,
    memoryStrategy: memoryStats.strategy,
    fragRatio: memoryStats.fragmentationRatioPct,
    latencyUs: memoryStats.avgAllocationLatencyUs
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Navigation Header */}
      <Header
        smartRegionActive={smartRegionActive}
        onToggleSmartRegion={() => {
          setSmartRegionActive((prev) => !prev);
          addLog('INFO', 'KERNEL', `智慧資產區域狀態切換: ${!smartRegionActive ? '已啟動' : '已停用'}`);
        }}
        isRunning={isRunning}
        onToggleRun={() => setIsRunning((prev) => !prev)}
        onStep={handleTriggerMosfetEvent}
        onReset={() => {
          setChebyshevState((prev) => ({ ...prev, resetCount: 0 }));
          setQueueState((prev) => ({ ...prev, totalEnqueued: 0, totalDequeued: 0, slots: [[], [], []] }));
          addLog('WARN', 'KERNEL', '系統與核心事件全數重置歸零');
        }}
        simSpeed={simSpeed}
        onChangeSpeed={setSimSpeed}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAiDiagnostics={() => setIsAiModalOpen(true)}
        onToggleConsole={() => setShowConsole((prev) => !prev)}
        showConsole={showConsole}
        hasAlert={arState.hasLeakageAlert}
        mosfetFreqKhz={mosfetParams.frequencyKhz}
      />

      {/* Main Content Dashboard Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 space-y-5">
        {/* Top Control Bar: MOSFET Power Clock Settings */}
        <MosfetClockControl
          mosfetParams={mosfetParams}
          onChangeParams={(p) => setMosfetParams((prev) => ({ ...prev, ...p }))}
          onTriggerClockEvent={handleTriggerMosfetEvent}
          smartRegionActive={smartRegionActive}
        />

        {/* Real-time Pipeline Visualizer */}
        <PipelineVisualizer
          smartRegionActive={smartRegionActive}
          activeStageIndex={activePipelineStage}
          chebyshevResetCount={chebyshevState.resetCount}
          queueTotalEnqueued={queueState.totalEnqueued}
          detectedCurrentLeakageMa={arState.detectedCurrentLeakageMa}
          socket0LoadPct={cpuState.socket0.totalLoadPct}
          socket1LoadPct={cpuState.socket1.totalLoadPct}
          minRiskEstimation={bsResult.minRiskEstimation}
          hasLeakageAlert={arState.hasLeakageAlert}
        />

        {/* Tab-based View Switcher */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChebyshevPanel
              chebyshevState={chebyshevState}
              onUpdateState={(s) => setChebyshevState((prev) => ({ ...prev, ...s }))}
              onResetFilter={() => {
                setChebyshevState((prev) => resetChebyshevFilter(prev));
                addLog('SUCCESS', 'CHEBYSHEV', '手動執行 Chebyshev 濾波項重置算式');
              }}
            />

            <ReverseQueuePanel
              queueState={queueState}
              onEnqueueManual={(type, score) => {
                const { newState, newItem } = enqueueToReverseQueue(queueState, type, score);
                setQueueState(newState);
                addLog('INFO', 'QUEUE', `手動入隊微秒級任務 [ID: ${newItem.id}], 反向權重: ${newItem.reversedPriorityValue}`);
              }}
              onDequeueManual={() => {
                const { newState, dequeuedItem } = dequeueFromReverseQueue(queueState);
                setQueueState(newState);
                if (dequeuedItem) {
                  addLog('SUCCESS', 'QUEUE', `出隊彈出 Min Reversely Ranked 任務 [ID: ${dequeuedItem.id}]`);
                }
              }}
              onClearQueue={() => {
                setQueueState((prev) => ({ ...prev, slots: [[], [], []] }));
                addLog('WARN', 'QUEUE', '三槽反向優先佇列已手動清空');
              }}
            />

            <ArSensingPanel
              arState={arState}
              onUpdateRectWindow={(rw) =>
                setArState((prev) => ({ ...prev, rectWindow: { ...prev.rectWindow, ...rw } }))
              }
              onUpdateSensingRadius={(r) =>
                setArState((prev) => ({ ...prev, sensingRadiusMeters: r }))
              }
            />

            <BlackScholesPanel
              bsParams={bsParams}
              bsResult={bsResult}
              onUpdateParams={(p) => setBsParams((prev) => ({ ...prev, ...p }))}
            />
          </div>
        )}

        {activeTab === 'chebyshev' && (
          <ChebyshevPanel
            chebyshevState={chebyshevState}
            onUpdateState={(s) => setChebyshevState((prev) => ({ ...prev, ...s }))}
            onResetFilter={() => {
              setChebyshevState((prev) => resetChebyshevFilter(prev));
              addLog('SUCCESS', 'CHEBYSHEV', '手動執行 Chebyshev 濾波項重置算式');
            }}
          />
        )}

        {activeTab === 'queue' && (
          <ReverseQueuePanel
            queueState={queueState}
            onEnqueueManual={(type, score) => {
              const { newState, newItem } = enqueueToReverseQueue(queueState, type, score);
              setQueueState(newState);
              addLog('INFO', 'QUEUE', `手動入隊任務 [ID: ${newItem.id}], 反向權重: ${newItem.reversedPriorityValue}`);
            }}
            onDequeueManual={() => {
              const { newState, dequeuedItem } = dequeueFromReverseQueue(queueState);
              setQueueState(newState);
              if (dequeuedItem) {
                addLog('SUCCESS', 'QUEUE', `彈出 Min Reversely Ranked 任務 [ID: ${dequeuedItem.id}]`);
              }
            }}
            onClearQueue={() => {
              setQueueState((prev) => ({ ...prev, slots: [[], [], []] }));
              addLog('WARN', 'QUEUE', '三槽反向佇列已清空');
            }}
          />
        )}

        {activeTab === 'ar_sensing' && (
          <ArSensingPanel
            arState={arState}
            onUpdateRectWindow={(rw) =>
              setArState((prev) => ({ ...prev, rectWindow: { ...prev.rectWindow, ...rw } }))
            }
            onUpdateSensingRadius={(r) =>
              setArState((prev) => ({ ...prev, sensingRadiusMeters: r }))
            }
          />
        )}

        {activeTab === 'cpu_socket' && (
          <CpuSocketPanel
            cpuState={cpuState}
            onChangeAffinityPolicy={(pol) => {
              setCpuState((prev) => ({ ...prev, affinityPolicy: pol }));
              addLog('INFO', 'CPU', `CPU Socket 浮點分派策略切換為: ${pol}`);
            }}
          />
        )}

        {activeTab === 'black_scholes' && (
          <BlackScholesPanel
            bsParams={bsParams}
            bsResult={bsResult}
            onUpdateParams={(p) => setBsParams((prev) => ({ ...prev, ...p }))}
          />
        )}

        {activeTab === 'memory' && (
          <MemoryOptimizerPanel
            memoryStats={memoryStats}
            onChangeStrategy={setMemoryStrategy}
          />
        )}
      </main>

      {/* Drawer Console Logs */}
      <EventConsole
        isOpen={showConsole}
        onClose={() => setShowConsole(false)}
        logs={eventLogs}
        onClearLogs={() => setEventLogs([])}
      />

      {/* AI Diagnostic Modal */}
      <AiDiagnosticsModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        systemMetrics={systemMetricsForAi}
      />
    </div>
  );
}

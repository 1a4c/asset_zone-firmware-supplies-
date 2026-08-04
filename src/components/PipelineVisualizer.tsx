import React from 'react';
import {
  Zap,
  Cpu,
  RefreshCw,
  Layers,
  Radio,
  Share2,
  TrendingUp,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface PipelineVisualizerProps {
  smartRegionActive: boolean;
  activeStageIndex: number;
  chebyshevResetCount: number;
  queueTotalEnqueued: number;
  detectedCurrentLeakageMa: number;
  socket0LoadPct: number;
  socket1LoadPct: number;
  minRiskEstimation: number;
  hasLeakageAlert: boolean;
}

export const PipelineVisualizer: React.FC<PipelineVisualizerProps> = ({
  smartRegionActive,
  activeStageIndex,
  chebyshevResetCount,
  queueTotalEnqueued,
  detectedCurrentLeakageMa,
  socket0LoadPct,
  socket1LoadPct,
  minRiskEstimation,
  hasLeakageAlert
}) => {
  const stages = [
    {
      id: 1,
      title: '1. 智慧區域',
      desc: smartRegionActive ? 'ACTIVE' : 'OFFLINE',
      icon: Radio
    },
    {
      id: 2,
      title: '2. MOSFET 時脈',
      desc: 'PWM 脈衝中斷',
      icon: Zap
    },
    {
      id: 3,
      title: '3. Linux 核心',
      desc: 'Parallel Sync',
      icon: Cpu
    },
    {
      id: 4,
      title: '4. Chebyshev 濾波',
      desc: `Reset: ${chebyshevResetCount}`,
      icon: RefreshCw
    },
    {
      id: 5,
      title: '5. 三槽反向 PQ',
      desc: `Items: ${queueTotalEnqueued}`,
      icon: Layers
    },
    {
      id: 6,
      title: '6. AR 視窗洩漏',
      desc: `${detectedCurrentLeakageMa} mA`,
      icon: AlertTriangle
    },
    {
      id: 7,
      title: '7. CPU Socket',
      desc: `S0: ${socket0LoadPct}% | S1: ${socket1LoadPct}%`,
      icon: Share2
    },
    {
      id: 8,
      title: '8. Black-Scholes',
      desc: `R_min: ${minRiskEstimation}`,
      icon: TrendingUp
    }
  ];

  return (
    <div className="bg-[#0f172a]/80 border border-[#1e293b] rounded-xl p-4 shadow-2xl shadow-blue-900/10">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#1e293b]">
        <h3 className="text-[10px] font-bold text-[#38bdf8] uppercase tracking-widest flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]"></span>
          Firmware Parallel Pipeline Dispatcher
        </h3>
        <span className="text-[10px] font-mono text-[#64748b] tracking-wider">
          STATUS: {smartRegionActive ? 'RUNNING_NOMINAL' : 'STANDBY'}
        </span>
      </div>

      {/* Grid of pipeline stages */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {stages.map((stage, idx) => {
          const Icon = stage.icon;
          const isActive = idx <= activeStageIndex && smartRegionActive;
          const isCurrent = idx === activeStageIndex && smartRegionActive;

          return (
            <div
              key={stage.id}
              className={`p-2.5 rounded-lg border transition-all flex flex-col justify-between relative overflow-hidden ${
                isCurrent
                  ? 'bg-[#0f172a] border-[#38bdf8] text-white shadow-[0_0_15px_rgba(56,189,248,0.25)] scale-[1.02] z-10'
                  : isActive
                  ? 'bg-[#1e293b]/40 border-[#334155] text-slate-200'
                  : 'bg-[#020617] border-[#1e293b] text-slate-600 opacity-60'
              }`}
            >
              {/* Top stage header */}
              <div className="flex items-center justify-between mb-2">
                <Icon
                  className={`w-3.5 h-3.5 ${
                    isCurrent
                      ? 'text-[#38bdf8] animate-bounce'
                      : isActive
                      ? 'text-cyan-400'
                      : 'text-slate-600'
                  }`}
                />
                {isActive ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <span className="text-[9px] font-mono text-[#64748b]">S{idx + 1}</span>
                )}
              </div>

              {/* Title & info */}
              <div>
                <p className="text-xs font-semibold leading-tight mb-0.5">{stage.title}</p>
                <p className="text-[10px] font-mono text-[#64748b] leading-tight truncate">
                  {stage.desc}
                </p>
              </div>

              {/* Glowing bar for active stage */}
              {isCurrent && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#38bdf8] to-emerald-400 animate-pulse"></div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

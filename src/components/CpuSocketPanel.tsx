import React from 'react';
import { Cpu, Share2, Flame, Gauge, Check } from 'lucide-react';
import { CpuSocketDispatchState } from '../types';

interface CpuSocketPanelProps {
  cpuState: CpuSocketDispatchState;
  onChangeAffinityPolicy: (policy: CpuSocketDispatchState['affinityPolicy']) => void;
}

export const CpuSocketPanel: React.FC<CpuSocketPanelProps> = ({
  cpuState,
  onChangeAffinityPolicy
}) => {
  return (
    <div className="bg-[#0f172a]/80 border border-[#1e293b] rounded-xl p-5 shadow-2xl shadow-blue-900/10 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1e293b]">
        <div>
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-[#38bdf8] flex items-center gap-2">
            <Share2 className="w-4 h-4 text-[#38bdf8]" />
            CPU Socket FPU Workload Scheduler
          </h2>
          <p className="text-xs text-[#64748b] mt-0.5">
            將三槽佇列中之浮點運算任務（如 Black-Scholes 矩陣運算與 DSP 捲積）分派至獨立 CPU Socket 核心群。
          </p>
        </div>

        {/* Affinity Policy Picker */}
        <div className="flex items-center gap-1 bg-[#020617] p-1 rounded-lg border border-[#1e293b]">
          {(['NUMA_LOWEST_LOAD', 'ROUND_ROBIN', 'THERMAL_BALANCED'] as const).map((pol) => (
            <button
              key={pol}
              onClick={() => onChangeAffinityPolicy(pol)}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-all cursor-pointer ${
                cpuState.affinityPolicy === pol
                  ? 'bg-[#0f172a] text-[#38bdf8] border border-[#38bdf8]/40 shadow-[0_0_10px_rgba(56,189,248,0.2)] font-bold'
                  : 'text-[#64748b] hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              {pol === 'NUMA_LOWEST_LOAD' ? 'NUMA 最低負載' : pol === 'ROUND_ROBIN' ? 'Round-Robin' : '熱平衡導向'}
            </button>
          ))}
        </div>
      </div>

      {/* Sockets Visual Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Socket 0 */}
        <div className="bg-[#020617] p-4 rounded-xl border border-[#1e293b] space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#1e293b]">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-[#38bdf8]" />
              <div>
                <h3 className="text-xs font-bold text-white">CPU Socket 0 (NUMA Node 0)</h3>
                <p className="text-[10px] text-[#64748b]">AVX-512 FPU Cores 0 ~ 7</p>
              </div>
            </div>
            <div className="text-right font-mono">
              <span className="text-xs font-bold text-[#38bdf8]">{cpuState.socket0.totalLoadPct}% 負載</span>
              <p className="text-[10px] text-[#64748b]">已分派 {cpuState.socket0.assignedTasksCount} 任務</p>
            </div>
          </div>

          {/* Cores Grid */}
          <div className="grid grid-cols-4 gap-2">
            {cpuState.socket0.cores.map((core) => (
              <div
                key={core.coreId}
                className="bg-[#0f172a] p-2.5 rounded-lg border border-[#1e293b] flex flex-col justify-between space-y-1"
              >
                <div className="flex justify-between items-center text-[10px] font-mono text-[#64748b]">
                  <span>Core {core.coreId}</span>
                  <span className="text-amber-400 flex items-center gap-0.5">
                    <Flame className="w-2.5 h-2.5" />
                    {core.tempC}°C
                  </span>
                </div>
                <div className="w-full bg-[#05070a] h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      core.loadPct > 80 ? 'bg-rose-500' : core.loadPct > 50 ? 'bg-amber-400' : 'bg-[#38bdf8]'
                    }`}
                    style={{ width: `${core.loadPct}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-[9px] font-mono text-[#64748b]">
                  <span>{core.loadPct}%</span>
                  <span>{core.fpuFlopsGiga} GFLOPS</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Socket 1 */}
        <div className="bg-[#020617] p-4 rounded-xl border border-[#1e293b] space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#1e293b]">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-indigo-400" />
              <div>
                <h3 className="text-xs font-bold text-white">CPU Socket 1 (NUMA Node 1)</h3>
                <p className="text-[10px] text-[#64748b]">AVX-512 FPU Cores 8 ~ 15</p>
              </div>
            </div>
            <div className="text-right font-mono">
              <span className="text-xs font-bold text-indigo-300">{cpuState.socket1.totalLoadPct}% 負載</span>
              <p className="text-[10px] text-[#64748b]">已分派 {cpuState.socket1.assignedTasksCount} 任務</p>
            </div>
          </div>

          {/* Cores Grid */}
          <div className="grid grid-cols-4 gap-2">
            {cpuState.socket1.cores.map((core) => (
              <div
                key={core.coreId}
                className="bg-[#0f172a] p-2.5 rounded-lg border border-[#1e293b] flex flex-col justify-between space-y-1"
              >
                <div className="flex justify-between items-center text-[10px] font-mono text-[#64748b]">
                  <span>Core {core.coreId}</span>
                  <span className="text-amber-400 flex items-center gap-0.5">
                    <Flame className="w-2.5 h-2.5" />
                    {core.tempC}°C
                  </span>
                </div>
                <div className="w-full bg-[#05070a] h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      core.loadPct > 80 ? 'bg-rose-500' : core.loadPct > 50 ? 'bg-amber-400' : 'bg-indigo-400'
                    }`}
                    style={{ width: `${core.loadPct}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-[9px] font-mono text-[#64748b]">
                  <span>{core.loadPct}%</span>
                  <span>{core.fpuFlopsGiga} GFLOPS</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

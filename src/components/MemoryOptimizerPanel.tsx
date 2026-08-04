import React from 'react';
import { Layers, Zap, Gauge, Sliders, CheckCircle2, AlertCircle } from 'lucide-react';
import { MemoryPoolStats, MemoryStrategyType } from '../types';

interface MemoryOptimizerPanelProps {
  memoryStats: MemoryPoolStats;
  onChangeStrategy: (strategy: MemoryStrategyType) => void;
}

export const MemoryOptimizerPanel: React.FC<MemoryOptimizerPanelProps> = ({
  memoryStats,
  onChangeStrategy
}) => {
  const strategies: { id: MemoryStrategyType; name: string; desc: string }[] = [
    {
      id: 'Slab',
      name: 'Slab Allocator (推薦)',
      desc: '快取物件導向固定大小分配，極低碎片化 (Linux 核心預設)'
    },
    {
      id: 'Buddy',
      name: 'Buddy Allocator',
      desc: '二進位二分對分分配法，適合連續大區塊記憶體頁分派'
    },
    {
      id: 'Arena',
      name: 'Arena Pool Allocator',
      desc: '區域池化記憶體分配，一次釋放整個生命週期，零碎片'
    },
    {
      id: 'Standard',
      name: 'Standard Malloc/Free',
      desc: '傳統動態鏈結堆積分配，容易引發記憶體碎片化 (High Frag)'
    }
  ];

  const totalMb = (memoryStats.totalAllocatedBytes / (1024 * 1024)).toFixed(0);
  const usedMb = (memoryStats.usedBytes / (1024 * 1024)).toFixed(1);
  const freeMb = (memoryStats.freeBytes / (1024 * 1024)).toFixed(1);
  const usedPct = ((memoryStats.usedBytes / memoryStats.totalAllocatedBytes) * 100).toFixed(1);

  return (
    <div className="bg-[#0f172a]/80 border border-[#1e293b] rounded-xl p-5 shadow-2xl shadow-blue-900/10 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1e293b]">
        <div>
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-[#38bdf8] flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#38bdf8]" />
            Firmware Memory Allocator Optimizer
          </h2>
          <p className="text-xs text-[#64748b] mt-0.5">
            比較並即時切換 Slab, Buddy, Arena Pool 與傳統 Malloc 記憶體池策略，優化嵌入式 Linux 核心記憶體碎片與配置延遲。
          </p>
        </div>

        <span className="text-xs font-mono bg-[#020617] text-emerald-400 border border-[#1e293b] px-3 py-1 rounded-full font-bold self-start sm:self-auto">
          當前策略：{memoryStats.strategy}
        </span>
      </div>

      {/* Strategy Selector Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {strategies.map((st) => {
          const isSelected = memoryStats.strategy === st.id;

          return (
            <button
              key={st.id}
              onClick={() => onChangeStrategy(st.id)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                isSelected
                  ? 'bg-[#0f172a] border-[#38bdf8] text-white shadow-[0_0_15px_rgba(56,189,248,0.2)] scale-[1.02]'
                  : 'bg-[#020617] border-[#1e293b] text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono text-[#38bdf8]">{st.name}</span>
                {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>
              <p className="text-[11px] text-[#64748b] leading-tight">{st.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#020617] p-3 rounded-xl border border-[#1e293b]">
          <p className="text-[11px] text-[#64748b]">記憶體碎片化率 (Frag Ratio)</p>
          <p
            className={`text-lg font-mono font-bold ${
              memoryStats.fragmentationRatioPct > 10 ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {memoryStats.fragmentationRatioPct}%
          </p>
        </div>

        <div className="bg-[#020617] p-3 rounded-xl border border-[#1e293b]">
          <p className="text-[11px] text-[#64748b]">平均分配延遲 (Latency)</p>
          <p className="text-lg font-mono font-bold text-[#38bdf8]">
            {memoryStats.avgAllocationLatencyUs} μs
          </p>
        </div>

        <div className="bg-[#020617] p-3 rounded-xl border border-[#1e293b]">
          <p className="text-[11px] text-[#64748b]">L1/L2 快取命中率 (Cache Hit)</p>
          <p className="text-lg font-mono font-bold text-indigo-300">
            {memoryStats.cacheHitRatioPct}%
          </p>
        </div>

        <div className="bg-[#020617] p-3 rounded-xl border border-[#1e293b]">
          <p className="text-[11px] text-[#64748b]">記憶體池使用率 (Used/Total)</p>
          <p className="text-lg font-mono font-bold text-amber-300">
            {usedMb} / {totalMb} MB ({usedPct}%)
          </p>
        </div>
      </div>

      {/* Live Memory Pool Map Grid */}
      <div className="bg-[#020617] p-4 rounded-xl border border-[#1e293b] space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[10px] font-bold text-[#38bdf8] uppercase tracking-widest flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#38bdf8]" />
            Physical Memory Pool Block Map
          </h3>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-2.5 h-2.5 rounded bg-emerald-500"></span> 已分配 (Allocated)
            </span>
            <span className="flex items-center gap-1 text-[#64748b]">
              <span className="w-2.5 h-2.5 rounded bg-[#0f172a] border border-[#1e293b]"></span> 空閒 (Free)
            </span>
          </div>
        </div>

        {/* Blocks Grid */}
        <div className="grid grid-cols-7 sm:grid-cols-14 gap-1.5 p-3 bg-[#05070a] rounded-lg border border-[#1e293b]">
          {memoryStats.poolBlocks.map((blk) => (
            <div
              key={blk.id}
              className={`h-8 rounded flex items-center justify-center font-mono text-[9px] border transition-all ${
                blk.allocated
                  ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300'
                  : 'bg-[#0f172a] border-[#1e293b] text-[#64748b]'
              }`}
              title={`${blk.id}: ${blk.allocated ? 'ALLOCATED' : 'FREE'}`}
            >
              {blk.allocated ? 'BUSY' : 'FREE'}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

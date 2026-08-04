import React from 'react';
import { Layers, ArrowDownUp, ShieldCheck, Lock, Play, Plus, Trash2 } from 'lucide-react';
import { ReversePriorityQueueState, QueueItem } from '../types';

interface ReverseQueuePanelProps {
  queueState: ReversePriorityQueueState;
  onEnqueueManual: (type: QueueItem['payloadType'], score: number) => void;
  onDequeueManual: () => void;
  onClearQueue: () => void;
}

export const ReverseQueuePanel: React.FC<ReverseQueuePanelProps> = ({
  queueState,
  onEnqueueManual,
  onDequeueManual,
  onClearQueue
}) => {
  const slotLabels = [
    { title: 'Slot 0: 緊急/高優先 (Urgent/High)', color: 'border-rose-500/50 bg-rose-950/20 text-rose-300' },
    { title: 'Slot 1: 中優先 (Medium Priority)', color: 'border-amber-500/50 bg-amber-950/20 text-amber-300' },
    { title: 'Slot 2: 常規/低優先 (Normal/Low)', color: 'border-cyan-500/50 bg-cyan-950/20 text-cyan-300' }
  ];

  return (
    <div className="bg-[#0f172a]/80 border border-[#1e293b] rounded-xl p-5 shadow-2xl shadow-blue-900/10 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1e293b]">
        <div>
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-[#38bdf8] flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#38bdf8]" />
            3-Slot Reverse Priority Queue
          </h2>
          <p className="text-xs text-[#64748b] mt-0.5">
            針對極低延遲韌體優化之三槽快取佇列。反向邏輯將最小反向權重 (Min Reversed Score) 優先彈出處理。
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="btn-enqueue-manual"
            onClick={() => onEnqueueManual('LEAKAGE_METRIC', Math.floor(Math.random() * 90))}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#38bdf8] hover:bg-sky-300 text-slate-950 flex items-center gap-1.5 transition-all shadow-[0_0_10px_rgba(56,189,248,0.2)] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Enqueue
          </button>
          <button
            id="btn-dequeue-manual"
            onClick={onDequeueManual}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#020617] hover:bg-slate-800 text-slate-200 border border-[#1e293b] flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 text-emerald-400" />
            Dequeue
          </button>
          <button
            id="btn-clear-queue"
            onClick={onClearQueue}
            className="p-1.5 rounded-lg text-[#64748b] hover:text-rose-400 hover:bg-slate-800 transition-all cursor-pointer"
            title="清空佇列"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#020617] p-3 rounded-xl border border-[#1e293b]">
          <p className="text-[11px] text-[#64748b]">總累積入隊 (Total Enqueued)</p>
          <p className="text-lg font-mono font-bold text-[#38bdf8]">{queueState.totalEnqueued} 筆</p>
        </div>
        <div className="bg-[#020617] p-3 rounded-xl border border-[#1e293b]">
          <p className="text-[11px] text-[#64748b]">總累積出隊 (Total Dequeued)</p>
          <p className="text-lg font-mono font-bold text-emerald-400">{queueState.totalDequeued} 筆</p>
        </div>
        <div className="bg-[#020617] p-3 rounded-xl border border-[#1e293b]">
          <p className="text-[11px] text-[#64748b]">佇列即時容量 (Current Size)</p>
          <p className="text-lg font-mono font-bold text-purple-300">
            {queueState.slots[0].length + queueState.slots[1].length + queueState.slots[2].length} 筆
          </p>
        </div>
        <div className="bg-[#020617] p-3 rounded-xl border border-[#1e293b]">
          <p className="text-[11px] text-[#64748b] flex items-center gap-1">
            <Lock className="w-3 h-3 text-amber-400" /> 自旋鎖爭用率 (Spinlock)
          </p>
          <p className="text-lg font-mono font-bold text-amber-300">
            {queueState.spinlockContentionPct}%
          </p>
        </div>
      </div>

      {/* 3 Slots View */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {queueState.slots.map((slotItems, slotIdx) => {
          const cfg = slotLabels[slotIdx];

          return (
            <div
              key={slotIdx}
              className={`p-4 rounded-xl border bg-[#020617] ${cfg.color} flex flex-col justify-between min-h-[260px]`}
            >
              <div>
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#1e293b]">
                  <h3 className="text-xs font-bold font-mono tracking-wide">{cfg.title}</h3>
                  <span className="text-xs font-mono font-bold bg-[#0f172a] px-2 py-0.5 rounded border border-[#1e293b]">
                    {slotItems.length} 項目
                  </span>
                </div>

                {/* Queue Items List */}
                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin">
                  {slotItems.length === 0 ? (
                    <div className="text-center py-10 text-xs text-[#64748b] font-mono">
                      [Slot 0{slotIdx + 1}: EMPTY_SLOT]
                    </div>
                  ) : (
                    slotItems.map((item) => (
                      <div
                        key={item.id}
                        className="bg-[#05070a] p-2.5 rounded-lg border border-[#1e293b] text-xs font-mono space-y-1 hover:border-[#38bdf8]/40 transition-all"
                      >
                        <div className="flex justify-between items-center text-slate-300">
                          <span className="font-semibold text-[#38bdf8]">{item.payloadType}</span>
                          <span className="text-[10px] text-[#64748b]">{item.id.slice(-6)}</span>
                        </div>
                        <div className="flex justify-between text-[11px]">
                          <span className="text-[#64748b]">原始權重: {item.priorityScore}</span>
                          <span className="text-emerald-400 font-bold">
                            反向權重: {item.reversedPriorityValue}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Bottom Slot Logic Info */}
              <div className="pt-2 mt-2 border-t border-[#1e293b] text-[10px] text-[#64748b] font-mono flex justify-between">
                <span>POP: Min Inverted Score</span>
                <span>Lockless RingBuffer</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

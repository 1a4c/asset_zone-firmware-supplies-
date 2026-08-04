import React from 'react';
import { Activity, RefreshCw, Sliders, CheckCircle2 } from 'lucide-react';
import { ChebyshevFilterState } from '../types';
import { calcChebyshevResponse } from '../utils/mathEngine';

interface ChebyshevPanelProps {
  chebyshevState: ChebyshevFilterState;
  onUpdateState: (newState: Partial<ChebyshevFilterState>) => void;
  onResetFilter: () => void;
}

export const ChebyshevPanel: React.FC<ChebyshevPanelProps> = ({
  chebyshevState,
  onUpdateState,
  onResetFilter
}) => {
  // Generate SVG curve points for frequency response 0 to 500 kHz
  const points: { x: number; y: number }[] = [];
  const svgWidth = 600;
  const svgHeight = 220;
  const maxFreq = 400;

  for (let f = 0; f <= maxFreq; f += 2) {
    const mag = calcChebyshevResponse(
      f,
      chebyshevState.cutoffFreqKhz,
      chebyshevState.order,
      chebyshevState.passbandRippleDb
    );
    const px = (f / maxFreq) * svgWidth;
    const py = svgHeight - mag * (svgHeight - 30) - 15;
    points.push({ x: px, y: py });
  }

  const svgPath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  return (
    <div className="bg-[#0f172a]/80 border border-[#1e293b] rounded-xl p-5 shadow-2xl shadow-blue-900/10 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1e293b]">
        <div>
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-[#38bdf8] flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#38bdf8]" />
            Chebyshev Digital Filter Reset Engine
          </h2>
          <p className="text-xs text-[#64748b] mt-0.5">
            第一類 Chebyshev (Type I) 等波紋濾波項。當 MOSFET 時脈觸發核心時自動執行係數重置 (Reset Filter Terms)。
          </p>
        </div>

        <button
          id="btn-manual-reset-chebyshev"
          onClick={onResetFilter}
          className="px-4 py-2 rounded-lg text-xs font-bold bg-[#38bdf8] hover:bg-sky-300 text-slate-950 flex items-center gap-2 transition-all shadow-[0_0_12px_rgba(56,189,248,0.25)] cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-4 h-4 animate-spin" style={{ animationDuration: '6s' }} />
          重置 Chebyshev 濾波項
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Controls Column */}
        <div className="bg-[#020617] p-4 rounded-xl border border-[#1e293b] space-y-4">
          <h3 className="text-[10px] font-bold text-[#38bdf8] uppercase tracking-widest flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#38bdf8]" />
            Filter Parameters
          </h3>

          {/* Filter Order */}
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 flex justify-between">
              <span>濾波器階數 (Order N)</span>
              <span className="font-mono text-[#38bdf8] font-semibold">{chebyshevState.order} 階</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[4, 6, 8].map((ord) => (
                <button
                  key={ord}
                  onClick={() => onUpdateState({ order: ord })}
                  className={`py-1.5 rounded-md text-xs font-mono font-bold border transition-all cursor-pointer ${
                    chebyshevState.order === ord
                      ? 'bg-[#0f172a] text-[#38bdf8] border-[#38bdf8]/50 shadow-[0_0_10px_rgba(56,189,248,0.2)]'
                      : 'bg-[#05070a] text-slate-400 border-[#1e293b] hover:bg-slate-900'
                  }`}
                >
                  {ord} 階
                </button>
              ))}
            </div>
          </div>

          {/* Passband Ripple */}
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 flex justify-between">
              <span>通帶波紋 (Passband Ripple)</span>
              <span className="font-mono text-[#38bdf8] font-semibold">
                {chebyshevState.passbandRippleDb} dB
              </span>
            </label>
            <input
              id="slider-chebyshev-ripple"
              type="range"
              min={0.1}
              max={3.0}
              step={0.1}
              value={chebyshevState.passbandRippleDb}
              onChange={(e) => onUpdateState({ passbandRippleDb: Number(e.target.value) })}
              className="w-full accent-[#38bdf8] bg-slate-800 h-1.5 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#64748b] font-mono">
              <span>0.1 dB</span>
              <span>3.0 dB</span>
            </div>
          </div>

          {/* Cutoff Frequency */}
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 flex justify-between">
              <span>截止頻率 (Cutoff Freq fc)</span>
              <span className="font-mono text-[#38bdf8] font-semibold">
                {chebyshevState.cutoffFreqKhz} kHz
              </span>
            </label>
            <input
              id="slider-chebyshev-cutoff"
              type="range"
              min={20}
              max={250}
              step={5}
              value={chebyshevState.cutoffFreqKhz}
              onChange={(e) => onUpdateState({ cutoffFreqKhz: Number(e.target.value) })}
              className="w-full accent-[#38bdf8] bg-slate-800 h-1.5 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#64748b] font-mono">
              <span>20 kHz</span>
              <span>250 kHz</span>
            </div>
          </div>

          {/* Filter Status Info */}
          <div className="p-3 bg-[#0f172a] rounded-lg border border-[#1e293b] space-y-1.5 text-xs text-slate-300 font-mono">
            <div className="flex justify-between">
              <span className="text-[#64748b]">總重置次數:</span>
              <span className="text-emerald-400 font-bold">{chebyshevState.resetCount} 次</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748b]">最新重置時間:</span>
              <span className="text-slate-300">
                {chebyshevState.lastResetTimestamp
                  ? new Date(chebyshevState.lastResetTimestamp).toLocaleTimeString()
                  : 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Visual Graph Column */}
        <div className="lg:col-span-2 bg-[#020617] p-4 rounded-xl border border-[#1e293b] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-[10px] font-bold text-[#38bdf8] uppercase tracking-widest flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#38bdf8]" />
              Magnitude Response |H(f)|
            </h3>
            <span className="text-[11px] font-mono text-[#38bdf8] bg-[#0f172a] px-2 py-0.5 rounded border border-[#1e293b]">
              fc = {chebyshevState.cutoffFreqKhz} kHz | Ripple = {chebyshevState.passbandRippleDb} dB
            </span>
          </div>

          {/* SVG Graph */}
          <div className="relative w-full h-[220px] bg-[#05070a] rounded-lg border border-[#1e293b] p-2 overflow-hidden flex items-center justify-center">
            {/* Grid lines */}
            <div className="absolute inset-0 grid grid-cols-5 grid-rows-4 pointer-events-none opacity-20 border-slate-700">
              {Array.from({ length: 20 }).map((_, i) => (
                <div key={i} className="border-r border-b border-[#38bdf8]/30"></div>
              ))}
            </div>

            {/* Cutoff frequency vertical marker */}
            <div
              className="absolute top-0 bottom-0 border-r-2 border-dashed border-amber-400 pointer-events-none"
              style={{ left: `${(chebyshevState.cutoffFreqKhz / maxFreq) * 100}%` }}
            >
              <span className="absolute top-2 right-1 text-[10px] font-mono bg-amber-950 text-amber-300 px-1 rounded">
                fc ({chebyshevState.cutoffFreqKhz}kHz)
              </span>
            </div>

            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-full overflow-visible"
            >
              <defs>
                <linearGradient id="chebyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Area under curve */}
              <path
                d={`${svgPath} L ${svgWidth} ${svgHeight} L 0 ${svgHeight} Z`}
                fill="url(#chebyGrad)"
              />

              {/* Line */}
              <path
                d={svgPath}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Coefficient Vector Display */}
          <div className="mt-3 pt-3 border-t border-[#1e293b]">
            <p className="text-[11px] font-mono text-[#64748b] mb-1">
              當前重置後之分子 (b) 與分母 (a) 多項式係數:
            </p>
            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
              <div className="bg-[#0f172a] p-2 rounded border border-[#1e293b] text-[#38bdf8] truncate">
                b = [{chebyshevState.coefficients.b.join(', ')}]
              </div>
              <div className="bg-[#0f172a] p-2 rounded border border-[#1e293b] text-indigo-300 truncate">
                a = [{chebyshevState.coefficients.a.join(', ')}]
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { TrendingUp, Sliders, ShieldCheck, Zap } from 'lucide-react';
import { BlackScholesParams, BlackScholesResult } from '../types';

interface BlackScholesPanelProps {
  bsParams: BlackScholesParams;
  bsResult: BlackScholesResult;
  onUpdateParams: (newParams: Partial<BlackScholesParams>) => void;
}

export const BlackScholesPanel: React.FC<BlackScholesPanelProps> = ({
  bsParams,
  bsResult,
  onUpdateParams
}) => {
  const svgWidth = 600;
  const svgHeight = 220;

  // Find max risk value for scaling
  const maxRisk = Math.max(...bsResult.curveData.map((d) => d.riskValue), 0.00001);

  const points = bsResult.curveData.map((d, idx) => {
    const x = (idx / (bsResult.curveData.length - 1)) * svgWidth;
    const y = svgHeight - (d.riskValue / maxRisk) * (svgHeight - 40) - 20;
    return { x, y, signalS: d.signalS, riskValue: d.riskValue };
  });

  const svgPath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  return (
    <div className="bg-[#0f172a]/80 border border-[#1e293b] rounded-xl p-5 shadow-2xl shadow-blue-900/10 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1e293b]">
        <div>
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-[#38bdf8] flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            Gamma Peak Black–Scholes Transformation & Min Risk Estimator
          </h2>
          <p className="text-xs text-[#64748b] mt-0.5">
            對訊號波動 Gamma 峰值進行 Black-Scholes 偏微分轉換，計算系統訊號耗散極小點 (R_min Minimum Risk Estimation)。
          </p>
        </div>

        <div className="bg-[#020617] border border-[#1e293b] px-3.5 py-1.5 rounded-lg text-right font-mono">
          <p className="text-[10px] text-[#64748b] uppercase">最小風險估計值 R_min</p>
          <p className="text-lg font-bold text-amber-300">{bsResult.minRiskEstimation}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Controls Column */}
        <div className="bg-[#020617] p-4 rounded-xl border border-[#1e293b] space-y-4">
          <h3 className="text-[10px] font-bold text-[#38bdf8] uppercase tracking-widest flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#38bdf8]" />
            Model Parameters
          </h3>

          {/* Spot Signal S */}
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 flex justify-between">
              <span>訊號強度 (Signal Amplitude S)</span>
              <span className="font-mono text-[#38bdf8] font-semibold">{bsParams.spotSignalS}</span>
            </label>
            <input
              id="slider-bs-s"
              type="range"
              min={10}
              max={200}
              step={1}
              value={bsParams.spotSignalS}
              onChange={(e) => onUpdateParams({ spotSignalS: Number(e.target.value) })}
              className="w-full accent-[#38bdf8] bg-slate-800 h-1.5 rounded-lg cursor-pointer"
            />
          </div>

          {/* Strike Threshold K */}
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 flex justify-between">
              <span>洩漏臨界門檻 (Threshold K)</span>
              <span className="font-mono text-amber-300 font-semibold">{bsParams.strikeThresholdK}</span>
            </label>
            <input
              id="slider-bs-k"
              type="range"
              min={20}
              max={180}
              step={1}
              value={bsParams.strikeThresholdK}
              onChange={(e) => onUpdateParams({ strikeThresholdK: Number(e.target.value) })}
              className="w-full accent-amber-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
            />
          </div>

          {/* Volatility Sigma */}
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 flex justify-between">
              <span>訊號噪聲波動度 (Volatility σ)</span>
              <span className="font-mono text-purple-300 font-semibold">{bsParams.volatilitySigma}</span>
            </label>
            <input
              id="slider-bs-vol"
              type="range"
              min={0.05}
              max={0.8}
              step={0.01}
              value={bsParams.volatilitySigma}
              onChange={(e) => onUpdateParams({ volatilitySigma: Number(e.target.value) })}
              className="w-full accent-purple-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
            />
          </div>

          {/* Key Greek metrics */}
          <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-2 border-t border-[#1e293b]">
            <div className="bg-[#0f172a] p-2 rounded border border-[#1e293b]">
              <span className="text-[#64748b] block">Gamma (Γ):</span>
              <span className="text-amber-300 font-bold">{bsResult.gammaPeak}</span>
            </div>
            <div className="bg-[#0f172a] p-2 rounded border border-[#1e293b]">
              <span className="text-[#64748b] block">Delta (Δ):</span>
              <span className="text-[#38bdf8] font-bold">{bsResult.delta}</span>
            </div>
            <div className="bg-[#0f172a] p-2 rounded border border-[#1e293b]">
              <span className="text-[#64748b] block">Theta (Θ):</span>
              <span className="text-indigo-300 font-bold">{bsResult.theta}</span>
            </div>
            <div className="bg-[#0f172a] p-2 rounded border border-[#1e293b]">
              <span className="text-[#64748b] block">d1 / d2:</span>
              <span className="text-emerald-300 font-bold">{bsResult.d1} / {bsResult.d2}</span>
            </div>
          </div>
        </div>

        {/* Visual Risk Curve Graph */}
        <div className="lg:col-span-2 bg-[#020617] p-4 rounded-xl border border-[#1e293b] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-[10px] font-bold text-[#38bdf8] uppercase tracking-widest flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#38bdf8]" />
              Risk Estimator Curve
            </h3>
            <span className="text-[11px] font-mono text-emerald-400 bg-[#0f172a] px-2 py-0.5 rounded border border-[#1e293b]">
              信心區間: {bsResult.confidencePct}%
            </span>
          </div>

          {/* SVG Curve */}
          <div className="relative w-full h-[220px] bg-[#05070a] rounded-lg border border-[#1e293b] p-2 overflow-hidden flex items-center justify-center">
            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="bsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              <path d={`${svgPath} L ${svgWidth} ${svgHeight} L 0 ${svgHeight} Z`} fill="url(#bsGrad)" />
              <path d={svgPath} fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>

          <p className="text-[11px] font-mono text-[#64748b] mt-2 text-center">
            當前 S = {bsParams.spotSignalS}, K = {bsParams.strikeThresholdK} | 最小風險估計 R_min 演算法已達收斂狀態
          </p>
        </div>
      </div>
    </div>
  );
};

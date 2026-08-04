import React from 'react';
import { Radio, AlertTriangle, ShieldAlert, Sliders, CheckCircle2 } from 'lucide-react';
import { ArSensingState, RectWindow, SensorNode } from '../types';

interface ArSensingPanelProps {
  arState: ArSensingState;
  onUpdateRectWindow: (newRect: Partial<RectWindow>) => void;
  onUpdateSensingRadius: (radius: number) => void;
}

export const ArSensingPanel: React.FC<ArSensingPanelProps> = ({
  arState,
  onUpdateRectWindow,
  onUpdateSensingRadius
}) => {
  const { rectWindow, sensors, sensingRadiusMeters, regionActive } = arState;

  return (
    <div className="bg-[#0f172a]/80 border border-[#1e293b] rounded-xl p-5 shadow-2xl shadow-blue-900/10 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1e293b]">
        <div>
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-[#38bdf8] flex items-center gap-2">
            <Radio className="w-4 h-4 text-[#38bdf8]" />
            AR Sensing Region & Rect Window Inspector
          </h2>
          <p className="text-xs text-[#64748b] mt-0.5">
            擴大智慧資產感測範圍，並於動態矩形視窗 (Rectangular Window) 內檢驗電流漏電 (mA) 與訊號洩漏 (dBm)。
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-mono font-bold flex items-center gap-1.5 border ${
              arState.hasLeakageAlert
                ? 'bg-rose-950/80 text-rose-300 border-rose-800 animate-pulse'
                : 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
            }`}
          >
            {arState.hasLeakageAlert ? (
              <>
                <ShieldAlert className="w-4 h-4 text-rose-400" />
                洩漏警報 (LEAK DETECTED)
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                安全正常 (ALL CLEAR)
              </>
            )}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Spatial Map Canvas */}
        <div className="lg:col-span-2 bg-[#020617] p-4 rounded-xl border border-[#1e293b] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-[10px] font-bold text-[#38bdf8] uppercase tracking-widest flex items-center gap-2">
              <Radio className="w-4 h-4 text-[#38bdf8]" />
              Spatial AR Grid Map
            </h3>
            <span className="text-[11px] font-mono text-emerald-400 bg-[#0f172a] px-2 py-0.5 rounded border border-[#1e293b]">
              感測半徑: {sensingRadiusMeters}m
            </span>
          </div>

          {/* Interactive Spatial Grid Visualizer */}
          <div className="relative w-full h-[320px] bg-[#05070a] rounded-xl border border-[#1e293b] overflow-hidden flex items-center justify-center p-2">
            {/* Expanded AR Region Boundary Circle */}
            <div
              className={`absolute rounded-full border-2 transition-all duration-500 pointer-events-none ${
                regionActive
                  ? 'border-emerald-500/40 bg-emerald-500/10 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                  : 'border-[#1e293b] bg-[#020617]/40'
              }`}
              style={{
                width: `${sensingRadiusMeters * 5.5}%`,
                height: `${sensingRadiusMeters * 5.5}%`
              }}
            >
              <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[9px] font-mono text-emerald-400 bg-[#020617] px-1.5 rounded">
                AR Boundary ({sensingRadiusMeters}m)
              </div>
            </div>

            {/* Rectangular Inspection Window */}
            <div
              className={`absolute border-2 transition-all duration-300 pointer-events-none rounded ${
                arState.hasLeakageAlert
                  ? 'border-rose-500 bg-rose-500/15 shadow-[0_0_15px_rgba(244,63,94,0.3)]'
                  : 'border-[#38bdf8] bg-[#38bdf8]/10 shadow-[0_0_15px_rgba(56,189,248,0.2)]'
              }`}
              style={{
                left: `${rectWindow.x}%`,
                top: `${rectWindow.y}%`,
                width: `${rectWindow.width}%`,
                height: `${rectWindow.height}%`
              }}
            >
              <div className="absolute top-1 left-1 text-[9px] font-mono text-[#38bdf8] bg-[#020617] px-1 rounded border border-[#1e293b]">
                Rect Window ({rectWindow.width}% × {rectWindow.height}%)
              </div>
            </div>

            {/* Sensor Nodes Plots */}
            {sensors.map((s) => (
              <div
                key={s.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 group transition-transform hover:scale-125 cursor-pointer"
                style={{ left: `${s.x}%`, top: `${s.y}%` }}
              >
                <div
                  className={`w-4 h-4 rounded-full flex items-center justify-center font-mono text-[9px] font-bold border shadow-md ${
                    s.status === 'CRITICAL_LEAK'
                      ? 'bg-rose-600 text-white border-rose-300 animate-ping'
                      : s.status === 'WARNING'
                      ? 'bg-amber-500 text-slate-950 border-amber-300'
                      : s.inWindow
                      ? 'bg-[#38bdf8] text-slate-950 border-sky-200'
                      : 'bg-slate-700 text-slate-300 border-slate-600'
                  }`}
                >
                  {s.id.slice(-2)}
                </div>

                {/* Tooltip on hover */}
                <div className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-[#020617] text-white text-[10px] font-mono p-2 rounded border border-[#1e293b] whitespace-nowrap z-30 shadow-xl">
                  <p className="font-bold text-[#38bdf8]">Sensor {s.id}</p>
                  <p>漏電: {s.currentLeakageMa} mA</p>
                  <p>漏訊: {s.signalLeakageDbm} dBm</p>
                  <p>狀態: {s.inWindow ? '視窗內' : '視窗外'}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Real-time Leakage Summary Bar */}
          <div className="mt-3 grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="bg-[#0f172a] p-2.5 rounded-lg border border-[#1e293b] flex justify-between items-center">
              <span className="text-[#64748b]">總檢測電流漏電:</span>
              <span className={`font-bold ${arState.detectedCurrentLeakageMa > 1.2 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {arState.detectedCurrentLeakageMa} mA
              </span>
            </div>
            <div className="bg-[#0f172a] p-2.5 rounded-lg border border-[#1e293b] flex justify-between items-center">
              <span className="text-[#64748b]">最大漏訊強弱:</span>
              <span className={`font-bold ${arState.detectedSignalLeakageDbm > -45 ? 'text-amber-400' : 'text-[#38bdf8]'}`}>
                {arState.detectedSignalLeakageDbm} dBm
              </span>
            </div>
          </div>
        </div>

        {/* Rectangular Window Controls */}
        <div className="bg-[#020617] p-4 rounded-xl border border-[#1e293b] space-y-4">
          <h3 className="text-[10px] font-bold text-[#38bdf8] uppercase tracking-widest flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#38bdf8]" />
            Rect Window Parameters
          </h3>

          {/* AR Radius */}
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 flex justify-between">
              <span>AR 感測半徑 (Radius)</span>
              <span className="font-mono text-emerald-300 font-semibold">{sensingRadiusMeters} m</span>
            </label>
            <input
              id="slider-ar-radius"
              type="range"
              min={10}
              max={200}
              step={5}
              value={sensingRadiusMeters}
              onChange={(e) => onUpdateSensingRadius(Number(e.target.value))}
              className="w-full accent-emerald-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
            />
          </div>

          {/* Rect X */}
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 flex justify-between">
              <span>視窗位置 X 軸</span>
              <span className="font-mono text-[#38bdf8] font-semibold">{rectWindow.x}%</span>
            </label>
            <input
              id="slider-rect-x"
              type="range"
              min={5}
              max={65}
              step={1}
              value={rectWindow.x}
              onChange={(e) => onUpdateRectWindow({ x: Number(e.target.value) })}
              className="w-full accent-[#38bdf8] bg-slate-800 h-1.5 rounded-lg cursor-pointer"
            />
          </div>

          {/* Rect Y */}
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 flex justify-between">
              <span>視窗位置 Y 軸</span>
              <span className="font-mono text-[#38bdf8] font-semibold">{rectWindow.y}%</span>
            </label>
            <input
              id="slider-rect-y"
              type="range"
              min={5}
              max={65}
              step={1}
              value={rectWindow.y}
              onChange={(e) => onUpdateRectWindow({ y: Number(e.target.value) })}
              className="w-full accent-[#38bdf8] bg-slate-800 h-1.5 rounded-lg cursor-pointer"
            />
          </div>

          {/* Rect Width */}
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 flex justify-between">
              <span>視窗寬度 Width</span>
              <span className="font-mono text-indigo-300 font-semibold">{rectWindow.width}%</span>
            </label>
            <input
              id="slider-rect-w"
              type="range"
              min={10}
              max={50}
              step={1}
              value={rectWindow.width}
              onChange={(e) => onUpdateRectWindow({ width: Number(e.target.value) })}
              className="w-full accent-indigo-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
            />
          </div>

          {/* Rect Height */}
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 flex justify-between">
              <span>視窗高度 Height</span>
              <span className="font-mono text-indigo-300 font-semibold">{rectWindow.height}%</span>
            </label>
            <input
              id="slider-rect-h"
              type="range"
              min={10}
              max={50}
              step={1}
              value={rectWindow.height}
              onChange={(e) => onUpdateRectWindow({ height: Number(e.target.value) })}
              className="w-full accent-indigo-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

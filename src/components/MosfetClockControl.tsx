import React from 'react';
import { Zap, Gauge, Sliders, Cpu, PlayCircle } from 'lucide-react';
import { MosfetClockParams } from '../types';

interface MosfetClockControlProps {
  mosfetParams: MosfetClockParams;
  onChangeParams: (newParams: Partial<MosfetClockParams>) => void;
  onTriggerClockEvent: () => void;
  smartRegionActive: boolean;
}

export const MosfetClockControl: React.FC<MosfetClockControlProps> = ({
  mosfetParams,
  onChangeParams,
  onTriggerClockEvent,
  smartRegionActive
}) => {
  return (
    <div className="bg-[#0f172a]/80 border border-[#1e293b] rounded-xl p-4 shadow-2xl shadow-blue-900/10 backdrop-blur-sm">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#1e293b]">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-400 animate-pulse" />
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-[#38bdf8]">
            MOSFET Power Clock Dispatcher
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${mosfetParams.isClockActive ? 'bg-emerald-400 shadow-[0_0_8px_#10b981]' : 'bg-slate-600'}`}></span>
          <span className="text-[10px] font-mono text-[#64748b]">
            {mosfetParams.isClockActive ? 'CLOCK ACTIVE' : 'STANDBY'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Frequency Slider */}
        <div className="space-y-1.5 bg-[#020617] p-3 rounded-lg border border-[#1e293b]">
          <div className="flex justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1 text-[11px]"><Gauge className="w-3.5 h-3.5 text-[#38bdf8]" /> 時脈頻率</span>
            <span className="font-mono text-[#38bdf8] font-semibold">{mosfetParams.frequencyKhz} kHz</span>
          </div>
          <input
            id="slider-mosfet-freq"
            type="range"
            min={50}
            max={2000}
            step={50}
            value={mosfetParams.frequencyKhz}
            onChange={(e) => onChangeParams({ frequencyKhz: Number(e.target.value) })}
            className="w-full accent-[#38bdf8] bg-slate-800 h-1.5 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-[#64748b] font-mono">
            <span>50 kHz</span>
            <span>2.0 MHz</span>
          </div>
        </div>

        {/* Duty Cycle */}
        <div className="space-y-1.5 bg-[#020617] p-3 rounded-lg border border-[#1e293b]">
          <div className="flex justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1 text-[11px]"><Sliders className="w-3.5 h-3.5 text-indigo-400" /> 占空比 (Duty Cycle)</span>
            <span className="font-mono text-indigo-300 font-semibold">{mosfetParams.dutyCyclePct}%</span>
          </div>
          <input
            id="slider-mosfet-duty"
            type="range"
            min={10}
            max={90}
            step={5}
            value={mosfetParams.dutyCyclePct}
            onChange={(e) => onChangeParams({ dutyCyclePct: Number(e.target.value) })}
            className="w-full accent-indigo-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-[#64748b] font-mono">
            <span>10%</span>
            <span>90%</span>
          </div>
        </div>

        {/* Gate Voltage */}
        <div className="space-y-1.5 bg-[#020617] p-3 rounded-lg border border-[#1e293b]">
          <div className="flex justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1 text-[11px]"><Zap className="w-3.5 h-3.5 text-amber-400" /> 閘極驅動電壓</span>
            <span className="font-mono text-amber-300 font-semibold">{mosfetParams.gateVoltageV} V</span>
          </div>
          <input
            id="slider-mosfet-voltage"
            type="range"
            min={3.3}
            max={24}
            step={0.1}
            value={mosfetParams.gateVoltageV}
            onChange={(e) => onChangeParams({ gateVoltageV: Number(e.target.value) })}
            className="w-full accent-amber-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-[#64748b] font-mono">
            <span>3.3V Logic</span>
            <span>24V High Power</span>
          </div>
        </div>

        {/* Trigger Clock Event Action */}
        <div className="flex flex-col justify-between bg-[#020617] p-3 rounded-lg border border-[#1e293b]">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span className="text-[11px]">Kernel 中斷開關</span>
            <span className="text-[10px] font-mono text-[#64748b]">Jitter: {mosfetParams.jitterPs}ps</span>
          </div>
          <button
            id="btn-trigger-mosfet-event"
            onClick={onTriggerClockEvent}
            disabled={!smartRegionActive}
            className={`w-full py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
              smartRegionActive
                ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 border-amber-400/40 shadow-[0_0_12px_rgba(245,158,11,0.25)]'
                : 'bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed'
            }`}
          >
            <PlayCircle className="w-4 h-4" />
            發送 MOSFET 時脈脈衝
          </button>
        </div>
      </div>
    </div>
  );
};

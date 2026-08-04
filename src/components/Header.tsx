import React from 'react';
import {
  Zap,
  Activity,
  Cpu,
  ShieldAlert,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Terminal,
  Layers,
  BarChart3
} from 'lucide-react';
import { ActiveTab } from '../types';

interface HeaderProps {
  smartRegionActive: boolean;
  onToggleSmartRegion: () => void;
  isRunning: boolean;
  onToggleRun: () => void;
  onStep: () => void;
  onReset: () => void;
  simSpeed: number;
  onChangeSpeed: (speed: number) => void;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenAiDiagnostics: () => void;
  onToggleConsole: () => void;
  showConsole: boolean;
  hasAlert: boolean;
  mosfetFreqKhz: number;
}

export const Header: React.FC<HeaderProps> = ({
  smartRegionActive,
  onToggleSmartRegion,
  isRunning,
  onToggleRun,
  onStep,
  onReset,
  simSpeed,
  onChangeSpeed,
  activeTab,
  onSelectTab,
  onOpenAiDiagnostics,
  onToggleConsole,
  showConsole,
  hasAlert,
  mosfetFreqKhz
}) => {
  return (
    <header className="bg-[#05070a]/90 backdrop-blur border-b border-[#1e293b] text-slate-100 sticky top-0 z-40 shadow-2xl">
      {/* Top Banner Bar */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Title & Brand */}
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl transition-all ${smartRegionActive ? 'bg-[#0f172a] text-[#38bdf8] border border-[#38bdf8]/40 shadow-[0_0_15px_rgba(56,189,248,0.25)]' : 'bg-slate-900 text-slate-500 border border-slate-800'}`}>
            <Cpu className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-[10px] font-bold tracking-[0.25em] text-[#38bdf8] uppercase mb-0.5">
              Aetheris Firmware Environment
            </h1>
            <div className="flex items-center gap-2">
              <span className="text-xl font-light tracking-tight text-white flex items-center gap-2">
                Smart Asset Zone{' '}
                <span className={`font-bold ${smartRegionActive ? 'text-[#38bdf8]' : 'text-slate-500'}`}>
                  {smartRegionActive ? 'ACTIVE' : 'STANDBY'}
                </span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-[#0f172a] text-[#38bdf8] border border-[#1e293b] uppercase tracking-wider">
                Linux v6.2-SIM
              </span>
            </div>
            <p className="text-[11px] text-[#64748b]">
              MOSFET Clock · Chebyshev Reset · 3-Slot Rev-PQ · AR Leak Sensing · Black-Scholes Risk
            </p>
          </div>
        </div>

        {/* Global Controls */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Smart Asset Region Power Toggle */}
          <button
            id="btn-toggle-smart-region"
            onClick={onToggleSmartRegion}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer border ${
              smartRegionActive
                ? 'bg-emerald-950/60 text-emerald-400 border-emerald-500/50 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border-slate-800'
            }`}
          >
            <Zap className={`w-3.5 h-3.5 ${smartRegionActive ? 'text-emerald-400 fill-emerald-400/20' : 'text-slate-500'}`} />
            {smartRegionActive ? '區域：運作中' : '區域：停用'}
          </button>

          {/* Simulation Play / Pause / Step Controls */}
          <div className="flex items-center bg-[#020617] p-1 rounded-lg border border-[#1e293b]">
            <button
              id="btn-toggle-run"
              onClick={onToggleRun}
              className={`p-1.5 rounded-md text-xs font-medium transition-all cursor-pointer ${
                isRunning
                  ? 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                  : 'bg-[#38bdf8] text-slate-950 hover:bg-sky-300 font-bold'
              }`}
              title={isRunning ? '暫停模擬' : '開始連續模擬'}
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>

            <button
              id="btn-step-sim"
              onClick={onStep}
              disabled={isRunning}
              className="p-1.5 rounded-md text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-800 transition-all text-xs flex items-center gap-1 px-2 cursor-pointer"
              title="單步執行時脈事件"
            >
              單步
            </button>

            <button
              id="btn-reset-sim"
              onClick={onReset}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
              title="重置系統狀態"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Simulation Speed selector */}
          <select
            id="select-sim-speed"
            value={simSpeed}
            onChange={(e) => onChangeSpeed(Number(e.target.value))}
            className="bg-[#020617] text-slate-300 text-xs rounded-lg px-2.5 py-1.5 border border-[#1e293b] focus:outline-none focus:border-[#38bdf8]"
          >
            <option value={1}>1x 速度</option>
            <option value={2}>2x 速度</option>
            <option value={5}>5x 速度</option>
            <option value={10}>10x 速度</option>
          </select>

          {/* AI Diagnostic Report Trigger */}
          <button
            id="btn-open-ai-diag"
            onClick={onOpenAiDiagnostics}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-md shadow-purple-900/30 flex items-center gap-1.5 transition-all cursor-pointer border border-purple-400/30"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-200 animate-spin" style={{ animationDuration: '4s' }} />
            AI 智慧診斷
          </button>

          {/* Console Drawer Toggle */}
          <button
            id="btn-toggle-console"
            onClick={onToggleConsole}
            className={`p-1.5 rounded-lg text-xs border transition-all cursor-pointer ${
              showConsole
                ? 'bg-[#38bdf8]/20 text-[#38bdf8] border-[#38bdf8]/50'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border-slate-800'
            }`}
            title="開關系統日誌主控台"
          >
            <Terminal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Warning Bar if leakage detected */}
      {hasAlert && (
        <div className="bg-rose-950/90 border-y border-rose-800/80 px-4 py-1.5 text-xs text-rose-200 flex items-center justify-between animate-pulse">
          <span className="flex items-center gap-2 font-semibold">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            警告：AR 矩形視窗檢測到電流/訊號洩漏！系統啟動極限反向排程與 Black-Scholes 風險對沖。
          </span>
          <span className="font-mono text-rose-300 text-[11px]">MOSFET Clock: {mosfetFreqKhz} kHz</span>
        </div>
      )}

      {/* Primary Navigation Tabs */}
      <div className="bg-[#020617] border-t border-[#1e293b] px-4 overflow-x-auto scrollbar-thin">
        <div className="max-w-7xl mx-auto flex items-center gap-1 py-1.5 text-xs font-medium">
          <button
            id="tab-overview"
            onClick={() => onSelectTab('overview')}
            className={`px-3 py-1 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap text-[11px] font-mono uppercase tracking-wider ${
              activeTab === 'overview'
                ? 'bg-[#0f172a] text-[#38bdf8] border border-[#38bdf8]/40 font-bold shadow-[0_0_10px_rgba(56,189,248,0.15)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-[#38bdf8]" />
            總覽與平行管道
          </button>

          <button
            id="tab-chebyshev"
            onClick={() => onSelectTab('chebyshev')}
            className={`px-3 py-1 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap text-[11px] font-mono uppercase tracking-wider ${
              activeTab === 'chebyshev'
                ? 'bg-[#0f172a] text-[#38bdf8] border border-[#38bdf8]/40 font-bold shadow-[0_0_10px_rgba(56,189,248,0.15)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-amber-400" />
            Chebyshev 濾波器
          </button>

          <button
            id="tab-queue"
            onClick={() => onSelectTab('queue')}
            className={`px-3 py-1 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap text-[11px] font-mono uppercase tracking-wider ${
              activeTab === 'queue'
                ? 'bg-[#0f172a] text-[#38bdf8] border border-[#38bdf8]/40 font-bold shadow-[0_0_10px_rgba(56,189,248,0.15)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 text-cyan-400" />
            三槽反向 PQ 佇列
          </button>

          <button
            id="tab-ar-sensing"
            onClick={() => onSelectTab('ar_sensing')}
            className={`px-3 py-1 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap text-[11px] font-mono uppercase tracking-wider ${
              activeTab === 'ar_sensing'
                ? 'bg-[#0f172a] text-[#38bdf8] border border-[#38bdf8]/40 font-bold shadow-[0_0_10px_rgba(56,189,248,0.15)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
            AR 感測 & 矩形視窗
          </button>

          <button
            id="tab-cpu-socket"
            onClick={() => onSelectTab('cpu_socket')}
            className={`px-3 py-1 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap text-[11px] font-mono uppercase tracking-wider ${
              activeTab === 'cpu_socket'
                ? 'bg-[#0f172a] text-[#38bdf8] border border-[#38bdf8]/40 font-bold shadow-[0_0_10px_rgba(56,189,248,0.15)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 text-emerald-400" />
            CPU Socket 浮點派送
          </button>

          <button
            id="tab-black-scholes"
            onClick={() => onSelectTab('black_scholes')}
            className={`px-3 py-1 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap text-[11px] font-mono uppercase tracking-wider ${
              activeTab === 'black_scholes'
                ? 'bg-[#0f172a] text-[#38bdf8] border border-[#38bdf8]/40 font-bold shadow-[0_0_10px_rgba(56,189,248,0.15)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
            Black-Scholes 極小風險
          </button>

          <button
            id="tab-memory"
            onClick={() => onSelectTab('memory')}
            className={`px-3 py-1 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap text-[11px] font-mono uppercase tracking-wider ${
              activeTab === 'memory'
                ? 'bg-[#0f172a] text-[#38bdf8] border border-[#38bdf8]/40 font-bold shadow-[0_0_10px_rgba(56,189,248,0.15)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            記憶體優化器
          </button>
        </div>
      </div>
    </header>
  );
};

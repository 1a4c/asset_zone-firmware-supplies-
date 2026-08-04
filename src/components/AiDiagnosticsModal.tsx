import React, { useState } from 'react';
import { Sparkles, X, RefreshCw, Copy, Check, ShieldCheck, AlertCircle } from 'lucide-react';

interface AiDiagnosticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  systemMetrics: any;
}

export const AiDiagnosticsModal: React.FC<AiDiagnosticsModalProps> = ({
  isOpen,
  onClose,
  systemMetrics
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [report, setReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleRunAiDiagnostics = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(systemMetrics)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI 診斷請求失敗');

      setReport(data.analysis);
    } catch (err: any) {
      console.error(err);
      setError(err.message || '無法連線至 AI 診斷引擎');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (report) {
      navigator.clipboard.writeText(report);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020617]/80 backdrop-blur-md">
      <div className="bg-[#0f172a] border border-[#1e293b] rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#1e293b] flex items-center justify-between bg-[#0f172a]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#38bdf8]/10 text-[#38bdf8] border border-[#38bdf8]/20">
              <Sparkles className="w-5 h-5 text-[#38bdf8] animate-spin" style={{ animationDuration: '6s' }} />
            </div>
            <div>
              <h2 className="text-[10px] font-bold uppercase tracking-widest text-[#38bdf8] flex items-center gap-2">
                Gemini AI Firmware Diagnostics
              </h2>
              <p className="text-xs text-[#64748b] mt-0.5">
                自動解析核心時脈、Chebyshev 濾波、AR 漏電與 Black-Scholes 風險數據
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748b] hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs leading-relaxed text-slate-300 scrollbar-thin">
          {!report && !loading && !error && (
            <div className="py-12 text-center space-y-4">
              <Sparkles className="w-12 h-12 text-[#38bdf8] mx-auto animate-pulse" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-white">點擊下方按鈕啟動 Gemini AI 韌體診斷引擎</p>
                <p className="text-[#64748b]">系統將對當前平行核心、AR漏電、Socket負載與記憶體策略進行綜合評估。</p>
              </div>
              <button
                id="btn-run-ai-diag-now"
                onClick={handleRunAiDiagnostics}
                className="px-6 py-2.5 rounded-xl font-bold text-xs bg-[#38bdf8] hover:bg-[#38bdf8]/90 text-slate-950 shadow-lg shadow-sky-500/20 border border-[#38bdf8]/40 transition-all cursor-pointer"
              >
                生成即時 AI 診斷報告
              </button>
            </div>
          )}

          {loading && (
            <div className="py-16 text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-[#38bdf8] mx-auto animate-spin" />
              <p className="text-sm font-semibold text-[#38bdf8]">Gemini AI 正在分析韌體核心與風險數據中...</p>
              <p className="text-xs text-[#64748b] font-mono">Calculating Chebyshev Coefficients & Black-Scholes Gamma Matrices</p>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-200 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-xs">診斷執行出錯</p>
                <p className="text-xs text-rose-300/80 mt-1">{error}</p>
                <button
                  onClick={handleRunAiDiagnostics}
                  className="mt-3 px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-800 hover:bg-rose-700 text-white cursor-pointer"
                >
                  重試 AI 診斷
                </button>
              </div>
            </div>
          )}

          {report && !loading && (
            <div className="space-y-4 bg-[#020617] p-5 rounded-xl border border-[#1e293b] font-sans whitespace-pre-wrap leading-relaxed text-slate-200">
              {report}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        {report && !loading && (
          <div className="px-6 py-3 border-t border-[#1e293b] bg-[#0f172a] flex items-center justify-between">
            <button
              onClick={handleRunAiDiagnostics}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#020617] hover:bg-slate-800 text-slate-300 border border-[#1e293b] flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#38bdf8]" />
              重新生成報告
            </button>

            <button
              onClick={handleCopy}
              className="px-4 py-1.5 rounded-lg text-xs font-bold bg-[#38bdf8] hover:bg-[#38bdf8]/90 text-slate-950 flex items-center gap-1.5 transition-all shadow cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? '已複製到剪貼簿' : '複製報告內容'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

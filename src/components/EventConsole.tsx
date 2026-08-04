import React, { useState } from 'react';
import { Terminal, Download, Trash2, Search, Filter, X } from 'lucide-react';
import { SystemEventLog } from '../types';

interface EventConsoleProps {
  isOpen: boolean;
  onClose: () => void;
  logs: SystemEventLog[];
  onClearLogs: () => void;
}

export const EventConsole: React.FC<EventConsoleProps> = ({
  isOpen,
  onClose,
  logs,
  onClearLogs
}) => {
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [filterLevel, setFilterLevel] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

  if (!isOpen) return null;

  const filteredLogs = logs.filter((log) => {
    if (filterCategory !== 'ALL' && log.category !== filterCategory) return false;
    if (filterLevel !== 'ALL' && log.level !== filterLevel) return false;
    if (
      searchTerm &&
      !log.message.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !log.category.toLowerCase().includes(searchTerm.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleExportCsv = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      ['Timestamp,Level,Category,Message']
        .concat(logs.map((l) => `"${l.timestamp}","${l.level}","${l.category}","${l.message.replace(/"/g, '""')}"`))
        .join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `firmware_kernel_events_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-[#020617] border-t border-[#1e293b] p-4 shadow-2xl space-y-3 max-h-[300px] flex flex-col">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[#1e293b] text-xs">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#38bdf8]" />
          <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#38bdf8]">System Event Console</h3>
          <span className="text-[10px] font-mono bg-[#0f172a] text-[#64748b] px-2 py-0.5 rounded border border-[#1e293b]">
            {filteredLogs.length} / {logs.length} 筆
          </span>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#64748b] absolute left-2 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="搜尋事件..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#0f172a] text-slate-300 text-[11px] rounded-lg pl-7 pr-2 py-1 border border-[#1e293b] focus:outline-none focus:border-[#38bdf8] w-32"
            />
          </div>

          {/* Category */}
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="bg-[#0f172a] text-slate-300 text-[11px] rounded-lg px-2 py-1 border border-[#1e293b] focus:outline-none"
          >
            <option value="ALL">所有分類</option>
            <option value="MOSFET">MOSFET 時脈</option>
            <option value="KERNEL">Linux 核心</option>
            <option value="CHEBYSHEV">Chebyshev</option>
            <option value="QUEUE">三槽 PQ</option>
            <option value="AR_SENSING">AR 洩漏</option>
            <option value="CPU">CPU Socket</option>
            <option value="BLACK_SCHOLES">Black-Scholes</option>
            <option value="MEMORY">記憶體優化</option>
          </select>

          {/* Level */}
          <select
            value={filterLevel}
            onChange={(e) => setFilterLevel(e.target.value)}
            className="bg-[#0f172a] text-slate-300 text-[11px] rounded-lg px-2 py-1 border border-[#1e293b] focus:outline-none"
          >
            <option value="ALL">所有等級</option>
            <option value="INFO">INFO</option>
            <option value="WARN">WARN</option>
            <option value="ERROR">ERROR</option>
            <option value="SUCCESS">SUCCESS</option>
          </select>

          {/* CSV Export */}
          <button
            onClick={handleExportCsv}
            className="p-1 rounded bg-[#0f172a] hover:bg-slate-800 text-slate-300 border border-[#1e293b] cursor-pointer"
            title="匯出 CSV"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          {/* Clear */}
          <button
            onClick={onClearLogs}
            className="p-1 rounded bg-[#0f172a] hover:bg-slate-800 text-rose-400 border border-[#1e293b] cursor-pointer"
            title="清空日誌"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          {/* Close drawer */}
          <button
            onClick={onClose}
            className="p-1 rounded bg-[#0f172a] hover:bg-slate-800 text-[#64748b] border border-[#1e293b] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Logs Scroll Area */}
      <div className="font-mono text-[11px] overflow-y-auto space-y-1 pr-1 scrollbar-thin max-h-[220px]">
        {filteredLogs.length === 0 ? (
          <p className="text-[#64748b] text-center py-6">[尚無相關事件日誌]</p>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className="flex items-start gap-2 hover:bg-[#0f172a]/60 p-1 rounded transition-all border-b border-[#1e293b]/40"
            >
              <span className="text-[#64748b] shrink-0">{log.timestamp}</span>
              <span
                className={`px-1.5 py-0.2 rounded text-[9px] font-bold shrink-0 ${
                  log.level === 'ERROR'
                    ? 'bg-rose-950/80 text-rose-300 border border-rose-800'
                    : log.level === 'WARN'
                    ? 'bg-amber-950/80 text-amber-300 border border-amber-800'
                    : log.level === 'SUCCESS'
                    ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800'
                    : 'bg-[#0f172a] text-[#38bdf8] border border-[#1e293b]'
                }`}
              >
                {log.level}
              </span>
              <span className="text-purple-300 font-semibold shrink-0">[{log.category}]</span>
              <span className="text-slate-300 truncate">{log.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

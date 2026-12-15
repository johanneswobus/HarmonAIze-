import React, { useState, useMemo } from 'react';
import { 
  Flame, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  FileCode2, 
  Filter, 
  BarChart3, 
  Grid, 
  Layers, 
  ArrowRight,
  TrendingUp,
  Activity,
  FileText
} from 'lucide-react';
import { CodeAuditFinding, CodeFile } from '../types';

interface AuditHeatmapProps {
  findings: CodeAuditFinding[];
  files: CodeFile[];
  onSelectFileFilter?: (filePath: string | null) => void;
  selectedFileFilter?: string | null;
  onJumpToCode?: (filePath: string, lineStart?: number) => void;
}

interface FileRiskMetrics {
  filePath: string;
  linesCount: number;
  blockerCount: number;
  warningCount: number;
  compliantCount: number;
  totalFindings: number;
  riskScore: number; // 0 (sicher) - 100 (kritisch)
  dominantSeverity: 'BLOCKER' | 'WARNING' | 'COMPLIANT';
}

export const AuditHeatmap: React.FC<AuditHeatmapProps> = ({
  findings,
  files,
  onSelectFileFilter,
  selectedFileFilter,
  onJumpToCode
}) => {
  const [viewType, setViewType] = useState<'TREEMAP' | 'GROUPED_BAR'>('TREEMAP');

  // Aggregation der Risiko-Metriken pro Datei
  const fileMetrics = useMemo<FileRiskMetrics[]>(() => {
    // Falls Dateien aus dem Engine-Scan vorliegen, nutze diese; sonst erstelle aus findings die Pfade
    const allPaths = new Set<string>();
    files.forEach(f => allPaths.add(f.path));
    findings.forEach(f => {
      if (f.codeEvidence?.filePath) allPaths.add(f.codeEvidence.filePath);
    });

    const metrics: FileRiskMetrics[] = Array.from(allPaths).map(filePath => {
      const fileObj = files.find(f => f.path === filePath);
      const fileFindings = findings.filter(f => f.codeEvidence?.filePath === filePath);

      const blockerCount = fileFindings.filter(f => f.severity === 'BLOCKER').length;
      const warningCount = fileFindings.filter(f => f.severity === 'WARNING').length;
      const compliantCount = fileFindings.filter(f => f.severity === 'COMPLIANT').length;
      const totalFindings = fileFindings.length;

      // Risikoscore: Blocker = 40 Pkt, Warning = 15 Pkt
      const riskScore = Math.min(100, blockerCount * 40 + warningCount * 15);

      let dominantSeverity: 'BLOCKER' | 'WARNING' | 'COMPLIANT' = 'COMPLIANT';
      if (blockerCount > 0) dominantSeverity = 'BLOCKER';
      else if (warningCount > 0) dominantSeverity = 'WARNING';

      return {
        filePath,
        linesCount: fileObj?.linesCount || 100,
        blockerCount,
        warningCount,
        compliantCount,
        totalFindings,
        riskScore,
        dominantSeverity
      };
    });

    // Sortiere nach Risikoscore absteigend
    return metrics.sort((a, b) => b.riskScore - a.riskScore || b.linesCount - a.linesCount);
  }, [findings, files]);

  // Gesamte Metriken
  const totalFilesCount = fileMetrics.length;
  const criticalFilesCount = fileMetrics.filter(f => f.blockerCount > 0).length;
  const warningFilesCount = fileMetrics.filter(f => f.blockerCount === 0 && f.warningCount > 0).length;
  const cleanFilesCount = fileMetrics.filter(f => f.totalFindings === 0 || (f.blockerCount === 0 && f.warningCount === 0)).length;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5 shadow-sm">
      
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="p-2.5 bg-rose-50 text-rose-600 rounded-xl border border-rose-200">
            <Flame className="w-5 h-5" />
          </span>
          <div>
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              <span>Codebase Audit-Heatmap & Risiko-Treemap</span>
              <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                {totalFilesCount} Code-Dateien
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Visuelle Verteilung von Blocker-, Warnung- und Compliance-Dichten über alle Repository-Module.
            </p>
          </div>
        </div>

        {/* View Toggle: Treemap Grid vs Grouped Stacked Bar Chart */}
        <div className="flex items-center gap-2">
          {selectedFileFilter && (
            <button
              onClick={() => onSelectFileFilter && onSelectFileFilter(null)}
              className="px-2.5 py-1.5 bg-amber-50 text-amber-900 border border-amber-300 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
            >
              <span>Filter zurücksetzen ({selectedFileFilter.split('/').pop()})</span>
              <span className="font-black">✕</span>
            </button>
          )}

          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => setViewType('TREEMAP')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                viewType === 'TREEMAP'
                  ? 'bg-white text-indigo-700 shadow-2xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Treemap / Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewType('GROUPED_BAR')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                viewType === 'GROUPED_BAR'
                  ? 'bg-white text-indigo-700 shadow-2xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Gruppiertes Balkendiagramm</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-500">Analysierte Dateien</span>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-black text-slate-900">{totalFilesCount}</span>
            <span className="text-[11px] text-slate-500 font-mono">Module</span>
          </div>
        </div>

        <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-rose-700 flex items-center gap-1">
            <ShieldAlert className="w-3 h-3 text-rose-600" />
            <span>Kritische Dateien (Blocker)</span>
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-black text-rose-800">{criticalFilesCount}</span>
            <span className="text-[11px] font-bold text-rose-600">
              ({totalFilesCount > 0 ? Math.round((criticalFilesCount / totalFilesCount) * 100) : 0}%)
            </span>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-amber-700 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-amber-600" />
            <span>Warnungs-Hotspots</span>
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-black text-amber-800">{warningFilesCount}</span>
            <span className="text-[11px] text-amber-600 font-bold font-mono">Dateien</span>
          </div>
        </div>

        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-emerald-700 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Saubere / Konforme Dateien</span>
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-black text-emerald-800">{cleanFilesCount}</span>
            <span className="text-[11px] text-emerald-600 font-bold">
              ({totalFilesCount > 0 ? Math.round((cleanFilesCount / totalFilesCount) * 100) : 0}%)
            </span>
          </div>
        </div>
      </div>

      {/* VIEW TYPE 1: VISUELLE TREEMAP / HEATMAP GRID */}
      {viewType === 'TREEMAP' ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Klicken Sie auf einen Dateiblock, um die Befundliste auf diese Datei zu filtern:</span>
            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-600 inline-block"></span>
                <span>Blocker (Critical)</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block"></span>
                <span>Warnung (High)</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block"></span>
                <span>Konform / Clean</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 max-h-[420px] overflow-y-auto p-1">
            {fileMetrics.map(item => {
              const isSelected = selectedFileFilter === item.filePath;
              
              // Farbgebung nach Risikostufe
              let bgClass = 'bg-emerald-500/10 border-emerald-300 text-emerald-950 hover:bg-emerald-500/20';
              let badgeBg = 'bg-emerald-600 text-white';
              let statusText = '✓ Konform';

              if (item.blockerCount > 0) {
                bgClass = 'bg-rose-500/15 border-rose-400 text-rose-950 hover:bg-rose-500/25 ring-1 ring-rose-500/30';
                badgeBg = 'bg-rose-700 text-white';
                statusText = `${item.blockerCount} Blocker`;
              } else if (item.warningCount > 0) {
                bgClass = 'bg-amber-500/15 border-amber-400 text-amber-950 hover:bg-amber-500/25';
                badgeBg = 'bg-amber-600 text-white';
                statusText = `${item.warningCount} Warnungen`;
              }

              const fileName = item.filePath.split('/').pop() || item.filePath;
              const dirPath = item.filePath.split('/').slice(0, -1).join('/');

              return (
                <div
                  key={item.filePath}
                  onClick={() => {
                    if (onSelectFileFilter) {
                      onSelectFileFilter(isSelected ? null : item.filePath);
                    }
                  }}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2 min-h-[100px] relative overflow-hidden ${bgClass} ${
                    isSelected ? 'ring-2 ring-indigo-600 shadow-md scale-[1.02]' : ''
                  }`}
                  title={`${item.filePath} (${item.linesCount} Zeilen, Score: ${item.riskScore})`}
                >
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono font-bold text-slate-500 truncate block">
                      {dirPath || 'root'}
                    </span>
                    <h5 className="font-extrabold text-xs truncate text-slate-900" title={fileName}>
                      {fileName}
                    </h5>
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-bold border-t border-slate-200/60 pt-1.5">
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono ${badgeBg}`}>
                      {statusText}
                    </span>
                    <span className="font-mono text-slate-500">
                      {item.linesCount} LOC
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* VIEW TYPE 2: GRUPPIERTES GESTAPELTES BALKENDIAGRAMM */
        <div className="space-y-4">
          <div className="text-xs font-bold text-slate-700 flex items-center justify-between border-b border-slate-100 pb-2">
            <span>Verteilung der Befunde pro Datei (Gestapelter Schweregrad-Vergleich):</span>
            <span className="text-slate-500 font-mono text-[11px]">Top {Math.min(12, fileMetrics.length)} Dateien</span>
          </div>

          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {fileMetrics.slice(0, 12).map(item => {
              const maxVal = Math.max(1, item.totalFindings);
              const blockerPct = Math.round((item.blockerCount / maxVal) * 100);
              const warningPct = Math.round((item.warningCount / maxVal) * 100);
              const compliantPct = Math.round((item.compliantCount / maxVal) * 100);

              return (
                <div key={item.filePath} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <button
                      onClick={() => onSelectFileFilter && onSelectFileFilter(item.filePath)}
                      className="font-mono font-bold text-slate-800 hover:text-indigo-600 truncate max-w-[320px] cursor-pointer"
                    >
                      📁 {item.filePath}
                    </button>
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      {item.blockerCount > 0 && <span className="text-rose-600 font-black">{item.blockerCount} Blocker</span>}
                      {item.warningCount > 0 && <span className="text-amber-600 font-bold">{item.warningCount} Warnungen</span>}
                      {item.compliantCount > 0 && <span className="text-emerald-600 font-bold">{item.compliantCount} Konform</span>}
                      {item.totalFindings === 0 && <span className="text-emerald-600 font-bold">100% Saubere Datei</span>}
                    </div>
                  </div>

                  {/* Gestapelter Balken */}
                  <div className="h-4 w-full bg-slate-100 rounded-lg overflow-hidden flex shadow-2xs border border-slate-200">
                    {item.blockerCount > 0 && (
                      <div
                        style={{ width: `${blockerPct}%` }}
                        className="bg-rose-600 h-full transition-all"
                        title={`${item.blockerCount} Blocker (${blockerPct}%)`}
                      />
                    )}
                    {item.warningCount > 0 && (
                      <div
                        style={{ width: `${warningPct}%` }}
                        className="bg-amber-500 h-full transition-all"
                        title={`${item.warningCount} Warnungen (${warningPct}%)`}
                      />
                    )}
                    {(item.compliantCount > 0 || item.totalFindings === 0) && (
                      <div
                        style={{ width: `${item.totalFindings === 0 ? 100 : compliantPct}%` }}
                        className="bg-emerald-500 h-full transition-all"
                        title="Konform / Pass"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};

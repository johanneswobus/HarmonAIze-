import React, { useState } from 'react';
import { 
  Check, 
  Copy, 
  Sparkles, 
  XCircle, 
  CheckCircle2, 
  Code2, 
  FileCode2, 
  ShieldCheck, 
  Maximize2, 
  Minimize2, 
  Columns, 
  Rows,
  Clock,
  ArrowRight
} from 'lucide-react';
import { CodeAuditFinding } from '../types';

interface CodeDiffViewerProps {
  finding: CodeAuditFinding;
  onJumpToCode?: (filePath: string, lineStart?: number) => void;
}

export const CodeDiffViewer: React.FC<CodeDiffViewerProps> = ({ finding, onJumpToCode }) => {
  const [viewMode, setViewMode] = useState<'SPLIT' | 'UNIFIED'>('SPLIT');
  const [copiedFix, setCopiedFix] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const diff = finding.remediationCodeDiff;

  const handleCopyFix = () => {
    if (!diff?.hardenedCode) return;
    navigator.clipboard.writeText(diff.hardenedCode);
    setCopiedFix(true);
    setTimeout(() => setCopiedFix(false), 2500);
  };

  if (!diff) {
    return (
      <div className="p-8 bg-slate-50 border border-slate-200 rounded-2xl text-center space-y-3">
        <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
        <h4 className="font-extrabold text-slate-800 text-sm">Kein Quellcode-Diff erforderlich</h4>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Dieser Befund ({finding.title}) erfordert organisatorische Maßnahmen oder Prozesseinstellungen.
        </p>
      </div>
    );
  }

  const vulnLines = diff.vulnerableCode.split('\n');
  const hardLines = diff.hardenedCode.split('\n');

  return (
    <div className={`bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-lg transition-all flex flex-col ${
      isFullscreen ? 'fixed inset-4 z-50 bg-slate-950 border-2 border-indigo-500 shadow-2xl' : ''
    }`}>
      
      {/* Top Header Controls Bar */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="p-1.5 bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-lg">
            <Code2 className="w-4 h-4" />
          </span>
          <div>
            <h4 className="font-bold text-xs text-slate-100 flex items-center gap-2">
              <span>Code-Diff Secure Fix</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-amber-400 font-bold uppercase">
                {diff.language || 'TypeScript'}
              </span>
            </h4>
            <p className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5">
              <span>📁 {finding.codeEvidence.filePath}</span>
              {finding.codeEvidence.lineStart && (
                <span className="text-slate-500">• Zeile {finding.codeEvidence.lineStart}</span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Mode Switch: Split vs Unified */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-1 text-[11px]">
            <button
              type="button"
              onClick={() => setViewMode('SPLIT')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all flex items-center gap-1 cursor-pointer ${
                viewMode === 'SPLIT' 
                  ? 'bg-indigo-600 text-white shadow-2xs' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Nebeneinander (Side-by-Side Split View)"
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Nebeneinander</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('UNIFIED')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all flex items-center gap-1 cursor-pointer ${
                viewMode === 'UNIFIED' 
                  ? 'bg-indigo-600 text-white shadow-2xs' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Kombinierter Unified Diff View"
            >
              <Rows className="w-3.5 h-3.5" />
              <span>Kombiniert</span>
            </button>
          </div>

          {/* Copy Fix Code Button */}
          <button
            type="button"
            onClick={handleCopyFix}
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
              copiedFix
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
            }`}
          >
            {copiedFix ? (
              <>
                <Check className="w-4 h-4" />
                <span>Fix-Code kopiert!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Secure-Fix kopieren</span>
              </>
            )}
          </button>

          {/* Jump to File Button */}
          {onJumpToCode && finding.codeEvidence.filePath && (
            <button
              type="button"
              onClick={() => onJumpToCode(finding.codeEvidence.filePath, finding.codeEvidence.lineStart)}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer border border-slate-700"
              title="Im Code Explorer öffnen"
            >
              <FileCode2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Im Code öffnen</span>
            </button>
          )}

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all border border-slate-700 cursor-pointer"
            title={isFullscreen ? 'Vollbild beenden' : 'Vollbild'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Diff Content Container */}
      <div className="p-4 flex-1 overflow-auto space-y-4">

        {/* View Mode 1: Split Screen Side-by-Side */}
        {viewMode === 'SPLIT' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            
            {/* Left Column: Vulnerable Code */}
            <div className="space-y-1.5 flex flex-col">
              <div className="flex items-center justify-between text-xs font-bold text-rose-400 px-1">
                <span className="flex items-center gap-1.5">
                  <XCircle className="w-4 h-4 text-rose-500" />
                  <span>Verwundbarer Quellcode (Ist-Zustand):</span>
                </span>
                <span className="text-[10px] font-mono bg-rose-950/80 text-rose-300 border border-rose-800 px-2 py-0.5 rounded">
                  {vulnLines.length} Zeilen
                </span>
              </div>
              <div className="bg-rose-950/40 border border-rose-900/80 rounded-xl overflow-hidden font-mono text-xs text-rose-200 flex-1 min-h-[160px]">
                <table className="w-full border-collapse">
                  <tbody>
                    {vulnLines.map((line, idx) => (
                      <tr key={idx} className="hover:bg-rose-900/30">
                        <td className="w-10 select-none py-1 px-2 text-right text-[10px] font-mono text-rose-600/80 border-r border-rose-900/60 bg-rose-950/80">
                          {idx + 1}
                        </td>
                        <td className="w-6 select-none py-1 text-center font-bold text-rose-500 bg-rose-950/60">
                          -
                        </td>
                        <td className="py-1 px-3 whitespace-pre overflow-x-auto leading-relaxed">
                          <code>{line}</code>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Column: Hardened Code */}
            <div className="space-y-1.5 flex flex-col">
              <div className="flex items-center justify-between text-xs font-bold text-emerald-400 px-1">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Gehärteter Secure-Fix (Soll-Zustand):</span>
                </span>
                <span className="text-[10px] font-mono bg-emerald-950/80 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded">
                  {hardLines.length} Zeilen
                </span>
              </div>
              <div className="bg-emerald-950/40 border-2 border-emerald-500/60 rounded-xl overflow-hidden font-mono text-xs text-emerald-200 flex-1 min-h-[160px] shadow-inner">
                <table className="w-full border-collapse">
                  <tbody>
                    {hardLines.map((line, idx) => (
                      <tr key={idx} className="hover:bg-emerald-900/30">
                        <td className="w-10 select-none py-1 px-2 text-right text-[10px] font-mono text-emerald-600/80 border-r border-emerald-900/60 bg-emerald-950/80">
                          {idx + 1}
                        </td>
                        <td className="w-6 select-none py-1 text-center font-bold text-emerald-400 bg-emerald-950/60">
                          +
                        </td>
                        <td className="py-1 px-3 whitespace-pre overflow-x-auto leading-relaxed">
                          <code>{line}</code>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        ) : (
          /* View Mode 2: Unified Diff View */
          <div className="space-y-2">
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden font-mono text-xs">
              <table className="w-full border-collapse">
                <tbody>
                  {/* Vulnerable Section */}
                  {vulnLines.map((line, idx) => (
                    <tr key={`v-${idx}`} className="bg-rose-950/50 text-rose-200 border-b border-rose-950">
                      <td className="w-10 select-none py-1 px-2 text-right text-[10px] text-rose-500 border-r border-rose-900/60 bg-rose-950">
                        {idx + 1}
                      </td>
                      <td className="w-6 select-none py-1 text-center font-bold text-rose-500 bg-rose-950/80">
                        -
                      </td>
                      <td className="py-1 px-3 whitespace-pre overflow-x-auto">
                        <code>{line}</code>
                      </td>
                    </tr>
                  ))}
                  {/* Hardened Section */}
                  {hardLines.map((line, idx) => (
                    <tr key={`h-${idx}`} className="bg-emerald-950/50 text-emerald-200 border-b border-emerald-950">
                      <td className="w-10 select-none py-1 px-2 text-right text-[10px] text-emerald-500 border-r border-emerald-900/60 bg-emerald-950">
                        {idx + 1}
                      </td>
                      <td className="w-6 select-none py-1 text-center font-bold text-emerald-400 bg-emerald-950/80">
                        +
                      </td>
                      <td className="py-1 px-3 whitespace-pre overflow-x-auto">
                        <code>{line}</code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Patch Rationale & TOM Specification Box */}
        <div className="p-4 bg-emerald-950/60 border border-emerald-500/40 rounded-xl text-xs space-y-2 text-emerald-100">
          <div className="flex items-center justify-between border-b border-emerald-800/80 pb-2">
            <span className="font-extrabold flex items-center gap-1.5 text-emerald-300">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Sicherheits-Begründung & Behebungsnachweis (Patch Rationale):</span>
            </span>
            {finding.estimatedFixTime && (
              <span className="text-[11px] font-mono font-bold text-amber-300 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Aufwand: ~{finding.estimatedFixTime}</span>
              </span>
            )}
          </div>
          <p className="text-emerald-100/90 leading-relaxed">
            {diff.explanation}
          </p>
        </div>

      </div>

    </div>
  );
};

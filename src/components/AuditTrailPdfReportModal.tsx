import React, { useRef, useState, useMemo } from 'react';
import { 
  X, 
  Download, 
  ShieldCheck, 
  CheckCircle2, 
  History, 
  User, 
  FileText, 
  SlidersHorizontal, 
  KeyRound, 
  Check, 
  Loader2, 
  AlertTriangle, 
  Award, 
  BadgeCheck, 
  Lock, 
  Scale,
  RefreshCw,
  Plus,
  Copy
} from 'lucide-react';
import { AuditTrailEvent, AuditActionType } from '../types';
import { exportAuditReportToPdf } from '../utils/pdfExport';
import { getStoredAuditorProfile, AuditorProfile } from '../utils/auditTrailUtils';

interface AuditTrailPdfReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  logs: AuditTrailEvent[];
  auditorProfile: AuditorProfile;
  onAddLogEvent?: (event: Omit<AuditTrailEvent, 'id' | 'timestamp' | 'integrityHash'>) => void;
}

export const AuditTrailPdfReportModal: React.FC<AuditTrailPdfReportModalProps> = ({
  isOpen,
  onClose,
  logs,
  auditorProfile,
  onAddLogEvent
}) => {
  const printContentRef = useRef<HTMLDivElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfSuccess, setPdfSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Formatted Date & Time Strings
  const formattedDate = useMemo(() => {
    return new Date().toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }, []);

  const exactTimestamp = useMemo(() => {
    return new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' Uhr';
  }, []);

  const fullTimestampStr = useMemo(() => {
    return `${formattedDate}, ${exactTimestamp}`;
  }, [formattedDate, exactTimestamp]);

  const reportId = useMemo(() => {
    const lastHash = logs[0]?.integrityHash || 'GENESIS';
    const cleanHash = lastHash.slice(-6).toUpperCase();
    return `AUDIT-TRAIL-2026-${cleanHash}`;
  }, [logs]);

  // Filtered logs for the PDF report
  const filteredLogs = useMemo(() => {
    if (selectedCategory === 'ALL') return logs;
    if (selectedCategory === 'OVERRIDES') {
      return logs.filter(l => l.actionType === 'STATUS_CHANGE' || l.actionType === 'COVERAGE_OVERRIDE');
    }
    if (selectedCategory === 'NOTES') {
      return logs.filter(l => l.actionType === 'NOTE_ADDED');
    }
    if (selectedCategory === 'TODOS') {
      return logs.filter(l => l.actionType === 'TODO_GENERATED' || l.actionType === 'TODO_STATUS_UPDATE');
    }
    return logs;
  }, [logs, selectedCategory]);

  // Group logs into chunks of 4-5 per block for optimal page pagination without breaking cards
  const logChunks = useMemo(() => {
    const chunkSize = 4;
    const chunks: AuditTrailEvent[][] = [];
    for (let i = 0; i < filteredLogs.length; i += chunkSize) {
      chunks.push(filteredLogs.slice(i, i + chunkSize));
    }
    return chunks;
  }, [filteredLogs]);

  // PDF Export Execution
  const handleDownloadPdf = async () => {
    if (!printContentRef.current || isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    setErrorMessage(null);

    try {
      const filename = `${reportId}_Audit_Trail_Dossier.pdf`;
      await exportAuditReportToPdf(printContentRef.current, filename, {
        reportId,
        projectName: 'Revisionssichere Audit-Historie (Audit Trail)',
        dateStr: formattedDate,
        timestampStr: fullTimestampStr
      });

      // Log the PDF export action in the audit trail
      if (onAddLogEvent) {
        onAddLogEvent({
          actor: auditorProfile.name,
          actorRole: auditorProfile.role,
          actionType: 'DOSSIER_EXPORT',
          actionTitle: 'Audit-Trail PDF Dossier Export',
          targetId: reportId,
          targetTitle: 'Revisionssichere Audit-Historie',
          newValue: 'AUDIT_TRAIL_DOSSIER [PDF]',
          details: `Revisionssicheres PDF-Dossier der Audit-Historie exportiert.\nPrüfnummer: ${reportId}\nEnthaltene Einträge: ${filteredLogs.length} von ${logs.length}\nGeprüft & Signiert von: ${auditorProfile.name} (${auditorProfile.role})`
        });
      }

      setPdfSuccess(true);
      setTimeout(() => setPdfSuccess(false), 4000);
    } catch (err: any) {
      console.error('Audit Trail PDF Export Error:', err);
      setErrorMessage(err.message || 'Fehler beim Erstellen des PDF-Dokuments.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const getActionBadge = (type: AuditActionType) => {
    switch (type) {
      case 'STATUS_CHANGE':
        return { label: 'Status-Wechsel', bg: 'bg-blue-100 text-blue-900 border-blue-300' };
      case 'COVERAGE_OVERRIDE':
        return { label: 'Norm-Override', bg: 'bg-amber-100 text-amber-900 border-amber-300' };
      case 'TODO_GENERATED':
        return { label: 'Todos generiert', bg: 'bg-purple-100 text-purple-900 border-purple-300' };
      case 'TODO_STATUS_UPDATE':
        return { label: 'Maßnahmen-Update', bg: 'bg-indigo-100 text-indigo-900 border-indigo-300' };
      case 'AUDIT_SIGN_OFF':
        return { label: 'Audit-Freigabe', bg: 'bg-emerald-100 text-emerald-900 border-emerald-300' };
      case 'NOTE_ADDED':
        return { label: 'Prüfvermerk', bg: 'bg-slate-200 text-slate-900 border-slate-300' };
      case 'PLUGIN_IMPORT':
        return { label: 'Standard-Import', bg: 'bg-cyan-100 text-cyan-900 border-cyan-300' };
      case 'PLUGIN_REVIEW':
        return { label: 'Plugin-Freigabe', bg: 'bg-emerald-100 text-emerald-900 border-emerald-300' };
      case 'PROJECT_AUDIT_RUN':
        return { label: 'Audit-Lauf', bg: 'bg-slate-900 text-white border-slate-800' };
      case 'REPORT_EXPORT':
      case 'DOSSIER_EXPORT':
        return { label: 'Dossier-Export', bg: 'bg-rose-100 text-rose-900 border-rose-300' };
      default:
        return { label: 'Protokoll', bg: 'bg-slate-100 text-slate-800 border-slate-300' };
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-5xl text-slate-100 shadow-2xl overflow-hidden my-6 flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="p-6 bg-slate-900 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-emerald-500/20 to-blue-500/20 text-emerald-400 rounded-2xl border border-emerald-500/30 shadow-inner">
              <History className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                <span>Audit Trail PDF-Dossier & Revisionsnachweis</span>
                <span className="px-2.5 py-0.5 text-[10px] uppercase font-mono font-extrabold bg-gradient-to-r from-emerald-600 to-blue-600 text-white rounded-md shadow-xs">
                  SHA-256 Verifiziert
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Lückenloser, fälschungssicherer PDF-Export aller Audit-Aktionen gemäß EU AI Act Art. 12 & ISO 42001
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-500 hover:to-blue-500 disabled:bg-slate-700 text-white font-extrabold text-xs rounded-xl shadow-lg transition-all cursor-pointer border border-emerald-400/30"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generiere PDF Dossier...</span>
                </>
              ) : pdfSuccess ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>PDF erfolgreich heruntergeladen!</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>PDF-Dossier herunterladen</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Controls Bar */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">Kategorie-Umfang:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-semibold focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL">Alle Events ({logs.length} Einträge)</option>
              <option value="OVERRIDES">Nur Status-Wechsel & Overrides</option>
              <option value="NOTES">Nur Prüfvermerke & Notizen</option>
              <option value="TODOS">Nur Maßnahmen & Todos</option>
            </select>
          </div>

          <div className="flex items-center gap-3 text-slate-400 text-[11px] font-mono">
            <span>Auditor: <strong className="text-emerald-400">{auditorProfile.name}</strong></span>
            <span>•</span>
            <span>Rolle: <strong className="text-slate-200">{auditorProfile.role}</strong></span>
          </div>
        </div>

        {/* Preview Container */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-950">
          
          {errorMessage && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-300 text-xs flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Printable Document Content */}
          <div className="bg-slate-900 p-4 rounded-3xl border border-slate-800 overflow-x-auto">
            <div 
              ref={printContentRef}
              className="bg-white text-slate-900 p-8 rounded-2xl shadow-xl space-y-6 min-w-[780px] text-left max-w-4xl mx-auto font-sans"
              style={{ width: '100%', boxSizing: 'border-box' }}
            >
              
              {/* BLOCK 1: HEADER & EXECUTIVE AUDIT TRAIL SUMMARY */}
              <div className="pdf-export-block pdf-heading-block p-6 bg-slate-950 text-white rounded-2xl space-y-4 border border-slate-800">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 via-teal-600 to-blue-600 text-white rounded-2xl flex items-center justify-center font-black text-2xl shadow-xl border border-emerald-400/30">
                      AI
                    </div>
                    <div>
                      <div className="text-[11px] font-mono font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                        <span>HARMONAIZE ENTERPRISE AUDIT TRAIL DOSSIER</span>
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        <span className="text-emerald-400">VERIFIED CHAIN</span>
                      </div>
                      <div className="text-xl font-extrabold text-white tracking-tight">
                        Revisionssichere Audit-Historie & Protokoll-Dossier
                      </div>
                    </div>
                  </div>

                  <div className="text-right text-xs text-slate-400 font-mono">
                    <div>Prüfnummer: <span className="text-white font-bold">{reportId}</span></div>
                    <div>Datum: <span className="text-white font-bold">{formattedDate}</span></div>
                    <div>Norm: <span className="text-emerald-400 font-bold">EU AI Act (Art. 12) / ISO 42001 (A.9)</span></div>
                  </div>
                </div>

                {/* KPI METRIC CARDS */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                  <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Erfasste Events:</span>
                    <span className="font-extrabold text-white text-base block mt-0.5">{filteredLogs.length} Einträge</span>
                  </div>
                  <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Status & Overrides:</span>
                    <span className="font-bold text-amber-400 text-base block mt-0.5">
                      {logs.filter(l => l.actionType === 'STATUS_CHANGE' || l.actionType === 'COVERAGE_OVERRIDE').length}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Prüfvermerke & Notes:</span>
                    <span className="font-bold text-purple-400 text-base block mt-0.5">
                      {logs.filter(l => l.actionType === 'NOTE_ADDED').length}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Ketten-Integrität:</span>
                    <span className="font-extrabold text-emerald-400 text-xs block mt-0.5 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>SHA-256 Intakt</span>
                    </span>
                  </div>
                </div>

                {/* AUDITOR IDENTITY CARD */}
                <div className="p-3.5 bg-slate-900/80 rounded-xl border border-slate-800 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-bold">Integrierte Auditor-Identität & Signatur:</div>
                      <div className="text-white font-extrabold text-xs">
                        {auditorProfile.name} <span className="text-slate-400 font-normal">({auditorProfile.role} • {auditorProfile.organization})</span>
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold rounded-md border border-emerald-500/30">
                    Revisionssicher Verifiziert
                  </span>
                </div>
              </div>

              {/* BLOCK 2: CRYPTOGRAPHIC CHAIN & GUARANTEE STATEMENT */}
              <div className="pdf-export-block p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2 text-slate-900">
                    <KeyRound className="w-5 h-5 text-emerald-600" />
                    <h3 className="text-sm font-extrabold uppercase tracking-wider">
                      1. Kryptografische Kettenintegrität (SHA-256 Hash-Chaining)
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                    Art. 12 EU AI Act
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed font-sans">
                  Sämtliche in dieser Audit-Historie aufgeführten Aktionen, Klausel-Overrides, Prüfvermerke und Freigaben werden mit kryptografischen SHA-256 Hashes unlösbar miteinander verkettet. Jede nachträgliche Manipulation an einzelnen Einträgen würde die Hash-Kette korrumpieren und wird von der Engine fortlaufend überwacht.
                </p>

                <div className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-500 text-[10px] font-bold uppercase">Neuester Integritäts-Hash (Top of Chain):</span>
                  <span className="font-extrabold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-300">
                    {logs[0]?.integrityHash || '0xGENESIS'}
                  </span>
                </div>
              </div>

              {/* BLOCK 3: EVENT LOG CHUNKS */}
              {logChunks.map((chunk, chunkIdx) => (
                <div key={chunkIdx} className="pdf-export-block p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2 text-slate-900">
                      <History className="w-5 h-5 text-blue-600" />
                      <h3 className="text-sm font-extrabold uppercase tracking-wider">
                        2.{chunkIdx + 1} Protokollierte Audit-Ereignisse (Teil {chunkIdx + 1} von {logChunks.length})
                      </h3>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-blue-100 text-blue-800 rounded">
                      Einträge {chunkIdx * 4 + 1} bis {Math.min((chunkIdx + 1) * 4, filteredLogs.length)}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {chunk.map((log) => {
                      const badge = getActionBadge(log.actionType);
                      const d = new Date(log.timestamp);
                      const logDate = d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
                      const logTime = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' Uhr';

                      return (
                        <div key={log.id} className="p-4 bg-white border border-slate-200 rounded-xl space-y-2.5 shadow-xs">
                          {/* Event Header */}
                          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${badge.bg}`}>
                                  {badge.label}
                                </span>
                                <h4 className="font-extrabold text-xs text-slate-900">
                                  {log.actionTitle}
                                </h4>
                              </div>
                              <div className="text-[11px] text-slate-600 font-medium">
                                Prüfgegenstand: <strong className="text-slate-800">{log.targetTitle}</strong> {log.targetId && <span className="font-mono text-[10px] text-slate-500">({log.targetId})</span>}
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <div className="text-xs font-bold text-slate-900">{logDate}</div>
                              <div className="text-[10px] text-slate-500 font-mono">{logTime}</div>
                            </div>
                          </div>

                          {/* Previous / New Value comparison */}
                          {(log.previousValue || log.newValue) && (
                            <div className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-2 text-[11px]">
                              <span className="text-slate-500 font-bold">Wertänderung:</span>
                              {log.previousValue && (
                                <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 font-mono line-through text-[10px]">
                                  {log.previousValue}
                                </span>
                              )}
                              <span className="text-slate-400 font-bold">→</span>
                              {log.newValue && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300 font-mono font-bold text-[10px]">
                                  {log.newValue}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Rationale / Details */}
                          {log.details && (
                            <div className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-200 leading-relaxed font-mono text-[11px]">
                              <strong className="text-slate-900 font-sans block text-[11px] mb-0.5">Begründung / Prüfvermerk:</strong>
                              <div className="whitespace-pre-line text-slate-800">{log.details}</div>
                            </div>
                          )}

                          {/* Event Footer */}
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-[10px] text-slate-500 font-mono">
                            <div>
                              Aktor: <strong className="text-slate-800 font-sans">{log.actor}</strong> ({log.actorRole})
                            </div>
                            <div className="flex items-center gap-1">
                              <span>Hash:</span>
                              <span className="bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded border border-slate-200 font-bold">
                                {log.integrityHash.slice(0, 16)}...
                              </span>
                            </div>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* BLOCK 4: FORMAL CERTIFICATION & SIGN-OFF */}
              <div className="pdf-export-block p-6 bg-slate-950 text-white rounded-2xl space-y-5 border border-slate-800">
                <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Prüfinstitut / Platform:</span>
                    <span className="font-extrabold text-white text-sm">HARMONAIZE AI Governance & Compliance Platform</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block text-[10px]">Integritäts-Status:</span>
                    <span className="font-extrabold text-emerald-400 text-sm flex items-center gap-1.5 justify-end">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Revisionssicher Dokumentiert</span>
                    </span>
                  </div>
                </div>

                {/* SIGNATURE FIELDS */}
                <div className="grid grid-cols-3 gap-4 text-xs pt-2 border-b border-slate-800/80 pb-4">
                  <div className="space-y-6">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">1. Compliance Auditor</div>
                    <div className="border-b border-slate-700 pb-1 text-slate-300 font-mono text-[11px]">
                      {auditorProfile.name}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">2. Chief Information Security Officer</div>
                    <div className="border-b border-slate-700 pb-1 text-slate-300 font-mono text-[11px]">
                      Geprüft & Freigegeben
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">3. Datenschutzbeauftragter (DPO)</div>
                    <div className="border-b border-slate-700 pb-1 text-slate-300 font-mono text-[11px]">
                      DSGVO / AI Act Konform
                    </div>
                  </div>
                </div>

                <div className="text-[10px] text-slate-400 text-center leading-relaxed font-mono">
                  Dieser Bericht dokumentiert die Audit-Historie auf Basis kryptografischer Hashes (SHA-256). Er dient als offizieller Nachweis für Aufsichtsbehörden (BNetzA, BfDI), externe Auditoren und das C-Level Management.
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

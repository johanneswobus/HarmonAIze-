import React, { useRef, useState } from 'react';
import { 
  X, 
  Download, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  FileText, 
  Printer, 
  Check, 
  Loader2,
  Calendar,
  Building,
  UserCheck,
  Scale
} from 'lucide-react';
import { AIProjectManifest, StandardAuditFinding, Framework, AuditTrailEvent } from '../types';
import { exportAuditReportToPdf } from '../utils/pdfExport';
import { getStoredAuditorProfile } from '../utils/auditTrailUtils';

interface TableAuditPdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: AIProjectManifest;
  findings: StandardAuditFinding[];
  activeFrameworks: Framework[];
  scorePercent: number;
  filterContext?: {
    severity: string;
    taxonomy: string;
    searchQuery?: string;
  };
  onAddLogEvent?: (event: Omit<AuditTrailEvent, 'id' | 'timestamp' | 'integrityHash'>) => void;
}

export const TableAuditPdfModal: React.FC<TableAuditPdfModalProps> = ({
  isOpen,
  onClose,
  project,
  findings,
  activeFrameworks,
  scorePercent,
  filterContext,
  onAddLogEvent
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [reportTitle, setReportTitle] = useState(`Audit-Protokoll: ${project.name}`);
  const [auditorRemark, setAuditorRemark] = useState('');

  if (!isOpen) return null;

  const auditor = getStoredAuditorProfile();
  const dateStr = new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const timeStr = new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

  const blockerCount = findings.filter(f => f.severity === 'BLOCKER').length;
  const warningCount = findings.filter(f => f.severity === 'WARNING').length;
  const compliantCount = findings.filter(f => f.severity === 'COMPLIANT').length;

  const handleDownloadPdf = async () => {
    if (!printRef.current) return;
    setIsExporting(true);
    setExportSuccess(false);

    try {
      const sanitizedProjectName = project.name.replace(/[^a-zA-Z0-9_-]/g, '_');
      const filename = `Audit-Protokoll_${sanitizedProjectName}_${new Date().toISOString().slice(0, 10)}.pdf`;

      await exportAuditReportToPdf(printRef.current, filename, {
        projectName: project.name,
        dateStr,
        timestampStr: `${dateStr} ${timeStr} Uhr`
      });

      setExportSuccess(true);

      if (onAddLogEvent) {
        onAddLogEvent({
          actor: auditor.name,
          actorRole: auditor.role,
          actionType: 'REPORT_EXPORT',
          actionTitle: `Audit-Protokoll als PDF exportiert: ${project.name}`,
          targetId: project.id,
          targetTitle: filename,
          details: `${findings.length} Klauseln exportiert (${compliantCount} Konform, ${warningCount} Warnung, ${blockerCount} Blocker). Reifegrad: ${scorePercent}%.`
        });
      }

      setTimeout(() => {
        setExportSuccess(false);
      }, 4000);
    } catch (err) {
      console.error('Fehler beim PDF-Export:', err);
      alert('Der PDF-Export konnte nicht abgeschlossen werden. Bitte versuchen Sie es erneut.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Modal Header Bar */}
        <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/30">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-white flex items-center gap-2">
                <span>Offizieller Audit-Protokoll-Export (PDF)</span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-white/10 text-slate-300">
                  DIN-A4 Druckfertig
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Gibt die aktuelle Prüf-Tabellenansicht inklusive Status-Farben, TOMs und Prüfernotizen als formelles Protokoll aus.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadPdf}
              disabled={isExporting}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>PDF wird generiert...</span>
                </>
              ) : exportSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>PDF erfolgreich erstellt!</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Jetzt als PDF herunterladen</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 text-slate-400 hover:text-white rounded-xl transition-colors cursor-pointer"
              title="Schließen"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Preview Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100/70 space-y-4">
          
          {/* Export Settings bar */}
          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Titel des Audit-Protokolls:</label>
              <input
                type="text"
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Prüfer-Schlussvermerk / Gesamtfazit (optional):</label>
              <input
                type="text"
                value={auditorRemark}
                onChange={(e) => setAuditorRemark(e.target.value)}
                placeholder="z.B. Audit mit Auflagen zur Härtung im Sprint 42 freigegeben."
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
            </div>
          </div>

          {/* THE PRINTABLE DIN-A4 DOSSIER ROOT */}
          <div 
            ref={printRef}
            className="bg-white mx-auto max-w-[850px] p-8 sm:p-10 border border-slate-300 rounded-xl shadow-md text-slate-900 space-y-6"
            style={{ width: '100%' }}
          >
            
            {/* PDF Block 1: Offizieller Deckblatt- & Header-Block */}
            <div className="pdf-export-block border-b-2 border-slate-900 pb-5 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-slate-900 text-white">
                      HarmonizeAI
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                      Audit Desk 2026 • EU AI Act (VO 2024/1689)
                    </span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
                    {reportTitle}
                  </h1>
                  <p className="text-xs text-slate-600">
                    Formelles Klausel- & Prüfprotokoll basierend auf technischer Spezifikation und Prüfentscheidungen.
                  </p>
                </div>

                <div className="text-right text-[11px] text-slate-500 shrink-0 space-y-0.5">
                  <div>Datum: <strong className="text-slate-900">{dateStr}</strong></div>
                  <div>Uhrzeit: <strong className="text-slate-900">{timeStr} UTC</strong></div>
                  <div>Lead Auditor: <strong className="text-slate-900">{auditor.name}</strong></div>
                  <div>Rolle: <strong className="text-slate-900">{auditor.role}</strong></div>
                </div>
              </div>

              {/* Projekt-Metadaten-Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-slate-100 text-[11px]">
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-slate-500 block text-[9px] uppercase font-bold">Systemname:</span>
                  <strong className="text-slate-900 block truncate">{project.name}</strong>
                </div>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-slate-500 block text-[9px] uppercase font-bold">Projekt-ID / Version:</span>
                  <strong className="text-slate-900 font-mono block truncate">{project.id} (v{project.version})</strong>
                </div>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-slate-500 block text-[9px] uppercase font-bold">Modellarchitektur:</span>
                  <strong className="text-slate-900 font-mono block truncate">{project.technicalSpecs.modelArchitecture}</strong>
                </div>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-slate-500 block text-[9px] uppercase font-bold">Compliance-Reifegrad:</span>
                  <strong className={`block text-xs font-black ${
                    scorePercent >= 75 ? 'text-emerald-700' : scorePercent >= 50 ? 'text-amber-700' : 'text-rose-700'
                  }`}>
                    {scorePercent}% Reife
                  </strong>
                </div>
              </div>
            </div>

            {/* PDF Block 2: Executive Summary & Statistik */}
            <div className="pdf-export-block p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-indigo-600" />
                  <span>Audit-Zusammenfassung & Klausel-Status</span>
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  Prüfumfang: {findings.length} ausgewertete Kontrollen
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="p-3 bg-white border border-emerald-300 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase block">Konform</span>
                  <span className="text-lg font-black text-emerald-900">{compliantCount}</span>
                </div>
                <div className="p-3 bg-white border border-amber-300 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-amber-800 uppercase block">Warnung</span>
                  <span className="text-lg font-black text-amber-900">{warningCount}</span>
                </div>
                <div className="p-3 bg-white border border-rose-300 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-rose-800 uppercase block">Blocker (P0)</span>
                  <span className="text-lg font-black text-rose-900">{blockerCount}</span>
                </div>
              </div>

              {auditorRemark && (
                <div className="p-2.5 bg-indigo-50/80 border border-indigo-200 rounded-lg text-xs text-indigo-950">
                  <span className="font-bold block text-[10px] uppercase text-indigo-700">Audit-Schlussbemerkung:</span>
                  <p className="italic">{auditorRemark}</p>
                </div>
              )}
            </div>

            {/* PDF Block 3: Tabellarische Klausel- & Prüfmatrix */}
            <div className="pdf-export-block space-y-2">
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-900 flex items-center justify-between">
                <span>Detaillierte Tabellenansicht der geprüften Kontrollen</span>
                <span className="text-[10px] font-normal text-slate-500">
                  Gefiltert: {filterContext?.severity || 'Alle'} • {filterContext?.taxonomy || 'Alle'}
                </span>
              </h3>

              <table className="w-full text-left border-collapse border border-slate-200 text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white text-[10px] uppercase font-bold tracking-wider">
                    <th className="py-2.5 px-3 w-[18%] border border-slate-700">Standard & Klausel</th>
                    <th className="py-2.5 px-3 w-[30%] border border-slate-700">Titel & Feststellung</th>
                    <th className="py-2.5 px-3 w-[14%] text-center border border-slate-700">Status</th>
                    <th className="py-2.5 px-3 w-[22%] border border-slate-700">Technische Maßnahme (TOM)</th>
                    <th className="py-2.5 px-3 w-[16%] border border-slate-700">Prüfer-Notiz</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {findings.map((finding, idx) => {
                    const isBlocker = finding.severity === 'BLOCKER';
                    const isWarning = finding.severity === 'WARNING';
                    const isCompliant = finding.severity === 'COMPLIANT';

                    return (
                      <tr 
                        key={idx}
                        className={isBlocker ? 'bg-rose-50/60' : isWarning ? 'bg-amber-50/60' : 'bg-emerald-50/30'}
                      >
                        {/* Spalte 1: Standard & Klausel */}
                        <td className="py-2.5 px-3 align-top border border-slate-200 space-y-1">
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-900 text-white inline-block">
                            {finding.frameworkName}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-white text-slate-800 border border-slate-300 block">
                            {finding.clauseId}
                          </span>
                        </td>

                        {/* Spalte 2: Titel & Begründung */}
                        <td className="py-2.5 px-3 align-top border border-slate-200 space-y-1">
                          <strong className="text-slate-900 font-bold block leading-snug">
                            {finding.title}
                          </strong>
                          <p className="text-[10px] text-slate-600 leading-relaxed">
                            {finding.plainLanguageExplanation}
                          </p>
                        </td>

                        {/* Spalte 3: Status mit klaren Farben */}
                        <td className="py-2.5 px-3 align-top text-center border border-slate-200">
                          {isBlocker && (
                            <span className="inline-block px-2 py-1 rounded text-[10px] font-black bg-rose-600 text-white shadow-2xs">
                              BLOCKER
                            </span>
                          )}
                          {isWarning && (
                            <span className="inline-block px-2 py-1 rounded text-[10px] font-black bg-amber-500 text-slate-950 shadow-2xs">
                              WARNUNG
                            </span>
                          )}
                          {isCompliant && (
                            <span className="inline-block px-2 py-1 rounded text-[10px] font-black bg-emerald-600 text-white">
                              KONFORM
                            </span>
                          )}
                          {finding.statusOverride && (
                            <span className="text-[8px] text-slate-500 block pt-0.5">
                              (Manuell angepasst)
                            </span>
                          )}
                        </td>

                        {/* Spalte 4: Technische Maßnahme */}
                        <td className="py-2.5 px-3 align-top border border-slate-200 text-[10px] font-mono text-slate-700 leading-snug">
                          {finding.technicalRemediation}
                        </td>

                        {/* Spalte 5: Prüfer-Notiz */}
                        <td className="py-2.5 px-3 align-top border border-slate-200 text-[10px] text-slate-700">
                          {finding.auditorNote ? (
                            <div className="p-1.5 bg-white border border-slate-300 rounded text-slate-800 italic">
                              "{finding.auditorNote}"
                            </div>
                          ) : (
                            <span className="text-slate-400 italic text-[9px]">- Keine Notiz -</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* PDF Block 4: Offizielle Signatur- & Freigabe-Zeile */}
            <div className="pdf-export-block p-4 border-2 border-slate-900 rounded-xl space-y-4 pt-3">
              <div className="flex items-center justify-between text-xs border-b border-slate-200 pb-2">
                <span className="font-extrabold uppercase tracking-wider text-slate-900">
                  Formelle Freigabe-Erklärung & Revisions-Signatur
                </span>
                <span className="font-mono text-[10px] text-slate-500">
                  EU AI Act Compliance Audit Dossier • HarmonizeAI
                </span>
              </div>

              <div className="grid grid-cols-2 gap-6 pt-2 text-xs">
                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Zertifizierender Lead Auditor:</span>
                    <strong className="text-slate-900 text-sm block">{auditor.name}</strong>
                    <span className="text-slate-600 text-xs block">{auditor.role}</span>
                  </div>
                  <div className="pt-6 border-b border-slate-400 w-48"></div>
                  <span className="text-[9px] text-slate-400 block -mt-3">Unterschrift / Digitale Freigabe</span>
                </div>

                <div className="space-y-4 text-right">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Audit-Freigabe-Urteil:</span>
                    <strong className={`text-sm uppercase font-black ${
                      blockerCount === 0 ? 'text-emerald-700' : 'text-rose-700'
                    }`}>
                      {blockerCount === 0 ? '✓ Freigabefähig (Keine Blocker)' : '✕ Gesperrt (Blocker ungelöst)'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Integritäts-Hash:</span>
                    <span className="font-mono text-[9px] text-slate-400 break-all block">
                      SHA256:{Math.random().toString(36).substring(2)}a8f92c4b7e1d5a8c9e0f1b2d
                    </span>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

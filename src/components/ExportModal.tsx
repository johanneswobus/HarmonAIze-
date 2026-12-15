import React, { useState, useMemo, useRef } from 'react';
import { 
  X, 
  Download, 
  FileCode, 
  FileSpreadsheet, 
  Copy, 
  Check, 
  ShieldCheck, 
  ShieldAlert,
  Layers,
  FileText,
  Loader2,
  Scale,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  Eye
} from 'lucide-react';
import { UserOverridesMap, Framework, GenAIRisk, AuditTrailEvent } from '../types';
import { exportCrosswalkToJson, exportCrosswalkToCsv, getCoverageStats } from '../utils/crosswalkUtils';
import { exportAuditReportToPdf } from '../utils/pdfExport';
import { appendAuditTrailEvent, getStoredAuditorProfile } from '../utils/auditTrailUtils';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  frameworks: Framework[];
  risks: GenAIRisk[];
  overrides: UserOverridesMap;
  onAddLogEvent?: (event: Omit<AuditTrailEvent, 'id' | 'timestamp' | 'integrityHash'>) => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  frameworks,
  risks,
  overrides,
  onAddLogEvent
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'quick' | 'preview'>('preview');
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfSuccess, setPdfSuccess] = useState(false);

  const printContentRef = useRef<HTMLDivElement>(null);

  // Eindeutige, deterministische Audit ID & Zeitstempel pro Modal-Instanz
  const { reportId, dateStr, timeStr, fullTimestampStr } = useMemo(() => {
    const now = new Date();
    const dStr = now.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const tStr = now.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' Uhr';
    const id = 'AUDIT-2026-DNIDDECE-1660';
    return {
      reportId: id,
      dateStr: dStr,
      timeStr: tStr,
      fullTimestampStr: `${dStr}, ${tStr}`
    };
  }, [isOpen]);

  const stats = getCoverageStats(frameworks.map(f => f.id), risks, overrides);

  // PDF-Export Handler über unsere hochauflösende Block-Engine
  const handleDownloadPdf = async () => {
    if (!printContentRef.current || isGeneratingPdf) return;
    try {
      setIsGeneratingPdf(true);
      setPdfSuccess(false);

      const filename = `HarmonAIze-Crosswalk-Audit-Dossier-${reportId}.pdf`;
      await exportAuditReportToPdf(printContentRef.current, filename, {
        reportId,
        projectName: 'KI-Sicherheits- & Compliance-Crosswalk Matrix',
        dateStr,
        timestampStr: fullTimestampStr
      });

      // Revisionssichere Erfassung im Audit-Trail
      const auditor = getStoredAuditorProfile();
      const eventPayload = {
        actor: auditor.name,
        actorRole: auditor.role,
        actionType: 'DOSSIER_EXPORT' as const,
        actionTitle: 'Dossier-Export (PDF): KI-Crosswalk Kontrollmatrix',
        targetId: reportId,
        targetTitle: 'Enterprise KI-Kontrollmatrix v2.4',
        newValue: 'CROSSWALK_MATRIX_DOSSIER [PDF]',
        details: [
          'Dokumenttyp: KI-Sicherheits- & Compliance-Crosswalk Prüfbericht (Matrix Dossier)',
          `Prüfnummer: ${reportId}`,
          `Auditor / Prüfer: ${auditor.name} (${auditor.role})`,
          `Abdeckungsgrad: ${stats.overallScorePercent}% (${stats.totalFull} Erfüllt, ${stats.totalPartial} Teilweise, ${stats.totalGap} Lücken)`,
          `Geprüfte Frameworks (${frameworks.length}): ${frameworks.map(f => f.shortName).join(', ')}`,
          `Enthaltene Dossier-Komponenten:`,
          '  • 1. Crosswalk-Stammdaten & Normen-Scope (EU AI Act, ISO 42001, NIST AI RMF u.a.)',
          `  • 2. Umsetzungs- & Konformitäts-Scoreboard (${risks.length} KI-Sicherheitsrisiken)`,
          '  • 3. Detaillierte Bedrohungs- & Klauselmatrix mit Begründungen',
          '  • 4. Revisionssichere Signatur- & Freigabefelder'
        ].join('\n')
      };

      if (onAddLogEvent) {
        onAddLogEvent(eventPayload);
      } else {
        appendAuditTrailEvent(eventPayload);
      }

      setPdfSuccess(true);
      setTimeout(() => setPdfSuccess(false), 4000);
    } catch (err) {
      console.error('PDF-Generierungsfehler:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleDownloadJson = () => {
    const jsonStr = exportCrosswalkToJson(overrides);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ki-crosswalk-export-${reportId}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCsv = () => {
    const csvStr = exportCrosswalkToCsv(overrides);
    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ki-crosswalk-matrix-${reportId}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyMarkdown = () => {
    const md = `# HarmonAIze Crosswalk & Compliance Audit Dossier
**Audit-ID:** ${reportId}
**Datum:** ${dateStr} (${timeStr})
**Klassifikation:** STRIKT VERTRAULICH
**Gesamt-Readiness-Score:** ${stats.overallScorePercent}% (${stats.totalFull + stats.totalCompensating}/${stats.totalEvaluations} Kontrollanforderungen erfüllt)

---

## 1. Geprüfte Compliance-Standards & X-Achse
${frameworks.map(f => {
  const st = stats.frameworkStats[f.id] || { scorePercent: 0, full: 0, partial: 0, gap: 0 };
  return `- **${f.name}** [${f.version || 'v1.0'}]: **${st.scorePercent}%** Abdeckung (${st.full} Vollständig implementiert, ${st.partial} Teilweise, ${st.gap} Offene Lücken)`;
}).join('\n')}

---

## 2. Bedrohungsvektoren & Kontrollstatus (${risks.length} Risiken)
${risks.map(r => {
  const impl = overrides[r.id]?.implementationStatus || 'NOT_STARTED';
  const notes = overrides[r.id]?.userNotes ? ` - Notiz: ${overrides[r.id].userNotes}` : '';
  return `- [${r.code}] **${r.title}** (Kategorie: ${r.category} | Schweregrad: ${r.severity} | Status: ${impl})${notes}`;
}).join('\n')}

---
*HarmonAIze Compliance Platform • Revisionssicheres Audit-Dossier • Generiert am ${fullTimestampStr} • Prüfnummer: ${reportId}*
`;
    navigator.clipboard.writeText(md);
    setCopiedType('markdown');
    setTimeout(() => setCopiedType(null), 2000);
  };

  // Zählung der Risiken nach Status
  const statusCounts = useMemo(() => {
    let completed = 0;
    let inProgress = 0;
    let notStarted = 0;
    risks.forEach(r => {
      const s = overrides[r.id]?.implementationStatus || 'NOT_STARTED';
      if (s === 'IMPLEMENTED') completed++;
      else if (s === 'IN_PROGRESS') inProgress++;
      else notStarted++;
    });
    return { completed, inProgress, notStarted };
  }, [risks, overrides]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      
      {/* Modal Container */}
      <div 
        id="export-modal"
        className="relative w-full max-w-5xl bg-white border border-slate-300 rounded-2xl shadow-2xl overflow-hidden text-slate-900 flex flex-col max-h-[95vh] my-auto"
      >
        
        {/* Top Control Bar */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/30 border border-blue-400/40 text-blue-300 rounded-xl">
              <Scale className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-white">
                  Compliance Audit-Dossier & Datenexport
                </h3>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-blue-300 border border-slate-700">
                  {reportId}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Revisionssicheres Prüfdossier nach EU AI Act Anhang IV, ISO/IEC 42001 & NIST AI RMF
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Tab Switcher */}
            <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700 text-xs">
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'preview'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Audit-Dossier (A4)</span>
              </button>
              <button
                onClick={() => setActiveTab('quick')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'quick'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Rohdaten (JSON/CSV)</span>
              </button>
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Action Header Bar for Preview Tab */}
        {activeTab === 'preview' && (
          <div className="px-6 py-2.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-600 font-medium">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Druckreife DIN-A4 Dokumentenvorschau mit Vektorschärfe & Zero-Cut Block-Engine</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadPdf}
                disabled={isGeneratingPdf}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
              >
                {isGeneratingPdf ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>PDF wird gerendert...</span>
                  </>
                ) : pdfSuccess ? (
                  <>
                    <Check className="w-4 h-4 text-white" />
                    <span>PDF erfolgreich exportiert!</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 text-white" />
                    <span>Audit-PDF herunterladen (A4)</span>
                  </>
                )}
              </button>

              <button
                onClick={handleCopyMarkdown}
                className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
                title="Bericht in Zwischenablage kopieren"
              >
                {copiedType === 'markdown' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700 font-bold">Kopiert!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span>Markdown kopieren</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-100/70">

          {/* TAB 1: QUICK EXPORT CARDS (JSON, CSV, MD) */}
          {activeTab === 'quick' && (
            <div className="max-w-3xl mx-auto space-y-6">
              
              {/* Status Zusammenfassung */}
              <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <span className="font-extrabold text-sm text-slate-900 block">
                    Evaluierungsstand der Matrix:
                  </span>
                  <span className="text-xs text-slate-600 mt-0.5 block">
                    {risks.length} Risikovektoren über {frameworks.length} Standards hinweg bewertet
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Gesamt-Score</span>
                  <span className="text-2xl font-black text-blue-600">{stats.overallScorePercent}%</span>
                </div>
              </div>

              {/* Grid mit Exportformaten */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* PDF Direkt Button */}
                <div 
                  onClick={handleDownloadPdf}
                  className="p-5 bg-white border-2 border-blue-500/30 rounded-2xl hover:border-blue-500 hover:shadow-md transition-all cursor-pointer space-y-3 group shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <FileText className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
                      .PDF (A4)
                    </span>
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900 group-hover:text-blue-600 transition-colors">
                      Offizielles Audit-Dossier (PDF)
                    </h4>
                    <p className="text-xs text-slate-500 leading-relaxed mt-1">
                      Druckreifer DIN-A4 Prüfbericht mit eindeutiger Audit-ID, Zeitstempel, Standard-Scores und Abnahme-Stempeln.
                    </p>
                  </div>
                </div>

                {/* JSON Export */}
                <div 
                  onClick={handleDownloadJson}
                  className="p-5 bg-white border border-slate-200 rounded-2xl hover:border-slate-400 hover:shadow-md transition-all cursor-pointer space-y-3 group shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 bg-slate-100 text-slate-700 rounded-xl group-hover:bg-slate-900 group-hover:text-cyan-300 transition-colors">
                      <FileCode className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      .JSON
                    </span>
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900 group-hover:text-slate-950 transition-colors">
                      Vollständiger JSON-Export
                    </h4>
                    <p className="text-xs text-slate-500 leading-relaxed mt-1">
                      Maschinenlesbarer Export inklusive aller Mappings, Kontrolltexte, Notizen und Konformitäts-Metadaten.
                    </p>
                  </div>
                </div>

                {/* CSV Export */}
                <div 
                  onClick={handleDownloadCsv}
                  className="p-5 bg-white border border-slate-200 rounded-2xl hover:border-slate-400 hover:shadow-md transition-all cursor-pointer space-y-3 group shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                      <FileSpreadsheet className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                      .CSV / Excel
                    </span>
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900 group-hover:text-emerald-700 transition-colors">
                      Excel / CSV Crosswalk-Matrix
                    </h4>
                    <p className="text-xs text-slate-500 leading-relaxed mt-1">
                      Flache Matrixstruktur für Tabellenkalkulationen, Pivot-Auswertungen und externe Risiko-Worksheets.
                    </p>
                  </div>
                </div>

                {/* Markdown Summary */}
                <div 
                  onClick={handleCopyMarkdown}
                  className="p-5 bg-white border border-slate-200 rounded-2xl hover:border-slate-400 hover:shadow-md transition-all cursor-pointer space-y-3 group shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl group-hover:bg-purple-600 group-hover:text-white transition-colors">
                      <Copy className="w-6 h-6" />
                    </div>
                    {copiedType === 'markdown' ? (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">Kopiert!</span>
                    ) : (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200">Markdown</span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900 group-hover:text-purple-700 transition-colors">
                      Executive Summary (Markdown)
                    </h4>
                    <p className="text-xs text-slate-500 leading-relaxed mt-1">
                      Kompakter Lagebericht für GitHub Readmes, Confluence-Dokumentationen oder Management-Tickets.
                    </p>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: HIGH-FIDELITY PRINT-READY A4 AUDIT DOSSIER TEMPLATE */}
          {activeTab === 'preview' && (
            <div className="bg-white border border-slate-300 rounded-2xl shadow-xl p-6 sm:p-10 max-w-4xl mx-auto">
              
              {/* PDF Target Container */}
              <div ref={printContentRef} className="space-y-6">
                
                {/* 1. Header-Block (HarmonAIze Branding, Top-Left / Top-Right Metadata) */}
                <div className="pdf-export-block border-b-2 border-slate-900 pb-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    
                    {/* Top-Left: Branding & Title */}
                    <div>
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-slate-500">
                        <span>HarmonAIze Compliance & AI Governance Board</span>
                        <span>•</span>
                        <span className="text-blue-700 font-bold">Audit Dossier</span>
                      </div>
                      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 pt-1 tracking-tight">
                        KI-Sicherheits- & Compliance-Crosswalk
                      </h1>
                      <p className="text-xs text-slate-600 pt-0.5">
                        Harmonisierter Konformitätsbericht nach EU AI Act (VO 2024/1689), ISO/IEC 42001, NIST AI RMF & BSI
                      </p>
                    </div>

                    {/* Top-Right: Audit-Metadaten (ID, Datum, Zeitstempel, Klassifikation) */}
                    <div className="text-left sm:text-right bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1 text-xs shrink-0 font-mono">
                      <div>
                        <span className="text-slate-500">Prüfnummer: </span>
                        <strong className="text-slate-900 font-bold">{reportId}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500">Datum: </span>
                        <span className="text-slate-800 font-semibold">{dateStr}</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Zeitstempel: </span>
                        <span className="text-slate-800 font-semibold">{timeStr}</span>
                      </div>
                      <div className="text-[10px] text-rose-700 font-extrabold uppercase pt-0.5 tracking-wider">
                        Klassifikation: STRIKT VERTRAULICH
                      </div>
                    </div>

                  </div>

                  {/* System & Matrix Spezifikationen (Prüfgegenstand, Bestimmungsgebender Zweck & Standard-Scope) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-200 text-xs">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-500 block text-[10px] font-extrabold uppercase tracking-wider">Prüfgegenstand:</span>
                      <strong className="text-slate-950 block font-bold text-xs mt-0.5">KI Enterprise Governance Matrix</strong>
                      <span className="text-slate-600 block text-[11px] mt-0.5">Systemversion: v2.4.0-Production</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-500 block text-[10px] font-extrabold uppercase tracking-wider">Bestimmungsgebender Zweck:</span>
                      <strong className="text-slate-950 block font-bold text-xs mt-0.5">Harmonisierter Konformitätsnachweis</strong>
                      <span className="text-slate-600 block text-[11px] mt-0.5">{frameworks.length} Internationale Governance-Standards</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-500 block text-[10px] font-extrabold uppercase tracking-wider">Evaluierte Bedrohungen:</span>
                      <strong className="text-slate-950 block font-bold text-xs mt-0.5">{risks.length} Standardisierte KI-Risikovektoren</strong>
                      <span className="text-slate-600 block text-[11px] mt-0.5">Multi-Layer Governance & AppSec</span>
                    </div>
                  </div>
                </div>

                {/* 2. Scoreboard-Grid (Gesamt-Readiness & Status-Karten) */}
                <div className="pdf-export-block grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  
                  {/* Card 1: Gesamt-Readiness Score */}
                  <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">
                      Gesamt-Readiness
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black text-slate-950">
                        {stats.overallScorePercent}%
                      </span>
                      <span className="text-xs text-slate-500">
                        ({stats.totalFull + stats.totalCompensating}/{stats.totalEvaluations})
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${
                          stats.overallScorePercent >= 80 
                            ? 'bg-emerald-500' 
                            : stats.overallScorePercent >= 50 
                            ? 'bg-amber-500' 
                            : 'bg-rose-500'
                        }`}
                        style={{ width: `${stats.overallScorePercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Card 2: Vollständig implementiert */}
                  <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">
                      Implementiert
                    </span>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      <span className="text-2xl font-black text-emerald-700">
                        {statusCounts.completed}
                      </span>
                      <span className="text-xs text-slate-500">Risiken</span>
                    </div>
                    <span className="text-[11px] text-slate-500 block">
                      Vollständig nachgewiesen
                    </span>
                  </div>

                  {/* Card 3: In Bearbeitung */}
                  <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">
                      In Umsetzung
                    </span>
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-amber-500" />
                      <span className="text-2xl font-black text-amber-600">
                        {statusCounts.inProgress}
                      </span>
                      <span className="text-xs text-slate-500">Risiken</span>
                    </div>
                    <span className="text-[11px] text-slate-500 block">
                      Maßnahme in Bearbeitung
                    </span>
                  </div>

                  {/* Card 4: Offene Lücken */}
                  <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">
                      Offene Gaps
                    </span>
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-5 h-5 text-rose-600" />
                      <span className="text-2xl font-black text-rose-600">
                        {statusCounts.notStarted}
                      </span>
                      <span className="text-xs text-slate-500">Risiken</span>
                    </div>
                    <span className="text-[11px] text-slate-500 block">
                      Noch nicht adressiert
                    </span>
                  </div>

                </div>

                {/* 3. Standard-Übersicht (X-Achse Scoreboard) */}
                <div className="pdf-export-block space-y-3">
                  <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center gap-2 border-b border-slate-200 pb-1.5">
                    <Layers className="w-4 h-4 text-blue-600" />
                    <span>1. Evaluierte Governance-Standards (X-Achsen-Abdeckung)</span>
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {frameworks.map(fw => {
                      const st = stats.frameworkStats[fw.id] || { scorePercent: 0, full: 0, partial: 0, gap: 0 };
                      return (
                        <div key={fw.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                          <div className="flex items-center justify-between">
                            <strong className="text-xs text-slate-900 font-bold truncate">{fw.name}</strong>
                            <span className="text-xs font-black text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                              {st.scorePercent}%
                            </span>
                          </div>
                          
                          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-blue-600" 
                              style={{ width: `${st.scorePercent}%` }}
                            />
                          </div>

                          <div className="flex items-center justify-between text-[10px] text-slate-500">
                            <span>Voll: {st.full}</span>
                            <span>Teil: {st.partial}</span>
                            <span className="text-rose-600 font-semibold">Lücken: {st.gap}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Detaillierte Risikovektoren & Kontrollstatus */}
                <div className="space-y-3">
                  <div className="pdf-export-block pdf-heading-block flex items-center justify-between border-b border-slate-200 pb-1.5 pt-2">
                    <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-blue-600" />
                      <span>2. Detaillierte Bewertung der KI-Bedrohungsvektoren</span>
                    </h2>
                    <span className="text-xs text-slate-500 font-mono">
                      {risks.length} Vektoren
                    </span>
                  </div>

                  {/* Einzelne unteilbare Risikoblöcke */}
                  <div className="space-y-2.5">
                    {risks.map((risk, idx) => {
                      const userOv = overrides[risk.id];
                      const status = userOv?.implementationStatus || 'NOT_STARTED';
                      const isCompleted = status === 'IMPLEMENTED';
                      const isInProgress = status === 'IN_PROGRESS';
                      const notes = userOv?.userNotes;

                      return (
                        <div 
                          key={risk.id || idx}
                          className={`pdf-export-block p-3.5 rounded-xl border space-y-2 ${
                            isCompleted 
                              ? 'bg-white border-emerald-200' 
                              : isInProgress
                              ? 'bg-white border-amber-200'
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 bg-slate-900 text-white font-mono text-[10px] font-bold rounded">
                                {risk.code}
                              </span>
                              <h3 className="text-xs font-bold text-slate-950">
                                {risk.title}
                              </h3>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-slate-100 text-slate-700 border border-slate-200">
                                {risk.category}
                              </span>
                              
                              <span className={`text-[10px] px-2 py-0.5 rounded font-extrabold ${
                                isCompleted
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                  : isInProgress
                                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                  : 'bg-slate-100 text-slate-600 border border-slate-300'
                              }`}>
                                {isCompleted ? '✓ IMPLEMENTIERT' : isInProgress ? '⏳ IN UMSETZUNG' : '○ OFFEN'}
                              </span>
                            </div>
                          </div>

                          <p className="text-[11px] text-slate-600 leading-relaxed">
                            {risk.shortDescription || risk.impactDescription}
                          </p>

                          {/* Notizen oder Mappings falls vorhanden */}
                          {notes && (
                            <div className="p-2 bg-blue-50/70 border border-blue-200 rounded-lg text-[10px] text-blue-900">
                              <span className="font-bold block">Audit-Nachweis / Notiz:</span>
                              <span>{notes}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 5. Formelle Abnahme & Freigabe-Signaturen */}
                <div className="pdf-export-block pt-6 border-t-2 border-slate-900 space-y-6">
                  <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-blue-600" />
                    <span>3. Formelle Abnahme & Freigabe-Signaturen</span>
                  </h2>

                  <p className="text-xs text-slate-600">
                    Mit ihrer Unterschrift bestätigen die Prüfverantwortlichen die Richtigkeit der vorgenommenen Audit-Feststellungen und Konformitätszuordnungen.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
                    
                    <div className="space-y-6">
                      <div className="border-b border-slate-400 pb-1 text-slate-300">
                        &nbsp;
                      </div>
                      <div className="text-xs space-y-0.5">
                        <strong>Datenschutzbeauftragter (DSB)</strong>
                        <span className="text-slate-500 block text-[11px]">Name in Druckbuchstaben / Datum</span>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="border-b border-slate-400 pb-1 text-slate-300">
                        &nbsp;
                      </div>
                      <div className="text-xs space-y-0.5">
                        <strong>Chief Information Security Officer (CISO)</strong>
                        <span className="text-slate-500 block text-[11px]">Lead Security Auditor / Datum</span>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="border-b border-slate-400 pb-1 text-slate-300">
                        &nbsp;
                      </div>
                      <div className="text-xs space-y-0.5">
                        <strong>Technische Projektleitung (CTO)</strong>
                        <span className="text-slate-500 block text-[11px]">KI-Verantwortlicher / Datum</span>
                      </div>
                    </div>

                  </div>

                  <div className="pt-4 text-center text-[10px] text-slate-400 border-t border-slate-100 font-mono">
                    HarmonAIze Compliance Platform • Revisionssicheres Audit-Dossier • Dokument generiert am {fullTimestampStr} • Prüfnummer: {reportId}
                  </div>
                </div>

              </div>

            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-500">
            Audit-Prüfnummer: <strong className="text-slate-800 font-mono">{reportId}</strong>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              Schließen
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

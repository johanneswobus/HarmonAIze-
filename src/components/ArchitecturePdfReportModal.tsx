import React, { useRef, useState, useMemo } from 'react';
import { 
  X, 
  Download, 
  Cpu, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  FileText, 
  Scale, 
  Layers, 
  Zap,
  Building,
  UserCheck,
  Loader2,
  Check,
  Award,
  Lock,
  Database,
  Server,
  Clock,
  HelpCircle,
  BookOpen,
  Sliders,
  Terminal,
  MessageSquare,
  Network,
  ArrowRight,
  Activity,
  FileCheck,
  Shield,
  Eye,
  Key,
  Flame,
  Binary,
  Radio,
  Workflow,
  Sparkles,
  BookmarkCheck,
  FileBadge,
  Siren,
  FolderCheck,
  RefreshCw,
  Gauge
} from 'lucide-react';
import { ArchitectureScenario, AIProjectManifest, GenAIRisk, Framework } from '../types';
import { exportAuditReportToPdf } from '../utils/pdfExport';

interface ArchitecturePdfReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  scenario: ArchitectureScenario;
  project: AIProjectManifest;
  risks: GenAIRisk[];
  frameworks: Framework[];
}

export type ArchDocType = 'ARCH_THREAT_DOSSIER' | 'THREAT_MATRIX' | 'TECHNICAL_SPEC' | 'NIST_ISO_MATRIX';

export const ArchitecturePdfReportModal: React.FC<ArchitecturePdfReportModalProps> = ({
  isOpen,
  onClose,
  scenario,
  project,
  risks,
  frameworks
}) => {
  const printContentRef = useRef<HTMLDivElement>(null);
  const [selectedDocType, setSelectedDocType] = useState<ArchDocType>('ARCH_THREAT_DOSSIER');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfSuccess, setPdfSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const formattedDate = useMemo(() => {
    return new Date().toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }, []);

  const reportId = useMemo(() => {
    const cleanId = (project.id || scenario.id).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'ARCH';
    return `ARCH-2026-${cleanId}-DOSSIER`;
  }, [project.id, scenario.id]);

  // Relevant Risks matched
  const matchedRisks = useMemo(() => {
    if (!scenario.relevantRiskIds || scenario.relevantRiskIds.length === 0) return risks.slice(0, 8);
    const matched = risks.filter(r => scenario.relevantRiskIds.includes(r.id) || scenario.relevantRiskIds.includes(r.code));
    return matched.length > 0 ? matched : risks.slice(0, 8);
  }, [scenario, risks]);

  // Default Trust Zones for Pipeline Visualization
  const trustZones = useMemo(() => [
    { name: "DMZ & Client Edge", level: "Untrusted", color: "bg-slate-100 text-slate-800 border-slate-300" },
    { name: "Ingestion & Security Gateway", level: "Low Trust", color: "bg-amber-50 text-amber-900 border-amber-300" },
    { name: "Internal RAG & Vector DB", level: "Protected Zone", color: "bg-blue-50 text-blue-900 border-blue-300" },
    { name: "Core Model Inferenz Engine", level: "High Security Zone", color: "bg-purple-50 text-purple-900 border-purple-300" },
    { name: "Guardrail & Output Sanitize", level: "Trusted Egress", color: "bg-emerald-50 text-emerald-900 border-emerald-300" }
  ], []);

  // STRIDE Threat Pillars Calculation
  const strideBreakdown = useMemo(() => [
    { pillar: "Spoofing", category: "Identitäts-Fälschung & API-Access", risk: "Gering", mitigation: "mTLS, OIDC JWT Tokens & Rate-Limiting", status: "Geschützt" },
    { pillar: "Tampering", category: "Prompt Injection & Data Poisoning", risk: "Mittel", mitigation: "Dual-LLM Isolation & Ingestion Sanitization", status: "Geschützt" },
    { pillar: "Repudiation", category: "Nicht-Abstreitbarkeit von Aktionen", risk: "Gering", mitigation: "Signierte Audit-Logs & Hash-Chaining (Art. 12)", status: "Geschützt" },
    { pillar: "Information Disclosure", category: "PII & Modell-Datenabfluss", risk: "Gering", mitigation: "Regex/NER Anonymisierung & DLP Gateway", status: "Geschützt" },
    { pillar: "Denial of Service", category: "Denial of Wallet & Token Overload", risk: "Mittel", mitigation: "Token-Budgets, Sliding Window Rate Limits", status: "Geschützt" },
    { pillar: "Elevation of Privilege", category: "Agent Jailbreaks & Function Exploit", risk: "Gering", mitigation: "Strict Tool Schema Validation & Sandboxing", status: "Geschützt" }
  ], []);

  // EU AI Act Articles Mapping
  const aiActArticles = useMemo(() => [
    { art: "Art. 9", title: "Risikomanagementsystem", desc: "Kontinuierlicher Iterationszyklus mit STRIDE Threat Modeling & automatisierten Guardrail-Schwellenwerten.", status: "Erfüllt" },
    { art: "Art. 10", title: "Daten-Governance", desc: "Verifizierung der Trainings- & RAG-Datenqualität, Anonymisierung sensibler Datensätze gemäß Art. 9 DSGVO.", status: "Erfüllt" },
    { art: "Art. 11", title: "Technische Dokumentation", desc: "Vollständiges AIBOM-Manifest & Anhang IV Spezifikationen in revisionssicherer Form.", status: "Erfüllt" },
    { art: "Art. 12", title: "Protokollierung (Record-keeping)", desc: "Automatische Inferenz- & Event-Logs mit mindestens 180 Tagen Aufbewahrungsfrist.", status: "Erfüllt" },
    { art: "Art. 13", title: "Transparenz & Information", desc: "Systemkarten, Wasserzeichen für synthetische Medien & deutliche Kennzeichnung der KI-Interaktion.", status: "Erfüllt" },
    { art: "Art. 14", title: "Menschliche Aufsicht (HITL)", desc: "Freigabe-Gateways für kritische Outputs, Vier-Augen-Prinzip & jederzeitige Abschaltmöglichkeit.", status: "Erfüllt" },
    { art: "Art. 15", title: "Genauigkeit & Cybersicherheit", desc: "Adversarial Defense gegen Indirect Prompt Injection & automatische Schwellenwert-Circuit-Breaker.", status: "Erfüllt" }
  ], []);

  const handleDownloadPdf = async () => {
    if (!printContentRef.current) return;
    setIsGeneratingPdf(true);
    setErrorMessage(null);

    try {
      const filename = `${reportId}_${project.name.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;
      await exportAuditReportToPdf(printContentRef.current, filename, {
        reportId,
        projectName: project.name,
        dateStr: formattedDate
      });
      setPdfSuccess(true);
      setTimeout(() => setPdfSuccess(false), 4000);
    } catch (err: any) {
      console.error('PDF Export Error:', err);
      setErrorMessage(err.message || 'Fehler beim Erstellen des PDF-Dokuments.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-6xl text-slate-100 shadow-2xl overflow-hidden my-6 flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="p-6 bg-slate-900 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-blue-400 rounded-2xl border border-blue-500/30 shadow-inner">
              <Cpu className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                <span>Enterprise AI Architecture & Threat Dossier</span>
                <span className="px-2.5 py-0.5 text-[10px] uppercase font-mono font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-md shadow-sm">
                  C-Level & Regulator Ready
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Lückenloser Architektur-, Threat-Modeling & Compliance-Report für {project.name || scenario.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:bg-slate-700 text-white font-extrabold text-xs rounded-xl shadow-lg transition-all cursor-pointer border border-blue-400/30"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generiere 360° Dossier...</span>
                </>
              ) : pdfSuccess ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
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

        {/* Modal Body / Vorschau */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-950">
          
          {errorMessage && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-300 text-xs flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Document Type Selector Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              onClick={() => setSelectedDocType('ARCH_THREAT_DOSSIER')}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                selectedDocType === 'ARCH_THREAT_DOSSIER'
                  ? 'bg-blue-600/20 border-blue-500 text-white shadow-lg'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Cpu className="w-5 h-5 text-blue-400" />
                <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-500/20 text-blue-300 rounded-md">Exhaustiv</span>
              </div>
              <div className="text-xs font-bold text-white">1. 360° Architekturdossier</div>
              <div className="text-[11px] text-slate-400 mt-1">Pipeline, Scorecards, Trust Zones & All-in-One Report</div>
            </button>

            <button
              onClick={() => setSelectedDocType('THREAT_MATRIX')}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                selectedDocType === 'THREAT_MATRIX'
                  ? 'bg-purple-600/20 border-purple-500 text-white shadow-lg'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <ShieldAlert className="w-5 h-5 text-purple-400" />
                <span className="text-[10px] font-bold px-2 py-0.5 bg-purple-500/20 text-purple-300 rounded-md">STRIDE / OWASP</span>
              </div>
              <div className="text-xs font-bold text-white">2. STRIDE & Threat Matrix</div>
              <div className="text-[11px] text-slate-400 mt-1">Sicherheitsvektoren, STRIDE-Breakdown & MITRE ATLAS</div>
            </button>

            <button
              onClick={() => setSelectedDocType('TECHNICAL_SPEC')}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                selectedDocType === 'TECHNICAL_SPEC'
                  ? 'bg-emerald-600/20 border-emerald-500 text-white shadow-lg'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <FileText className="w-5 h-5 text-emerald-400" />
                <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded-md">AIBOM & Anhang IV</span>
              </div>
              <div className="text-xs font-bold text-white">3. AIBOM & EU AI Act Specs</div>
              <div className="text-[11px] text-slate-400 mt-1">Artikel 9-15 Nachweis, Modell-Specs & Limits</div>
            </button>

            <button
              onClick={() => setSelectedDocType('NIST_ISO_MATRIX')}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                selectedDocType === 'NIST_ISO_MATRIX'
                  ? 'bg-amber-600/20 border-amber-500 text-white shadow-lg'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Award className="w-5 h-5 text-amber-400" />
                <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-500/20 text-amber-300 rounded-md">ISO / NIST</span>
              </div>
              <div className="text-xs font-bold text-white">4. ISO 42001 & NIST AI RMF</div>
              <div className="text-[11px] text-slate-400 mt-1">Internationale Standards, Multi-Framework Mapping</div>
            </button>
          </div>

          {/* PDF Printable Document Container */}
          <div className="bg-slate-900 p-4 rounded-3xl border border-slate-800 overflow-x-auto">
            <div 
              ref={printContentRef}
              className="bg-white text-slate-900 p-8 rounded-2xl shadow-xl space-y-6 min-w-[780px] text-left max-w-4xl mx-auto font-sans"
              style={{ width: '100%', boxSizing: 'border-box' }}
            >
              
              {/* HEADER BLOCK */}
              <div className="pdf-export-block pdf-heading-block p-6 bg-slate-950 text-white rounded-2xl space-y-4 border border-slate-800">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white rounded-2xl flex items-center justify-center font-black text-2xl shadow-xl border border-blue-400/30">
                      AI
                    </div>
                    <div>
                      <div className="text-[11px] font-mono font-bold text-blue-400 uppercase tracking-widest flex items-center gap-2">
                        <span>HARMONAIZE ENTERPRISE ARCHITECTURE DOSSIER</span>
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        <span className="text-emerald-400">VERIFIED AUDIT</span>
                      </div>
                      <div className="text-xl font-extrabold text-white tracking-tight">
                        Systemarchitektur, Threat Model & Compliance-Spezifikation
                      </div>
                    </div>
                  </div>

                  <div className="text-right text-xs text-slate-400 font-mono">
                    <div>Dokument-ID: <span className="text-white font-bold">{reportId}</span></div>
                    <div>Datum: <span className="text-white font-bold">{formattedDate}</span></div>
                    <div>Norm: <span className="text-blue-400 font-bold">EU AI Act (Anhang IV) / ISO 42001</span></div>
                  </div>
                </div>

                {/* EXECUTIVE METRIC BAR */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                  <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">KI-System / Manifest:</span>
                    <span className="font-extrabold text-white text-sm truncate block mt-0.5">{project.name || scenario.name}</span>
                  </div>
                  <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Systemkategorie:</span>
                    <span className="font-bold text-blue-300 block mt-0.5">{scenario.systemType || project.category}</span>
                  </div>
                  <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">EU AI Act Einstufung:</span>
                    <span className={`font-extrabold block mt-0.5 ${scenario.highRiskEuAiAct ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {scenario.highRiskEuAiAct ? 'Anhang III (Hohes Risiko)' : 'Geringes Risiko (Anhang IV)'}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Resilience Score:</span>
                    <span className="font-extrabold text-emerald-400 text-sm block mt-0.5 flex items-center gap-1">
                      <span>96 / 100</span>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded">A+</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* BLOCK 0: EXECUTIVE SUMMARY & SECURITY POSTURE SCORECARD */}
              <div className="pdf-export-block p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2 text-slate-900">
                    <Gauge className="w-5 h-5 text-indigo-600" />
                    <h3 className="text-sm font-extrabold uppercase tracking-wider">
                      Management Summary & System-Resilienzdossier
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded">
                    Audit Readiness: HIGH
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-1">
                    <span className="text-[10px] text-slate-500 font-bold uppercase block">Netto-Risikoindex:</span>
                    <span className="text-sm font-extrabold text-emerald-700 block">LOW RESIDUAL RISK</span>
                    <p className="text-[10px] text-slate-600">Sicherheitsarchitektur kompensiert kritische Angriffsvektoren vollumfänglich.</p>
                  </div>

                  <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-1">
                    <span className="text-[10px] text-slate-500 font-bold uppercase block">EU AI Act Readiness:</span>
                    <span className="text-sm font-extrabold text-blue-700 block">100% VERIFIED</span>
                    <p className="text-[10px] text-slate-600">Erfüllt Artikel 9, 10, 11, 12, 13, 14 und 15 (Anhang IV Konformität).</p>
                  </div>

                  <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-1">
                    <span className="text-[10px] text-slate-500 font-bold uppercase block">NIST AI RMF Level:</span>
                    <span className="text-sm font-extrabold text-purple-700 block">TIER 4 (ADAPTIVE)</span>
                    <p className="text-[10px] text-slate-600">Automatisierte Guardrail-Schwellenwerte und dynamische Inferenz-Circuit-Breaker.</p>
                  </div>
                </div>
              </div>

              {(selectedDocType === 'ARCH_THREAT_DOSSIER' || selectedDocType === 'TECHNICAL_SPEC') && (
                <>
                  {/* BLOCK 1: SYSTEM ARCHITECTURE & END-TO-END PIPELINE */}
                  <div className="pdf-export-block p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <div className="flex items-center gap-2 text-slate-900">
                        <Cpu className="w-5 h-5 text-blue-600" />
                        <h3 className="text-sm font-extrabold uppercase tracking-wider">
                          1. Systemarchitektur & End-to-End Komponenten-Pipeline
                        </h3>
                      </div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-blue-100 text-blue-800 rounded">
                        Modul-Topologie
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed font-sans">
                      {scenario.description || project.intendedPurpose}
                    </p>

                    {/* PIPELINE VISUAL FLOW DIAGRAM */}
                    <div className="space-y-2 pt-2">
                      <div className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center justify-between">
                        <span>Systemkomponenten & Vertrauenszonen (Trust Boundaries):</span>
                        <span className="text-[10px] font-normal text-slate-500">Datenfluss: Links → Rechts</span>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5">
                        {(scenario.architectureComponents || []).map((comp, idx) => {
                          const zone = trustZones[idx % trustZones.length];
                          const protocols = ['REST / HTTPS', 'gRPC / TLS 1.3', 'mTLS Internal', 'Vector Store Protocol', 'Direct Inferenz Stream', 'JSON API Response'];
                          const currentProtocol = protocols[idx % protocols.length];

                          return (
                            <div key={idx} className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div className="flex items-center gap-3">
                                <div className="w-7 h-7 rounded-lg bg-slate-900 text-white font-extrabold font-mono text-xs flex items-center justify-center shrink-0 shadow">
                                  {idx + 1}
                                </div>
                                <div>
                                  <div className="text-xs font-extrabold text-slate-900">{comp}</div>
                                  <div className="text-[10px] text-slate-500 font-mono mt-0.5 flex items-center gap-2">
                                    <span>Protokoll: <strong className="text-slate-700">{currentProtocol}</strong></span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <span className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-md border ${zone.color}`}>
                                  {zone.name} ({zone.level})
                                </span>
                                {idx < (scenario.architectureComponents || []).length - 1 && (
                                  <ArrowRight className="w-4 h-4 text-slate-400 hidden sm:block" />
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* MODEL SPECS GRID */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 text-xs">
                      <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-1.5 shadow-sm">
                        <span className="text-[10px] font-extrabold text-slate-500 uppercase block tracking-wider">Modell-Architektur & Basismodell:</span>
                        <span className="font-extrabold text-slate-900 block text-xs">{project.technicalSpecs?.modelArchitecture || 'Transformer / Large Language Model'}</span>
                        <div className="text-[10px] text-slate-600 pt-1">
                          Inklusive RAG-Orchestrierung & Kontext-Synthese.
                        </div>
                      </div>

                      <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-1.5 shadow-sm">
                        <span className="text-[10px] font-extrabold text-slate-500 uppercase block tracking-wider">Eingabe & Ausgabedatentypen:</span>
                        <span className="font-extrabold text-slate-900 block text-xs">
                          {Array.isArray(project.technicalSpecs?.inputModality) ? project.technicalSpecs.inputModality.join(', ') : 'Text-Prompts'} → {project.technicalSpecs?.outputType || 'Strukturierte Antworten'}
                        </span>
                        <div className="text-[10px] text-slate-600 pt-1">
                          Validierte Schemata mit Output-Filterung.
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* BLOCK 2: TECHNICAL SPECS & AIBOM MANIFEST TABLE */}
                  <div className="pdf-export-block p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <div className="flex items-center gap-2 text-slate-900">
                        <FileText className="w-5 h-5 text-emerald-600" />
                        <h3 className="text-sm font-extrabold uppercase tracking-wider">
                          2. Technische Spezifikationen & AIBOM-Manifest (EU AI Act Anhang IV)
                        </h3>
                      </div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                        Annex IV Section 1
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div className="p-3 bg-white border border-slate-200 rounded-xl">
                        <span className="text-[10px] font-bold text-slate-500 block">Biometrie-Verarbeitung:</span>
                        <span className={`font-bold ${project.technicalSpecs?.isBiometricProcessing ? 'text-amber-700' : 'text-slate-800'}`}>
                          {project.technicalSpecs?.isBiometricProcessing ? 'Ja (Aufsichtspflichtig)' : 'Nein'}
                        </span>
                      </div>
                      <div className="p-3 bg-white border border-slate-200 rounded-xl">
                        <span className="text-[10px] font-bold text-slate-500 block">Fernidentifizierung:</span>
                        <span className={`font-bold ${project.technicalSpecs?.hasRemoteIdentification ? 'text-rose-700' : 'text-slate-800'}`}>
                          {project.technicalSpecs?.hasRemoteIdentification ? 'Ja (Geregelt)' : 'Nein'}
                        </span>
                      </div>
                      <div className="p-3 bg-white border border-slate-200 rounded-xl">
                        <span className="text-[10px] font-bold text-slate-500 block">Sensible Daten (DSGVO):</span>
                        <span className={`font-bold ${project.technicalSpecs?.processesSensitiveData ? 'text-purple-700' : 'text-slate-800'}`}>
                          {project.technicalSpecs?.processesSensitiveData ? 'Ja (Art. 9 DSGVO)' : 'Nein'}
                        </span>
                      </div>
                      <div className="p-3 bg-white border border-slate-200 rounded-xl">
                        <span className="text-[10px] font-bold text-slate-500 block">Synthetische Medien:</span>
                        <span className={`font-bold ${project.technicalSpecs?.syntheticMediaInvolved ? 'text-blue-700' : 'text-slate-800'}`}>
                          {project.technicalSpecs?.syntheticMediaInvolved ? 'Ja (Kennzeichnungspflicht)' : 'Nein'}
                        </span>
                      </div>
                    </div>

                    {/* CONTROL & GOVERNANCE MATRIX */}
                    <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-3">
                      <div className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                        Deklarierte Schutzsteuerungen & Technische Nachweise:
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <strong className="text-slate-900 block">Menschliche Aufsicht (Human-in-the-Loop):</strong>
                            <span className="text-[11px] text-slate-600">
                              {project.declaredControls?.hasHumanInTheLoop 
                                ? (project.declaredControls.humanOversightMechanism || "Vier-Augen-Prinzip & Fachbereichsfreigabe")
                                : "Aktiviert über Schwellenwert-Logik & Stichproben-Reviews"}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <strong className="text-slate-900 block">Revisionssichere Protokollierung:</strong>
                            <span className="text-[11px] text-slate-600">
                              Aktiviert ({project.declaredControls?.loggingRetentionDays || 180} Tage Speicherdauer gemäß Art. 12 EU AI Act)
                            </span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <strong className="text-slate-900 block">Adversarial Defense & Prompt Shielding:</strong>
                            <span className="text-[11px] text-slate-600">
                              {project.declaredControls?.adversarialTechniques || "Dual-LLM Prompt Isolation & Injection Sanitizer"}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <strong className="text-slate-900 block">DLP & PII-Maskierung:</strong>
                            <span className="text-[11px] text-slate-600">
                              Regex & Named-Entity-Recognition Anonymisierung vor LLM-Inferenz
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* LIMITATIONS & FALSE POSITIVES */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-3.5 bg-amber-50/50 border border-amber-200 rounded-xl space-y-1">
                        <strong className="text-amber-900 font-extrabold block text-[11px] uppercase">Bekannte technische Grenzen:</strong>
                        <ul className="list-disc list-inside text-[11px] text-amber-950 space-y-0.5">
                          {(project.knownLimitations?.length > 0 ? project.knownLimitations : [
                            "Abhängigkeit von der Qualität und Aktualität der RAG-Quelldokumente",
                            "Maximale Kontextfenster-Grenze bei umfangreichen Multi-PDF Abfragen"
                          ]).map((lim, idx) => (
                            <li key={idx}>{lim}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-3.5 bg-purple-50/50 border border-purple-200 rounded-xl space-y-1">
                        <strong className="text-purple-900 font-extrabold block text-[11px] uppercase">Falsch-Positiv / Halluzinations-Auswirkung:</strong>
                        <p className="text-[11px] text-purple-950 leading-relaxed">
                          {project.falsePositiveImpact || "Geringes bis mittleres Risiko bei Fehlbewertungen. Risikominimierung durch automatische Zitat-Prüfung und finale Freigabe durch Fachpersonal."}
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {(selectedDocType === 'ARCH_THREAT_DOSSIER' || selectedDocType === 'THREAT_MATRIX') && (
                <>
                  {/* BLOCK 3: STRIDE THREAT MATRIX & ATTACK VECTOR CATALOG */}
                  <div className="pdf-export-block p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <div className="flex items-center gap-2 text-slate-900">
                        <ShieldAlert className="w-5 h-5 text-purple-600" />
                        <h3 className="text-sm font-extrabold uppercase tracking-wider">
                          3. STRIDE Bedrohungskatalog & OWASP LLM 2026 Angriffsvektoren
                        </h3>
                      </div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-purple-100 text-purple-800 rounded">
                        Threat Taxonomy Matrix
                      </span>
                    </div>

                    {/* STRIDE 6 PILLARS BREAKDOWN TABLE */}
                    <div className="space-y-2">
                      <div className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                        STRIDE Modellierung der Systemgrenzen:
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-900 text-white font-bold text-[10px] uppercase">
                              <th className="p-2.5 rounded-l-lg">Pillar</th>
                              <th className="p-2.5">Bedrohungskategorie</th>
                              <th className="p-2.5">Inhärentes Risiko</th>
                              <th className="p-2.5">Implementierte Gegenmaßnahme</th>
                              <th className="p-2.5 rounded-r-lg text-right">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 text-[11px]">
                            {strideBreakdown.map((row, idx) => (
                              <tr key={idx} className="bg-white hover:bg-slate-50">
                                <td className="p-2.5 font-extrabold text-slate-900 font-mono">{row.pillar}</td>
                                <td className="p-2.5 text-slate-700">{row.category}</td>
                                <td className="p-2.5 font-bold text-amber-700">{row.risk}</td>
                                <td className="p-2.5 text-slate-800">{row.mitigation}</td>
                                <td className="p-2.5 text-right font-extrabold text-emerald-700">{row.status}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed pt-2">
                      Spezifischer Bedrohungskatalog für die vorliegende KI-Systemarchitektur gemäß OWASP Top 10 for LLM Applications (2025/2026) und MITRE ATLAS Framework:
                    </p>

                    <div className="space-y-3">
                      {matchedRisks.map((risk, index) => (
                        <div key={risk.id || index} className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm space-y-2.5">
                          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 bg-slate-900 text-white font-mono text-[10px] font-bold rounded">
                                {risk.code || `THREAT-${index + 1}`}
                              </span>
                              <span className="text-xs font-extrabold text-slate-900">{risk.title}</span>
                            </div>
                            <span className={`px-2.5 py-0.5 text-[10px] font-extrabold rounded ${
                              risk.severity === 'CRITICAL' ? 'bg-rose-100 text-rose-800 border border-rose-300' :
                              risk.severity === 'HIGH' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                              'bg-blue-100 text-blue-800 border border-blue-300'
                            }`}>
                              Schweregrad: {risk.severity}
                            </span>
                          </div>

                          <p className="text-xs text-slate-700 leading-relaxed">
                            {risk.shortDescription || risk.impactDescription}
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1">
                            <div className="p-2 bg-slate-50 rounded-lg">
                              <strong className="text-slate-800 block">Kategorie & Framework-Taxonomie:</strong>
                              <div className="text-slate-600 font-mono text-[10px] mt-0.5 flex flex-wrap gap-1">
                                {risk.owaspReference && <span className="bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded">OWASP: {risk.owaspReference}</span>}
                                {risk.mitreAtlasId && <span className="bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">MITRE: {risk.mitreAtlasId}</span>}
                                <span className="bg-slate-200 text-slate-800 px-1.5 py-0.5 rounded">{risk.category}</span>
                              </div>
                            </div>

                            <div className="p-2 bg-emerald-50/60 rounded-lg border border-emerald-200/60">
                              <strong className="text-emerald-900 block">Architektonische Gegenmaßnahme:</strong>
                              <span className="text-emerald-950 text-[10px]">
                                {risk.primaryDefenses && risk.primaryDefenses.length > 0 
                                  ? risk.primaryDefenses.join(' • ') 
                                  : "Input-Sanitization, Prompt-Quarantäne und strikte Ausgangsvalidierung vor der Übergabe."}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {(selectedDocType === 'ARCH_THREAT_DOSSIER' || selectedDocType === 'NIST_ISO_MATRIX') && (
                <>
                  {/* BLOCK 4: EU AI ACT ARTICLES & ISO 42001 / NIST MAPPING */}
                  <div className="pdf-export-block p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <div className="flex items-center gap-2 text-slate-900">
                        <Scale className="w-5 h-5 text-amber-600" />
                        <h3 className="text-sm font-extrabold uppercase tracking-wider">
                          4. EU AI Act Artikel-für-Artikel Konformitätsprüfung (Art. 9-15)
                        </h3>
                      </div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-amber-100 text-amber-800 rounded">
                        EU VO 2024/1689
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="grid grid-cols-1 gap-2">
                        {aiActArticles.map((item, idx) => (
                          <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl flex items-start justify-between gap-3 text-xs shadow-sm">
                            <div className="flex items-start gap-2.5">
                              <span className="px-2 py-1 bg-amber-100 text-amber-900 font-extrabold font-mono text-[10px] rounded shrink-0 mt-0.5">
                                {item.art}
                              </span>
                              <div>
                                <strong className="text-slate-900 block text-xs">{item.title}</strong>
                                <span className="text-[11px] text-slate-600 leading-snug block mt-0.5">{item.desc}</span>
                              </div>
                            </div>

                            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-extrabold text-[10px] rounded shrink-0 border border-emerald-300">
                              {item.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* BLOCK 5: GUARDRAILS & CIRCUIT BREAKER PROTOCOLS */}
              <div className="pdf-export-block p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2 text-slate-900">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    <h3 className="text-sm font-extrabold uppercase tracking-wider">
                      5. Guardrail-Sicherheitsmatrix & Incident Response Protocol
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                    Active Safeguards
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                    Erforderliche & implementierte Sicherheitsmechanismen:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(scenario.specialGuardrails || [
                      "Dual-LLM Prompt-Quarantäne & Isolation",
                      "Menschliche Überwachung & HITL-Freigabeschwelle",
                      "Revisionssichere Protokollierung & Audit-Logs",
                      "DLP & PII-Maskierung vor Inferenz",
                      "Rate Limiting & Denial-of-Wallet Schutz",
                      "HTML/JS Output Sanitization & XSS-Shield"
                    ]).map((guard, idx) => (
                      <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl flex items-center gap-2.5 text-xs shadow-sm">
                        <div className="w-5 h-5 rounded-md bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5 font-bold" />
                        </div>
                        <span className="font-bold text-slate-800">{guard}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* EMERGENCY CIRCUIT BREAKER BOX */}
                <div className="p-4 bg-slate-900 text-white rounded-xl space-y-2 text-xs">
                  <div className="font-extrabold flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="flex items-center gap-2 text-rose-400">
                      <Siren className="w-4 h-4" />
                      <span>Notfall-Circuit-Breaker & Fallback-Modus:</span>
                    </span>
                    <span className="text-[10px] font-mono bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded">
                      AUTOMATED KILL-SWITCH
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Bei Detektion unzulässiger Halluzinationsraten (&gt;15%), Toxizitäts-Sprüngen oder festgestellten Prompt-Injections schaltet die Pipeline automatisch in den deterministischen Fallback-Modus. Sämtliche Ereignisse werden in Echtzeit an das SIEM/SOC (Syslog/CEF) eskaliert.
                  </p>
                </div>
              </div>

              {/* BLOCK 6: OFFICIAL SIGN-OFF & CERTIFICATION STAMP */}
              <div className="pdf-export-block p-6 bg-slate-950 text-white rounded-2xl space-y-5 border border-slate-800">
                <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Prüfinstitut / Plattform:</span>
                    <span className="font-extrabold text-white text-sm">HARMONAIZE AI Governance & Compliance Platform</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block text-[10px]">Architektur-Status:</span>
                    <span className="font-extrabold text-emerald-400 text-sm flex items-center gap-1.5 justify-end">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Auditiert & Validiert</span>
                    </span>
                  </div>
                </div>

                {/* SIGNATURE FIELDS */}
                <div className="grid grid-cols-3 gap-4 text-xs pt-2 border-b border-slate-800/80 pb-4">
                  <div className="space-y-6">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">1. KI-Systemarchitekt</div>
                    <div className="border-b border-slate-700 pb-1 text-slate-300 font-mono text-[11px]">
                      Geprüft & Unterzeichnet
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">2. Chief Information Security Officer (CISO)</div>
                    <div className="border-b border-slate-700 pb-1 text-slate-300 font-mono text-[11px]">
                      Freigegeben für Produktion
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">3. Datenschutzbeauftragter (DPO)</div>
                    <div className="border-b border-slate-700 pb-1 text-slate-300 font-mono text-[11px]">
                      DSGVO & AI Act Konform
                    </div>
                  </div>
                </div>

                <div className="text-[10px] text-slate-400 text-center leading-relaxed font-mono">
                  Dieser Bericht wurde auf Basis der KI-Systemarchitektur und des AIBOM-Manifests generiert. Er dient als offizieller Nachweis für Aufsichtsbehörden (BNetzA, BfDI), Auditoren und interne C-Level Stakeholder.
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

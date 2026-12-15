import React, { useState, useMemo, useRef } from 'react';
import { 
  Cpu, 
  Terminal, 
  MessageSquare, 
  Building2, 
  Network, 
  ShieldCheck, 
  AlertTriangle, 
  Layers, 
  ArrowRight,
  Filter,
  CheckCircle2,
  Lock,
  Compass,
  Upload,
  Download,
  Copy,
  Check,
  FileCode,
  Play,
  FileText,
  ShieldAlert,
  Sparkles,
  RefreshCw,
  FileJson,
  X,
  Scale,
  Plus,
  Edit3,
  Zap,
  Info
} from 'lucide-react';
import { ARCHITECTURE_SCENARIOS } from '../data/scenarios';
import { ArchitectureScenario, Framework, GenAIRisk, AIProjectManifest, ProjectAuditReport, SystemCategory } from '../types';
import { runProjectAuditAgainstXAxis } from '../utils/projectAuditEngine';
import { AuditPdfReportModal } from './AuditPdfReportModal';
import { ArchitecturePdfReportModal } from './ArchitecturePdfReportModal';
import { ProjectFormModal } from './ProjectFormModal';

interface ArchitectureSandboxProps {
  frameworks: Framework[];
  risks: GenAIRisk[];
  onApplyScenarioFilter: (scenario: ArchitectureScenario) => void;
  onOpenAiCustomThreatModel: (customDesc: string) => void;
}

// Clean JSON Schema Template / Schablone (Ohne Dummydaten)
const SAMPLE_JSON_TEMPLATE: AIProjectManifest = {
  $schema: "https://harmonaize.ai/schemas/aibom-manifest-v1.json",
  schemaVersion: "1.0.0-aibom-eu-annex4",
  id: "PROJEKT-ID-001",
  name: "[NAME DES KI-SYSTEMS EINTRAGEN]",
  version: "1.0.0",
  tagline: "[KURZBESCHREIBUNG / TAGLINE DES SYSTEMS]",
  category: "GENERATIVE_LLM_RAG",
  intendedPurpose: "[BESTIMMUNGSGEMÄSSE VERWENDUNG GEMÄSS EU AI ACT ART. 3 EINTRAGEN]",
  operationalDomain: "[EINSATZBEREICH / FACHBEREICH]",
  deploymentModel: "CLOUD_SAAS",
  technicalSpecs: {
    modelArchitecture: "[BASISMODELL & ARCHITEKTUR GEMÄSS ANHANG IV EINTRAGEN]",
    inputModality: ["Text-Prompts"],
    outputType: "Textuelle Antworten",
    isBiometricProcessing: false,
    hasRemoteIdentification: false,
    processesSensitiveData: false,
    syntheticMediaInvolved: false
  },
  declaredControls: {
    hasHumanInTheLoop: true,
    humanOversightMechanism: "[BESCHREIBUNG DER MENSCHLICHEN ÜBERWACHUNG / HITL PROZESS]",
    hasContinuousLogging: true,
    loggingRetentionDays: 180,
    hasAdversarialDefense: true,
    adversarialTechniques: "[SCHUTZMAßNAHMEN GEGEN INPUT-INJECTION & ATTACKS]",
    hasBiasTesting: true,
    biasMetricsReported: "[DISPARATE IMPACT / BIAS-EVALUIERUNG]",
    hasC2PASupport: false,
    hasEmergencyStop: true,
    hasDlpPiiScrubbing: true
  },
  knownLimitations: [
    "[LEISTUNGSEINSCHRÄNKUNGEN & GRENZEN DES KI-SYSTEMS EINTRAGEN]"
  ],
  falsePositiveImpact: "[AUSWIRKUNG UND RISIKOBEWERTUNG BEI FEHLERHAFTEN MODELLAUSGABEN]"
};

export const ArchitectureSandbox: React.FC<ArchitectureSandboxProps> = ({
  frameworks,
  risks,
  onApplyScenarioFilter,
  onOpenAiCustomThreatModel
}) => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(ARCHITECTURE_SCENARIOS[0].id);
  const [activeTab, setActiveTab] = useState<'SANDBOX' | 'AUDIT' | 'IMPORTER' | 'TEMPLATE'>('SANDBOX');
  
  // Custom Imported Project State
  const [importedProject, setImportedProject] = useState<AIProjectManifest | null>(null);
  const [customJsonInput, setCustomJsonInput] = useState<string>('');
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccessMsg, setImportSuccessMsg] = useState<string | null>(null);
  
  // Copy & PDF Modal States
  const [copiedTemplate, setCopiedTemplate] = useState(false);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);

  // File Input Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeScenario = ARCHITECTURE_SCENARIOS.find(s => s.id === selectedScenarioId) || ARCHITECTURE_SCENARIOS[0];

  // Robust parsing & normalization for uploaded JSON files or filled templates
  const processUploadedJsonText = async (text: string, fileName?: string) => {
    setImportError(null);
    setImportSuccessMsg(null);
    try {
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Die Datei enthält kein gültiges JSON-Objekt.');
      }

      let normalized: AIProjectManifest;
      if (parsed.name && (parsed.id || parsed.technicalSpecs || parsed.declaredControls)) {
        normalized = {
          $schema: parsed.$schema || "https://harmonaize.ai/schemas/aibom-manifest-v1.json",
          schemaVersion: parsed.schemaVersion || "1.0.0-aibom-eu-annex4",
          id: parsed.id || `manifest-${Date.now().toString().slice(-4)}`,
          name: parsed.name,
          version: parsed.version || '1.0.0',
          tagline: parsed.tagline || 'Importierte Schablone / AIBOM',
          category: parsed.category || 'GENERATIVE_LLM_RAG',
          intendedPurpose: parsed.intendedPurpose || 'Über JSON-Schablone importiert',
          operationalDomain: parsed.operationalDomain || 'Unternehmenseinsatz',
          deploymentModel: parsed.deploymentModel || 'CLOUD_SAAS',
          technicalSpecs: {
            modelArchitecture: parsed.technicalSpecs?.modelArchitecture || 'Transformer / LLM',
            inputModality: parsed.technicalSpecs?.inputModality || ['Text-Prompts'],
            outputType: parsed.technicalSpecs?.outputType || 'Textuelle Antworten',
            isBiometricProcessing: !!parsed.technicalSpecs?.isBiometricProcessing,
            hasRemoteIdentification: !!parsed.technicalSpecs?.hasRemoteIdentification,
            processesSensitiveData: !!parsed.technicalSpecs?.processesSensitiveData,
            syntheticMediaInvolved: !!parsed.technicalSpecs?.syntheticMediaInvolved,
            usesVectorDatabase: !!parsed.technicalSpecs?.usesVectorDatabase
          },
          declaredControls: {
            hasHumanInTheLoop: !!parsed.declaredControls?.hasHumanInTheLoop,
            humanOversightMechanism: parsed.declaredControls?.humanOversightMechanism || '',
            hasContinuousLogging: !!parsed.declaredControls?.hasContinuousLogging,
            loggingRetentionDays: parsed.declaredControls?.loggingRetentionDays || 180,
            hasAdversarialDefense: !!parsed.declaredControls?.hasAdversarialDefense,
            adversarialTechniques: parsed.declaredControls?.adversarialTechniques || '',
            hasBiasTesting: !!parsed.declaredControls?.hasBiasTesting,
            biasMetricsReported: parsed.declaredControls?.biasMetricsReported || '',
            hasC2PASupport: !!parsed.declaredControls?.hasC2PASupport,
            hasEmergencyStop: !!parsed.declaredControls?.hasEmergencyStop,
            hasDlpPiiScrubbing: !!parsed.declaredControls?.hasDlpPiiScrubbing,
            hasInputSanitization: !!parsed.declaredControls?.hasInputSanitization,
            hasOutputValidation: !!parsed.declaredControls?.hasOutputValidation,
            hasRateLimiting: !!parsed.declaredControls?.hasRateLimiting
          },
          knownLimitations: Array.isArray(parsed.knownLimitations) ? parsed.knownLimitations : [],
          falsePositiveImpact: parsed.falsePositiveImpact || ''
        };
      } else {
        const generatedName = parsed.name || parsed.title || fileName?.replace(/\.json$/i, '') || 'Importierte Schablone';
        normalized = {
          $schema: "https://harmonaize.ai/schemas/aibom-manifest-v1.json",
          schemaVersion: "1.0.0-aibom-eu-annex4",
          id: parsed.id || `import-${Date.now().toString().slice(-4)}`,
          name: generatedName,
          version: parsed.version || '1.0.0',
          tagline: parsed.tagline || 'Importierte Schablone',
          category: 'CUSTOM',
          intendedPurpose: parsed.intendedPurpose || 'Über JSON importiert',
          operationalDomain: 'Unternehmenseinsatz',
          deploymentModel: 'CLOUD_SAAS',
          technicalSpecs: {
            modelArchitecture: 'Deep Learning',
            inputModality: ['Text'],
            outputType: 'Text/Daten',
            isBiometricProcessing: false,
            hasRemoteIdentification: false,
            processesSensitiveData: false,
            syntheticMediaInvolved: false
          },
          declaredControls: {
            hasHumanInTheLoop: true,
            humanOversightMechanism: 'Manuelle Freigabe',
            hasContinuousLogging: true,
            loggingRetentionDays: 90,
            hasAdversarialDefense: false,
            adversarialTechniques: 'Keine',
            hasBiasTesting: false,
            biasMetricsReported: 'Keine',
            hasC2PASupport: false,
            hasEmergencyStop: true,
            hasDlpPiiScrubbing: false
          },
          knownLimitations: [],
          falsePositiveImpact: 'Ungeprüft'
        };
      }

      setImportedProject(normalized);
      setCustomJsonInput(JSON.stringify(normalized, null, 2));
      setImportSuccessMsg(`Befüllte Schablone "${normalized.name}" erfolgreich importiert und auditiert!`);
      setActiveTab('AUDIT');

      // Persist project on local server API
      fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(normalized)
      }).catch(err => console.warn('Konnte Projekt nicht auf Server speichern:', err));

    } catch (err: any) {
      setImportError(`JSON-Parsing-Fehler: ${err?.message || 'Unbekanntes Format'}`);
    }
  };

  // Convert current scenario into an AIProjectManifest if no custom project imported
  const currentManifest = useMemo<AIProjectManifest>(() => {
    if (importedProject) return importedProject;

    const isHighRisk = activeScenario.highRiskEuAiAct;
    return {
      schemaVersion: "1.0.0-aibom-eu-annex4",
      id: `MANIFEST-${activeScenario.id.toUpperCase()}`,
      name: activeScenario.name,
      version: "1.0.0",
      tagline: activeScenario.tagline,
      category: (activeScenario.systemType || "GENERATIVE_LLM_RAG") as SystemCategory,
      intendedPurpose: activeScenario.description,
      operationalDomain: isHighRisk ? "KRITISCHE_INFRASTRUKTUR_UND_ENTERPRISE" : "STANDARD_BUSINESS",
      deploymentModel: "CLOUD_SAAS",
      technicalSpecs: {
        modelArchitecture: activeScenario.architectureComponents.join(" + "),
        inputModality: ["Text", "JSON API"],
        outputType: "Strukturierte Modellausgaben",
        isBiometricProcessing: activeScenario.id.includes("biometric") || activeScenario.id.includes("vision"),
        hasRemoteIdentification: false,
        processesSensitiveData: isHighRisk || activeScenario.id.includes("hr") || activeScenario.id.includes("finanz"),
        syntheticMediaInvolved: activeScenario.id.includes("media") || activeScenario.id.includes("genai")
      },
      declaredControls: {
        hasHumanInTheLoop: !isHighRisk, // Triggers blocker on high risk scenario to showcase audit engine!
        humanOversightMechanism: !isHighRisk ? "Vier-Augen-Prinzip & Fachbereichs-Review" : undefined,
        hasContinuousLogging: true,
        loggingRetentionDays: 180,
        hasAdversarialDefense: !isHighRisk,
        adversarialTechniques: "Input-Sanitizer & Prompt-Shield",
        hasBiasTesting: true,
        biasMetricsReported: "Disparate Impact Ratio & Demographic Parity",
        hasC2PASupport: false,
        hasEmergencyStop: true,
        hasDlpPiiScrubbing: true
      },
      knownLimitations: ["Abhängig von Datenqualität der Quelldokumente", "Mögliche Halluzinationen bei Randfällen"],
      falsePositiveImpact: "Geringes bis mittleres Risiko bei Fehlbewertungen; Nachprüfung empfohlen."
    };
  }, [selectedScenarioId, importedProject, activeScenario]);

  // Run full 25-standard audit evaluation on current manifest
  const auditReport = useMemo<ProjectAuditReport>(() => {
    return runProjectAuditAgainstXAxis(currentManifest, frameworks);
  }, [currentManifest, frameworks]);

  const handleCopyTemplate = () => {
    navigator.clipboard.writeText(JSON.stringify(SAMPLE_JSON_TEMPLATE, null, 2));
    setCopiedTemplate(true);
    setTimeout(() => setCopiedTemplate(false), 2000);
  };

  const handleDownloadTemplate = () => {
    const jsonString = JSON.stringify(SAMPLE_JSON_TEMPLATE, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aibom_schema_template.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = () => {
    if (!customJsonInput.trim()) {
      setImportError("Bitte fügen Sie JSON-Inhalt ein oder wählen Sie eine Datei aus.");
      return;
    }
    processUploadedJsonText(customJsonInput);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      processUploadedJsonText(content, file.name);
    };
    reader.readAsText(file);
  };

  const handleResetImported = () => {
    setImportedProject(null);
    setCustomJsonInput('');
    setImportSuccessMsg(null);
    setImportError(null);
    setActiveTab('SANDBOX');
  };

  const getScenarioIcon = (iconName: string) => {
    switch (iconName) {
      case 'MessageSquare': return <MessageSquare className="w-5 h-5 text-blue-600" />;
      case 'Terminal': return <Terminal className="w-5 h-5 text-purple-600" />;
      case 'Building2': return <Building2 className="w-5 h-5 text-emerald-600" />;
      case 'Network': return <Network className="w-5 h-5 text-amber-600" />;
      default: return <Cpu className="w-5 h-5 text-slate-700" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Hidden File Input for header actions */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileUpload}
        className="hidden"
        id="sandbox-header-file-input"
      />
      
      {/* Sandbox Navigation & Header */}
      <div className="p-6 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-2xl shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Cpu className="w-64 h-64 text-blue-400" />
        </div>

        <div className="relative z-10 space-y-4 max-w-5xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold border border-blue-500/30">
              <Cpu className="w-3.5 h-3.5 text-blue-400" />
              <span>Architektur-Sandbox, Projekt-Importer & Live-Auditor</span>
            </div>

            {importedProject && (
              <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Custom Projekt aktiv: {importedProject.name}</span>
                <button 
                  onClick={handleResetImported}
                  className="ml-1 text-slate-400 hover:text-white underline cursor-pointer"
                >
                  Zurücksetzen
                </button>
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
            Architektur-Bedrohungsanalyse & Prüfprogramm
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Analysieren Sie KI-Referenzarchitekturen, importieren Sie eigene AIBOM-Manifeste per JSON oder nutzen Sie das vollständige 25-Standards-Prüfprogramm zur Generierung behördlicher Auditberichte.
          </p>

          {/* Direct Action Bar - Exactly matching Projekt-Prüfung layout */}
          <div className="pt-1 flex flex-wrap items-center gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
              title="Befüllte JSON-Schablone auswählen und sofort prüfen"
            >
              <Upload className="w-4 h-4" />
              <span>Befüllte Schablone (.json) importieren</span>
            </button>

            <button
              onClick={() => setIsFormModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
              title="Geführte Formular-Maske öffnen um Schablone online auszufüllen"
            >
              <Plus className="w-4 h-4" />
              <span>Schablone online ausfüllen</span>
            </button>

            <button
              onClick={handleDownloadTemplate}
              className="flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/20 text-slate-200 rounded-xl text-xs font-semibold transition-all cursor-pointer border border-white/10"
              title="Leere Muster-Schablone als .json herunterladen"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Muster-Schablone (.json)</span>
            </button>

            <button
              onClick={() => setIsPdfModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer border border-purple-400/30"
              title="Systemarchitektur & Bedrohungsanalyse als PDF-Dossier exportieren"
            >
              <Download className="w-4 h-4 text-purple-200" />
              <span>PDF-Architekturdossier</span>
            </button>
          </div>

          {/* Tab Navigation Buttons */}
          <div className="pt-2 flex flex-wrap gap-2 text-xs">
            <button
              onClick={() => setActiveTab('SANDBOX')}
              className={`px-3.5 py-2 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'SANDBOX'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200'
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span>1. Architektur-Szenarien</span>
            </button>

            <button
              onClick={() => setActiveTab('AUDIT')}
              className={`px-3.5 py-2 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'AUDIT'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>2. Live-Prüfprogramm ({auditReport.overallScorePercent}%)</span>
            </button>

            <button
              onClick={() => setActiveTab('IMPORTER')}
              className={`px-3.5 py-2 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'IMPORTER'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200'
              }`}
            >
              <Upload className="w-4 h-4 text-amber-400" />
              <span>3. Projekt-Importer (AIBOM / JSON)</span>
            </button>

            <button
              onClick={() => setActiveTab('TEMPLATE')}
              className={`px-3.5 py-2 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'TEMPLATE'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200'
              }`}
            >
              <FileCode className="w-4 h-4 text-purple-400" />
              <span>4. JSON-Schablone (Vorlage)</span>
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: ARCHITEKTUR SZENARIEN */}
      {activeTab === 'SANDBOX' && (
        <div className="space-y-6">
          {/* Szenarien-Karten */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ARCHITECTURE_SCENARIOS.map(sc => {
              const isSelected = sc.id === selectedScenarioId && !importedProject;
              return (
                <div
                  key={sc.id}
                  id={`scenario-card-${sc.id}`}
                  onClick={() => {
                    setSelectedScenarioId(sc.id);
                    setImportedProject(null);
                  }}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                    isSelected
                      ? 'bg-blue-50/70 border-blue-400 shadow-xs ring-1 ring-blue-400'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="p-2 bg-slate-100 rounded-lg">
                        {getScenarioIcon(sc.iconName)}
                      </div>
                      {sc.highRiskEuAiAct ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          EU AI Act Hochrisiko
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Standardrisiko
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="font-bold text-sm text-slate-900 line-clamp-1">{sc.name}</h3>
                      <div className="text-[11px] text-slate-500 line-clamp-1">{sc.tagline}</div>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {sc.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{sc.relevantRiskIds.length} Kernrisiken</span>
                    <span className="font-semibold text-blue-600">Details anzeigen →</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Detailbereich des aktiven Szenarios */}
          <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900">{currentManifest.name}</h2>
                  {activeScenario.highRiskEuAiAct && (
                    <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                      Einstufung: Hochrisiko-KI-System (EU AI Act)
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-1">{currentManifest.intendedPurpose}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setActiveTab('AUDIT')}
                  className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Audit-Lauf durchführen ({auditReport.overallScorePercent}%)</span>
                </button>

                <button
                  onClick={() => onApplyScenarioFilter(activeScenario)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
                >
                  <Filter className="w-3.5 h-3.5" />
                  <span>Crosswalk filtern</span>
                </button>
              </div>
            </div>

            {/* Komponenten & Guardrails */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-slate-500" />
                  Architektur-Komponenten
                </span>
                <div className="space-y-2">
                  {activeScenario.architectureComponents.map((comp, idx) => (
                    <div key={idx} className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                      <span>{comp}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Empfohlene Schutzmaßnahmen & Guardrails
                </span>
                <div className="space-y-2">
                  {activeScenario.specialGuardrails.map((guard, idx) => (
                    <div key={idx} className="flex items-start gap-2 p-2.5 bg-emerald-50/50 rounded-xl border border-emerald-200 text-xs text-slate-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{guard}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIVE PRÜFPROGRAMM & REPORTING */}
      {activeTab === 'AUDIT' && (
        <div className="space-y-6">
          {/* Audit Score Dashboard Header */}
          <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
                  Aktiver Prüfgegenstand im Live-Audit:
                </span>
                <h2 className="text-xl font-extrabold text-slate-900">
                  {currentManifest.name} ({currentManifest.version})
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Geprüft gegen alle {frameworks.length} KI-Compliance-Standards & Security-Plugins
                </p>
              </div>

              <button
                onClick={() => setIsPdfModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-sm transition-all cursor-pointer shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>PDF-Auditbericht exportieren</span>
              </button>
            </div>

            {/* Score Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">EU AI Act Einstufung</span>
                <span className={`inline-block px-2 py-1 rounded text-xs font-extrabold ${
                  auditReport.riskClassificationEuAiAct === 'HIGH_RISK' 
                    ? 'bg-rose-100 text-rose-800 border border-rose-300'
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                }`}>
                  {auditReport.riskClassificationEuAiAct === 'HIGH_RISK' ? '🚨 HOCHRISIKO-SYSTEM' : '✅ STANDARD-RISIKO'}
                </span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Gesamt-Compliance-Score</span>
                <div className="text-2xl font-extrabold text-slate-900">
                  {auditReport.overallScorePercent}%
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Kritische Blocker</span>
                <div className="text-2xl font-extrabold text-rose-600">
                  {auditReport.blockerCount}
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Warnungen & Empfehlungen</span>
                <div className="text-2xl font-extrabold text-amber-600">
                  {auditReport.warningCount}
                </div>
              </div>
            </div>
          </div>

          {/* Audit Findings List */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <ShieldAlert className="w-5 h-5 text-rose-600" />
              <span>Detaillierte Feststellungen & Sanierungsvorgaben ({auditReport.findings.length})</span>
            </h3>

            <div className="space-y-3">
              {auditReport.findings.map((f, idx) => (
                <div 
                  key={idx} 
                  className={`p-4 rounded-xl border space-y-2 ${
                    f.severity === 'BLOCKER' 
                      ? 'bg-rose-50/60 border-rose-200 text-rose-950' 
                      : f.severity === 'WARNING'
                        ? 'bg-amber-50/60 border-amber-200 text-amber-950'
                        : 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded border uppercase ${
                        f.severity === 'BLOCKER' ? 'bg-rose-600 text-white border-rose-700' : 'bg-amber-500 text-white border-amber-600'
                      }`}>
                        {f.severity}
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-700 bg-white/80 px-2 py-0.5 rounded border border-slate-200">
                        {f.frameworkName} • {f.clauseId}
                      </span>
                    </div>
                  </div>

                  <h4 className="font-extrabold text-sm text-slate-900">{f.title}</h4>
                  <p className="text-xs text-slate-700 leading-relaxed">{f.plainLanguageExplanation}</p>

                  <div className="p-2.5 bg-white/80 rounded-lg border border-slate-200 text-xs space-y-1">
                    <span className="font-bold text-emerald-800 block">🛠️ Technische Behebung & TOM:</span>
                    <p className="text-slate-700 font-mono text-[11px] leading-relaxed">{f.technicalRemediation}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PROJEKT-IMPORTER */}
      {activeTab === 'IMPORTER' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <Upload className="w-5 h-5 text-amber-600" />
                <span>Befüllte Schablone (AIBOM / JSON-Manifest) importieren</span>
              </h3>
              <p className="text-xs text-slate-600">
                Wählen Sie eine der folgenden Optionen, um Ihre befüllte Schablone zu laden oder direkt online im geführten Formular auszufüllen:
              </p>
            </div>

            <button
              onClick={() => setIsFormModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Formular-Assistent öffnen</span>
            </button>
          </div>

          {importError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{importError}</span>
            </div>
          )}

          {importSuccessMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{importSuccessMsg}</span>
            </div>
          )}

          <div className="space-y-4">
            {/* File Upload Box */}
            <div className="p-6 border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl text-center bg-slate-50/50 hover:bg-blue-50/30 transition-all cursor-pointer">
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleFileUpload}
                className="hidden"
                id="sandbox-json-file-input"
              />
              <label htmlFor="sandbox-json-file-input" className="cursor-pointer space-y-2 block">
                <FileJson className="w-10 h-10 text-emerald-600 mx-auto" />
                <div className="text-sm font-extrabold text-slate-900">
                  Option A: Befüllte <code className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-mono">.json</code> Datei hier hochladen / ablegen
                </div>
                <div className="text-xs text-slate-500 max-w-md mx-auto">
                  Unterstützt AIBOM-Manifeste v1.0, EU AI Act Annex IV, CycloneDX & ISO 42001 Datenstrukturen
                </div>
              </label>
            </div>

            {/* Direct Textarea */}
            <div className="space-y-1.5">
              <label htmlFor="sandbox-json-textarea" className="text-xs font-bold text-slate-700 flex items-center justify-between">
                <span>Option B: JSON-Code der befüllten Schablone direkt einfügen:</span>
                <span className="text-[11px] font-normal text-slate-500">Strg+V / Cmd+V</span>
              </label>
              <textarea
                id="sandbox-json-textarea"
                rows={10}
                value={customJsonInput}
                onChange={(e) => setCustomJsonInput(e.target.value)}
                placeholder='{\n  "name": "Mein Custom KI-Projekt",\n  "version": "1.0.0",\n  "technicalSpecs": { ... },\n  "declaredControls": { ... }\n}'
                className="w-full p-3 font-mono text-xs bg-slate-950 text-emerald-400 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600 leading-relaxed"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => setIsFormModalOpen(true)}
                className="text-xs text-blue-600 font-bold hover:underline cursor-pointer flex items-center gap-1"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Lieber online im geführten Formular ausfüllen?</span>
              </button>

              <button
                onClick={handleImportJson}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-sm transition-all cursor-pointer flex items-center gap-2"
              >
                <Play className="w-4 h-4" />
                <span>Befüllte Schablone importieren & Sofort-Audit starten</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: JSON SCHABLONE (VORLAGE) */}
      {activeTab === 'TEMPLATE' && (
        <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <FileCode className="w-5 h-5 text-purple-400" />
                <h3 className="font-extrabold text-base">
                  Muster-Schablone für Ihr KI-Projekt (JSON / AIBOM)
                </h3>
              </div>
              <p className="text-xs text-slate-400">
                Verwenden Sie diese Struktur als Vorlage für Ihre eigenen KI-Anwendungen, befüllen Sie sie mit Ihren Daten und laden Sie sie im Importer hoch.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyTemplate}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-xs"
              >
                {copiedTemplate ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTemplate ? 'Kopiert!' : 'Muster kopieren'}</span>
              </button>

              <button
                onClick={handleDownloadTemplate}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-xs border border-slate-700"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download (.json)</span>
              </button>
            </div>
          </div>

          <pre className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 font-mono text-xs overflow-x-auto leading-relaxed max-h-[500px]">
            {JSON.stringify(SAMPLE_JSON_TEMPLATE, null, 2)}
          </pre>
        </div>
      )}

      {/* Architecture & Threat Model PDF Export Modal */}
      {isPdfModalOpen && (
        <ArchitecturePdfReportModal
          isOpen={isPdfModalOpen}
          onClose={() => setIsPdfModalOpen(false)}
          scenario={activeScenario}
          project={currentManifest}
          risks={risks}
          frameworks={frameworks}
        />
      )}

      {/* Project Form / Wizard Modal */}
      {isFormModalOpen && (
        <ProjectFormModal
          isOpen={isFormModalOpen}
          onClose={() => setIsFormModalOpen(false)}
          onSave={(manifest) => {
            setImportedProject(manifest);
            setCustomJsonInput(JSON.stringify(manifest, null, 2));
            setImportSuccessMsg(`Projekt "${manifest.name}" erfolgreich gespeichert & auditiert!`);
            setActiveTab('AUDIT');
            setIsFormModalOpen(false);
            fetch('/api/projects', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(manifest)
            }).catch(err => console.warn('Konnte Projekt nicht auf Server speichern:', err));
          }}
          initialData={importedProject}
        />
      )}

    </div>
  );
};


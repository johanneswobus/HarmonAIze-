import React, { useState, useRef, useMemo } from 'react';
import {
  FolderKanban,
  Upload,
  Download,
  Plus,
  Check,
  Copy,
  Trash2,
  Edit3,
  Play,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  FileCode,
  CheckCircle2,
  Layers,
  Bot,
  ScanFace,
  Database,
  Search,
  ArrowRight,
  FileText,
  Activity,
  Cpu,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Info,
  CheckSquare
} from 'lucide-react';
import { AIProjectManifest, SystemCategory } from '../types';
import { SAMPLE_PROJECTS } from '../data/sampleProjects';
import { ProjectFormModal } from './ProjectFormModal';

interface ProjectsManagerViewProps {
  projects: AIProjectManifest[];
  activeProjectId: string;
  onSelectActiveProject: (projectId: string) => void;
  onSaveProject: (project: AIProjectManifest) => void;
  onDeleteProject: (projectId: string) => void;
  onNavigateToAudit: (projectId?: string) => void;
  onNavigateToDsgai?: (projectId?: string) => void;
  onAddLogEvent?: (event: any) => void;
}

export const ProjectsManagerView: React.FC<ProjectsManagerViewProps> = ({
  projects,
  activeProjectId,
  onSelectActiveProject,
  onSaveProject,
  onDeleteProject,
  onNavigateToAudit,
  onNavigateToDsgai,
  onAddLogEvent
}) => {
  // Navigation / Tabs in Projects Manager
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'TEMPLATES' | 'UPLOAD'>('OVERVIEW');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('ALL');
  
  // Modals & State
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<AIProjectManifest | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<AIProjectManifest | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  
  // Drag & Drop
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [rawJsonInput, setRawJsonInput] = useState('');
  const [rawJsonError, setRawJsonError] = useState<string | null>(null);

  // Aktives Projekt ermitteln
  const activeProject = useMemo(() => {
    return projects.find(p => p.id === activeProjectId) || projects[0] || null;
  }, [projects, activeProjectId]);

  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  // Gefilterte Projekte
  const filteredProjects = useMemo(() => {
    return projects.filter(p => {
      const matchesSearch = searchQuery.trim() === '' || 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.tagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.operationalDomain.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategoryFilter === 'ALL' || p.category === selectedCategoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [projects, searchQuery, selectedCategoryFilter]);

  // JSON File Upload Handler
  const handleFileUpload = (file: File) => {
    if (!file.name.endsWith('.json')) {
      showNotification('error', 'Ungültiges Dateiformat. Bitte laden Sie eine .json Manifest-Datei hoch.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = JSON.parse(content);
        validateAndImportProject(parsed, file.name);
      } catch (err: any) {
        showNotification('error', `Fehler beim Parsen der JSON-Datei: ${err.message}`);
      }
    };
    reader.readAsText(file);
  };

  // JSON Validierung & Import
  const validateAndImportProject = (parsed: any, sourceName?: string) => {
    if (!parsed.name || typeof parsed.name !== 'string') {
      showNotification('error', 'Ungültiges AIBOM-Manifest: Feld "name" fehlt oder ist ungültig.');
      return;
    }

    const importedProject: AIProjectManifest = {
      $schema: parsed.$schema || 'https://json-schema.org/draft/2020-12/schema',
      schemaVersion: parsed.schemaVersion || '1.0.0-aibom-eu-annex4',
      id: parsed.id || `proj-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: parsed.name,
      projectName: parsed.name,
      version: parsed.version || '1.0.0',
      tagline: parsed.tagline || 'Importiertes KI-System-Manifest',
      category: (parsed.category as SystemCategory) || 'GENERATIVE_LLM_RAG',
      intendedPurpose: parsed.intendedPurpose || 'Vom Benutzer importiertes KI-System.',
      operationalDomain: parsed.operationalDomain || 'Allgemeiner Produktiveinsatz',
      deploymentModel: parsed.deploymentModel || 'CLOUD_SAAS',
      technicalSpecs: {
        modelArchitecture: parsed.technicalSpecs?.modelArchitecture || 'Nicht näher spezifiziert',
        inputModality: Array.isArray(parsed.technicalSpecs?.inputModality) ? parsed.technicalSpecs.inputModality : ['Text-Prompts'],
        outputType: parsed.technicalSpecs?.outputType || 'Text-Ausgabe / Predictions',
        isBiometricProcessing: !!parsed.technicalSpecs?.isBiometricProcessing,
        hasRemoteIdentification: !!parsed.technicalSpecs?.hasRemoteIdentification,
        processesSensitiveData: !!parsed.technicalSpecs?.processesSensitiveData,
        syntheticMediaInvolved: !!parsed.technicalSpecs?.syntheticMediaInvolved,
        usesVectorDatabase: !!parsed.technicalSpecs?.usesVectorDatabase,
        usesAutonomousTools: !!parsed.technicalSpecs?.usesAutonomousTools,
        usesMultiAgentNetwork: !!parsed.technicalSpecs?.usesMultiAgentNetwork,
        hasCodeInterpreter: !!parsed.technicalSpecs?.hasCodeInterpreter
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
        hasInputSanitization: parsed.declaredControls?.hasInputSanitization !== false,
        hasOutputValidation: parsed.declaredControls?.hasOutputValidation !== false,
        hasRateLimiting: parsed.declaredControls?.hasRateLimiting !== false,
        hasSandboxedTools: !!parsed.declaredControls?.hasSandboxedTools,
        hasMultiAgentZeroTrust: !!parsed.declaredControls?.hasMultiAgentZeroTrust,
        hasVectorAclAndTenantIsolation: !!parsed.declaredControls?.hasVectorAclAndTenantIsolation,
        hasEgressFilter: !!parsed.declaredControls?.hasEgressFilter,
        hasMachineUnlearningPolicy: !!parsed.declaredControls?.hasMachineUnlearningPolicy
      },
      knownLimitations: Array.isArray(parsed.knownLimitations) ? parsed.knownLimitations : [],
      falsePositiveImpact: parsed.falsePositiveImpact || ''
    };

    onSaveProject(importedProject);
    onSelectActiveProject(importedProject.id);
    showNotification('success', `Projekt "${importedProject.name}" erfolgreich importiert und als aktives System deklariert!`);
    
    if (onAddLogEvent) {
      onAddLogEvent({
        eventType: 'PROJECT_IMPORTED',
        actionTitle: `KI-Projektmanifest importiert: ${importedProject.name}`,
        targetId: importedProject.id,
        targetTitle: importedProject.name,
        details: `Importiert aus ${sourceName || 'JSON'}. Kategorie: ${importedProject.category}, Version: ${importedProject.version}`
      });
    }

    setRawJsonInput('');
    setRawJsonError(null);
    setActiveTab('OVERVIEW');
  };

  // Raw JSON Import
  const handleImportRawJson = () => {
    try {
      setRawJsonError(null);
      const parsed = JSON.parse(rawJsonInput);
      validateAndImportProject(parsed, 'Direkteingabe');
    } catch (e: any) {
      setRawJsonError(`Syntax-Fehler im JSON: ${e.message}`);
    }
  };

  // Projekt duplizieren
  const handleDuplicate = (proj: AIProjectManifest) => {
    const copy: AIProjectManifest = {
      ...proj,
      id: `proj-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: `${proj.name} (Kopie)`,
      projectName: `${proj.name} (Kopie)`,
      version: `${proj.version || '1.0.0'}-copy`
    };
    onSaveProject(copy);
    onSelectActiveProject(copy.id);
    showNotification('success', `Kopie von "${proj.name}" erstellt und aktiviert.`);
  };

  // Projekt als JSON exportieren / herunterladen
  const handleExportProjectJson = (proj: AIProjectManifest) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(proj, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `aibom_${proj.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showNotification('info', `Manifest "${proj.name}" als JSON heruntergeladen.`);
  };

  // Schablone als neues Projekt übernehmen
  const handleAdoptTemplate = (template: AIProjectManifest) => {
    const newProject: AIProjectManifest = {
      ...template,
      id: `proj-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: `${template.name} (Mein System)`,
      projectName: `${template.name} (Mein System)`
    };
    onSaveProject(newProject);
    onSelectActiveProject(newProject.id);
    showNotification('success', `Schablone "${template.name}" übernommen und als aktives Projekt deklariert!`);
    setActiveTab('OVERVIEW');
  };

  // Vordefinierte Schablonen
  const TEMPLATES: { title: string; subtitle: string; icon: any; badge: string; badgeColor: string; project: AIProjectManifest; desc: string }[] = [
    {
      title: 'Agentic AI & Multi-Agent Orchestrator',
      subtitle: 'Autonome Workflows, Tool Calling & MicroVM Sandboxing',
      icon: Bot,
      badge: 'Agentic 2026',
      badgeColor: 'bg-purple-100 text-purple-800 border-purple-300',
      desc: 'System mit MCP-Servern, dynamischer Tool-Ausführung, MicroVM-Isolation und Zero-Trust Multi-Agent Kommunikation.',
      project: SAMPLE_PROJECTS.find(p => p.id === 'proj-aethelgard-agent') || SAMPLE_PROJECTS[0]
    },
    {
      title: 'Biometrische Identifikation & rPPG Liveness',
      subtitle: 'Remote-Biometrie & Anti-Deepfake (Art. 6 / Anhang III)',
      icon: ScanFace,
      badge: 'EU Hochrisiko',
      badgeColor: 'bg-rose-100 text-rose-800 border-rose-300',
      desc: 'Optische Puls- & Mikrozirkulations-Biometrie zur Liveness-Detektion & Identitätsprüfung im Video-Ident-Verfahren.',
      project: SAMPLE_PROJECTS.find(p => p.id === 'proj-dnid-rppg') || SAMPLE_PROJECTS[0]
    },
    {
      title: 'Enterprise Generative LLM & RAG Pipeline',
      subtitle: 'Vektordatenbank, Mandantentrennung & DLP PII-Maskierung',
      icon: Database,
      badge: 'DSGAI & ISO 42001',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-300',
      desc: 'Wissensmanagement mit Milvus Vector DB, granularen Vektor-ACLs, PII-Maskierung und WORM-Audit-Logging.',
      project: SAMPLE_PROJECTS.find(p => p.id === 'proj-omnisearch-rag') || SAMPLE_PROJECTS[0]
    },
    {
      title: 'FinTech Credit Scoring & Betrugserkennung',
      subtitle: 'Prädiktives Scoring, Bias-Testing & BaFin/FINRA Compliance',
      icon: Activity,
      badge: 'BaFin / FINRA',
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
      desc: 'Kreditwürdigkeitsprüfung und Betrugsfrüherkennung mit Erklärbarkeits-Reports und Fairness-Audits.',
      project: SAMPLE_PROJECTS.find(p => p.id === 'proj-finscore-credit') || SAMPLE_PROJECTS[0]
    },
    {
      title: 'Medizinische Onkologie Vision Diagnostik',
      subtitle: 'Software as a Medical Device (MDR IIa / SaMD)',
      icon: ShieldCheck,
      badge: 'MDR SaMD',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      desc: 'Radiologische Bildanalyse zur Früherkennung maligner Läsionen mit zwingender 4-Augen-Freigabe durch Fachärzte.',
      project: SAMPLE_PROJECTS.find(p => p.id === 'proj-mediscan-onco') || SAMPLE_PROJECTS[0]
    }
  ];

  // Zählung aktiver Schutzmaßnahmen für ein Projekt
  const getActiveControlsCount = (proj: AIProjectManifest) => {
    const c = proj.declaredControls;
    let count = 0;
    if (c.hasHumanInTheLoop) count++;
    if (c.hasContinuousLogging) count++;
    if (c.hasAdversarialDefense) count++;
    if (c.hasBiasTesting) count++;
    if (c.hasEmergencyStop) count++;
    if (c.hasDlpPiiScrubbing) count++;
    if (c.hasSandboxedTools) count++;
    if (c.hasMultiAgentZeroTrust) count++;
    if (c.hasVectorAclAndTenantIsolation) count++;
    if (c.hasEgressFilter) count++;
    return count;
  };

  return (
    <div className="space-y-6">
      
      {/* Toast Notification */}
      {notification && (
        <div className={`p-4 rounded-2xl border flex items-center justify-between shadow-lg transition-all ${
          notification.type === 'success' 
            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
            : notification.type === 'error'
            ? 'bg-rose-50 border-rose-300 text-rose-900'
            : 'bg-blue-50 border-blue-300 text-blue-900'
        }`}>
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold">
            {notification.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
            {notification.type === 'error' && <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />}
            {notification.type === 'info' && <Info className="w-5 h-5 text-blue-600 shrink-0" />}
            <span>{notification.message}</span>
          </div>
          <button 
            onClick={() => setNotification(null)}
            className="text-xs font-bold px-2 py-1 rounded-lg hover:bg-black/5 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Header Card */}
      <div className="p-6 bg-white border border-slate-200 rounded-3xl shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-indigo-50 border border-indigo-200 rounded-2xl text-indigo-700">
                <FolderKanban className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  KI-Projektmanagement & AIBOM-Manifeste
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Zentrale Verwaltung aller KI-Systeme nach EU AI Act Anhang IV, ISO 42001 & EDPB DSGAI 2026.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setEditingProject(null);
                setIsFormModalOpen(true);
              }}
              className="px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Neues Projekt anlegen</span>
            </button>

            <button
              onClick={() => setActiveTab('UPLOAD')}
              className="px-4 py-2.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold hover:bg-indigo-100 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>JSON einladen / Upload</span>
            </button>

            <button
              onClick={() => setActiveTab('TEMPLATES')}
              className="px-4 py-2.5 bg-purple-50 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold hover:bg-purple-100 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Schablonen ({TEMPLATES.length})</span>
            </button>
          </div>
        </div>

        {/* Global Active Project Declaration Banner */}
        {activeProject ? (
          <div className="p-4 bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl border border-slate-800 shadow-md">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Aktives Projekt (Systemweit deklariert)
                  </span>

                  <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-white/10 text-slate-200 border border-white/10">
                    v{activeProject.version}
                  </span>

                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
                    {activeProject.category}
                  </span>

                  {activeProject.technicalSpecs.isBiometricProcessing && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/30 text-rose-200 border border-rose-400/30">
                      Biometrie / Hochrisiko
                    </span>
                  )}
                  {activeProject.technicalSpecs.usesMultiAgentNetwork && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-500/30 text-purple-200 border border-purple-400/30">
                      Agentic AI
                    </span>
                  )}
                </div>

                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  {activeProject.name}
                </h3>
                <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                  {activeProject.intendedPurpose}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 pt-1">
                  <span>Modell: <strong className="text-white font-mono">{activeProject.technicalSpecs.modelArchitecture}</strong></span>
                  <span>•</span>
                  <span>Einsatz: <strong className="text-white">{activeProject.deploymentModel}</strong></span>
                  <span>•</span>
                  <span>TOMs aktiv: <strong className="text-emerald-400">{getActiveControlsCount(activeProject)} von 10</strong></span>
                </div>
              </div>

              {/* Direct Link Actions for Active Project */}
              <div className="flex flex-wrap lg:flex-col gap-2 shrink-0">
                <button
                  onClick={() => onNavigateToAudit(activeProject.id)}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Jetzt Audit prüfen</span>
                </button>

                {onNavigateToDsgai && (
                  <button
                    onClick={() => onNavigateToDsgai(activeProject.id)}
                    className="px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-white/10"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                    <span>DSGAI 2026 Audit</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    setEditingProject(activeProject);
                    setIsFormModalOpen(true);
                  }}
                  className="px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-white/10"
                >
                  <Edit3 className="w-3.5 h-3.5 text-slate-300" />
                  <span>Spezifikation bearbeiten</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl border border-slate-800 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                Status: Keine Dummydatensätze aktiv
              </span>
              <h3 className="text-sm sm:text-base font-bold text-white">
                Saubere Arbeitsumgebung bereit für Ihre KI-System-JSONs
              </h3>
              <p className="text-xs text-slate-300">
                Laden Sie Ihr eigenes Projekt-JSON hoch, übernehmen Sie bei Bedarf eine Schablone oder legen Sie ein neues Projekt an.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setActiveTab('UPLOAD')}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>JSON einladen</span>
              </button>
              <button
                onClick={() => setActiveTab('TEMPLATES')}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border border-slate-700"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                <span>Schablonen</span>
              </button>
            </div>
          </div>
        )}

        {/* Sub-Tabs: Übersicht, Schablonen, JSON-Upload */}
        <div className="flex items-center gap-2 border-b border-slate-200 pt-2">
          {[
            { id: 'OVERVIEW', label: `Projekte (${projects.length})`, icon: FolderKanban },
            { id: 'TEMPLATES', label: `Schablonen & Vorlagen (${TEMPLATES.length})`, icon: Sparkles },
            { id: 'UPLOAD', label: 'JSON einladen & Import', icon: Upload }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`pb-3 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
                  isActive
                    ? 'border-indigo-600 text-indigo-700'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: ÜBERSICHT ALLER PROJEKTE */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-4">
          
          {/* Search and Filters */}
          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Projektname, ID oder Modell suchen..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-2 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Category Filter Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">Kategorie:</span>
              {[
                { id: 'ALL', label: 'Alle' },
                { id: 'GENERATIVE_LLM_RAG', label: 'Generative LLM' },
                { id: 'BIOMETRIC_VISION', label: 'Biometrie / Vision' },
                { id: 'AUTONOMOUS_AGENT', label: 'Agentic AI' },
                { id: 'PREDICTIVE_ANALYTICS', label: 'Predictive' }
              ].map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategoryFilter(cat.id)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedCategoryFilter === cat.id
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Project Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProjects.map((proj) => {
              const isActive = proj.id === activeProjectId;
              const activeControlsCount = getActiveControlsCount(proj);

              return (
                <div
                  key={proj.id}
                  className={`p-5 rounded-3xl border transition-all flex flex-col justify-between space-y-4 ${
                    isActive
                      ? 'bg-indigo-50/40 border-indigo-400 shadow-md ring-2 ring-indigo-500/20'
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Header Badges */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200 truncate">
                        {proj.id}
                      </span>

                      {isActive ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1 shadow-2xs">
                          <Check className="w-3 h-3 text-emerald-600 stroke-[3]" />
                          AKTIV
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            onSelectActiveProject(proj.id);
                            showNotification('success', `"${proj.name}" ist jetzt als aktives System deklariert.`);
                          }}
                          className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200 transition-all cursor-pointer"
                        >
                          Aktivieren
                        </button>
                      )}
                    </div>

                    {/* Title & Tagline */}
                    <div>
                      <h4 className="font-extrabold text-base text-slate-900 leading-snug line-clamp-2">
                        {proj.name}
                      </h4>
                      <p className="text-xs text-slate-500 pt-1 line-clamp-2">
                        {proj.tagline || proj.intendedPurpose}
                      </p>
                    </div>

                    {/* Specs Tags */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                        {proj.category}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-600">
                        v{proj.version}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
                        {proj.deploymentModel}
                      </span>
                      {proj.technicalSpecs.isBiometricProcessing && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                          Biometrie
                        </span>
                      )}
                      {proj.technicalSpecs.usesMultiAgentNetwork && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                          Agentic AI
                        </span>
                      )}
                    </div>

                    {/* Controls Readiness Bar */}
                    <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-bold text-slate-600">
                        <span>Implementierte Schutzmaßnahmen:</span>
                        <span className="font-mono text-slate-900">{activeControlsCount} / 10</span>
                      </div>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-emerald-500 h-1.5 rounded-full transition-all"
                          style={{ width: `${(activeControlsCount / 10) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          onSelectActiveProject(proj.id);
                          onNavigateToAudit(proj.id);
                        }}
                        className="flex-1 py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Audit durchführen</span>
                      </button>

                      <button
                        onClick={() => {
                          setEditingProject(proj);
                          setIsFormModalOpen(true);
                        }}
                        className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all cursor-pointer"
                        title="Projekt konfigurieren & bearbeiten"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDuplicate(proj)}
                        className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all cursor-pointer"
                        title="Projekt duplizieren"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleExportProjectJson(proj)}
                        className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all cursor-pointer"
                        title="Als JSON herunterladen"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>

                      {onDeleteProject && (
                        <button
                          onClick={() => setProjectToDelete(proj)}
                          className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl transition-all cursor-pointer"
                          title="Projekt löschen"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {projects.length === 0 && (
            <div className="p-8 sm:p-12 bg-white border border-slate-200 rounded-3xl text-center space-y-6 shadow-xs">
              <div className="w-16 h-16 bg-slate-100 text-slate-500 rounded-3xl flex items-center justify-center mx-auto border border-slate-200">
                <FolderKanban className="w-8 h-8 text-slate-700" />
              </div>

              <div className="max-w-xl mx-auto space-y-2">
                <h3 className="text-xl font-black text-slate-900">
                  Keine Projekte vorhanden
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Es sind keine Dummydatensätze aktiv. Sie können jetzt Ihr eigenes KI-System-JSON hochladen, eine Vorlage aus den Schablonen als Ausgangspunkt wählen oder ein System manuell anlegen.
                </p>
              </div>

              {/* Integrierte Upload & Dropzone */}
              <div 
                onDragOver={(e) => { e.preventDefault(); setIsDraggingOver(true); }}
                onDragLeave={() => setIsDraggingOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingOver(false);
                  if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                    handleFileUpload(e.dataTransfer.files[0]);
                  }
                }}
                className={`max-w-xl mx-auto p-8 rounded-2xl border-2 border-dashed transition-all cursor-pointer ${
                  isDraggingOver 
                    ? 'border-indigo-500 bg-indigo-50/70 scale-[1.01]' 
                    : 'border-slate-300 bg-slate-50/60 hover:bg-slate-50 hover:border-slate-400'
                }`}
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="flex flex-col items-center gap-3">
                  <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-xs text-indigo-600">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <span className="font-bold text-sm text-slate-800 block">
                      Eigenes Projekt-JSON hierher ziehen oder klicken
                    </span>
                    <span className="text-xs text-slate-400 block">
                      Unterstützt AI-Project-Manifest, AIBOM, EU AI Act Anhang IV
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  <span>JSON-Datei auswählen</span>
                </button>

                <button
                  onClick={() => {
                    setEditingProject(null);
                    setIsFormModalOpen(true);
                  }}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Projekt manuell anlegen</span>
                </button>

                <button
                  onClick={() => setActiveTab('TEMPLATES')}
                  className="px-4 py-2.5 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-purple-500" />
                  <span>Schablonen-Katalog öffnen</span>
                </button>
              </div>
            </div>
          )}

          {projects.length > 0 && filteredProjects.length === 0 && (
            <div className="p-12 bg-white border border-slate-200 rounded-3xl text-center space-y-3 shadow-xs">
              <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
                <Search className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-sm text-slate-800">Keine Projekte für aktuellen Filter gefunden</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Für Ihre Suche "{searchQuery}" oder die gewählte Kategorie gibt es keine Treffer.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategoryFilter('ALL');
                }}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5"
              >
                <span>Filter zurücksetzen</span>
              </button>
            </div>
          )}

        </div>
      )}

      {/* TAB 2: SCHABLONEN & VORLAGEN (TEMPLATES) */}
      {activeTab === 'TEMPLATES' && (
        <div className="space-y-6">
          <div className="p-6 bg-purple-50/50 border border-purple-200 rounded-3xl space-y-2">
            <div className="flex items-center gap-2 text-purple-900 font-extrabold text-lg">
              <Sparkles className="w-5 h-5 text-purple-600" />
              <span>Vorgefertigte KI-System-Schablonen (Architecture Blueprints)</span>
            </div>
            <p className="text-xs sm:text-sm text-purple-800/80 leading-relaxed">
              Wählen Sie eine fertige Schablone für Ihren Systemtyp aus. Alle Vorlagen enthalten realitätsnahe Modell-Spezifikationen, Sensordaten, Eingabe-/Ausgabemodalitäten und vorausgefüllte Schutzmaßnahmen nach EU AI Act Anhang IV.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {TEMPLATES.map((tmpl, idx) => {
              const Icon = tmpl.icon;
              return (
                <div 
                  key={idx}
                  className="p-6 bg-white border border-slate-200 rounded-3xl shadow-xs space-y-4 hover:border-purple-300 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="p-2.5 bg-purple-100/60 text-purple-700 rounded-2xl">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${tmpl.badgeColor}`}>
                        {tmpl.badge}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-extrabold text-base text-slate-900">
                        {tmpl.title}
                      </h4>
                      <p className="text-xs font-semibold text-purple-700 pt-0.5">
                        {tmpl.subtitle}
                      </p>
                      <p className="text-xs text-slate-600 pt-2 leading-relaxed">
                        {tmpl.desc}
                      </p>
                    </div>

                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl text-[11px] space-y-1">
                      <div className="text-slate-500 font-bold uppercase text-[10px]">Architektur-Highlights:</div>
                      <div className="font-mono text-slate-800 text-[10px]">
                        {tmpl.project.technicalSpecs.modelArchitecture}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                    <button
                      onClick={() => handleAdoptTemplate(tmpl.project)}
                      className="flex-1 py-2 px-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Als Projekt übernehmen</span>
                    </button>

                    <button
                      onClick={() => handleExportProjectJson(tmpl.project)}
                      className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>JSON</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Offizielle Schablone herunterladen */}
          <div className="p-6 bg-slate-900 text-white rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="font-bold text-sm sm:text-base flex items-center gap-2">
                <FileCode className="w-4 h-4 text-emerald-400" />
                <span>Offizielle Minimal-Schablone (schablone_ki_projekt.json)</span>
              </h4>
              <p className="text-xs text-slate-300">
                Laden Sie die leere JSON-Schablone herunter, um sie in Ihrer IDE oder CI/CD Pipeline zu befüllen.
              </p>
            </div>

            <a
              href="/data/schablone_ki_projekt.json"
              download="schablone_ki_projekt.json"
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-xs shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Schablone herunterladen (.json)</span>
            </a>
          </div>
        </div>
      )}

      {/* TAB 3: JSON EINLADEN & UPLOAD */}
      {activeTab === 'UPLOAD' && (
        <div className="space-y-6">
          <div className="p-6 bg-white border border-slate-200 rounded-3xl shadow-xs space-y-6">
            
            <div className="space-y-1">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <Upload className="w-5 h-5 text-indigo-600" />
                <span>KI-Projekt-Manifest per JSON einladen</span>
              </h3>
              <p className="text-xs text-slate-500">
                Laden Sie ein beliebiges AIBOM-Manifest oder EU AI Act Anhang IV JSON hoch. Das System wird validiert und automatisch als aktives Projekt für alle Audits deklariert.
              </p>
            </div>

            {/* Drag and Drop Zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingOver(true);
              }}
              onDragLeave={() => setIsDraggingOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingOver(false);
                if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                  handleFileUpload(e.dataTransfer.files[0]);
                }
              }}
              className={`p-8 border-2 border-dashed rounded-3xl text-center transition-all cursor-pointer flex flex-col items-center justify-center space-y-3 ${
                isDraggingOver
                  ? 'border-indigo-500 bg-indigo-50/50 scale-[1.01]'
                  : 'border-slate-300 bg-slate-50 hover:bg-slate-100/80'
              }`}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="p-3 bg-white border border-slate-200 rounded-2xl shadow-xs text-indigo-600">
                <Upload className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="font-extrabold text-sm text-slate-900">
                  JSON-Datei hierher ziehen oder durchsuchen
                </p>
                <p className="text-xs text-slate-500">
                  Unterstützt standardisierte AIBOM-Manifeste (*.json)
                </p>
              </div>

              <button
                type="button"
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all cursor-pointer"
              >
                Datei auswählen
              </button>

              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".json,application/json"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    handleFileUpload(e.target.files[0]);
                  }
                }}
              />
            </div>

            {/* Alternativ: Raw JSON Textarea */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-slate-700 uppercase tracking-wider">
                  Oder JSON-Inhalt direkt einfügen:
                </span>
                <span className="text-[10px] text-slate-400 font-mono">schema: aibom-eu-annex4</span>
              </div>

              <textarea
                value={rawJsonInput}
                onChange={(e) => {
                  setRawJsonInput(e.target.value);
                  setRawJsonError(null);
                }}
                rows={8}
                placeholder={`{\n  "schemaVersion": "1.0.0-aibom-eu-annex4",\n  "id": "mein-neues-system",\n  "name": "Mein KI-Assistent",\n  "version": "1.0.0",\n  "category": "GENERATIVE_LLM_RAG",\n  "intendedPurpose": "Automatisierte Kundenassistenz...",\n  "technicalSpecs": { ... },\n  "declaredControls": { ... }\n}`}
                className="w-full p-3 font-mono text-xs bg-slate-900 text-emerald-400 rounded-2xl border border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />

              {rawJsonError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 font-bold">
                  {rawJsonError}
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRawJsonInput('')}
                  className="px-3 py-2 text-xs text-slate-500 hover:text-slate-800 font-bold cursor-pointer"
                >
                  Zurücksetzen
                </button>
                <button
                  type="button"
                  disabled={!rawJsonInput.trim()}
                  onClick={handleImportRawJson}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${
                    rawJsonInput.trim()
                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>JSON importieren & aktivieren</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {projectToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 border border-slate-200 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2.5 bg-rose-50 rounded-2xl border border-rose-200">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900">
                Projekt unwiderruflich löschen?
              </h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Möchten Sie das Manifest für <strong className="text-slate-900">{projectToDelete.name}</strong> ({projectToDelete.id}) wirklich aus dem System und von der Festplatte entfernen?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setProjectToDelete(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                onClick={() => {
                  onDeleteProject(projectToDelete.id);
                  setProjectToDelete(null);
                  showNotification('info', `Projekt "${projectToDelete.name}" wurde gelöscht.`);
                }}
                className="px-4 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl cursor-pointer shadow-xs"
              >
                Ja, Projekt löschen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Project Form Modal (Create or Edit) */}
      {isFormModalOpen && (
        <ProjectFormModal
          isOpen={isFormModalOpen}
          onClose={() => {
            setIsFormModalOpen(false);
            setEditingProject(null);
          }}
          initialData={editingProject}
          onSave={(manifest) => {
            onSaveProject(manifest);
            onSelectActiveProject(manifest.id);
            setIsFormModalOpen(false);
            setEditingProject(null);
            showNotification('success', `Projekt "${manifest.name}" gespeichert und aktiviert!`);
          }}
        />
      )}

    </div>
  );
};

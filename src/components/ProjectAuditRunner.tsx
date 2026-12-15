import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Play, 
  FileCode, 
  Upload, 
  Download, 
  Eye, 
  Info, 
  Cpu, 
  Activity, 
  Zap, 
  Sliders, 
  Check, 
  X,
  FileJson,
  Layers,
  ArrowRight,
  ExternalLink,
  Lock,
  Plus,
  Trash2,
  Edit3,
  Printer,
  FileText,
  ChevronDown,
  ChevronUp,
  Landmark,
  Shield,
  SlidersHorizontal,
  Sparkles,
  HelpCircle,
  Terminal,
  Compass,
  Award,
  CheckSquare,
  AlertOctagon,
  Database,
  Flame,
  Scale,
  Building2,
  Search,
  FolderKanban,
  RotateCcw,
  MessageSquare,
  CheckCheck
} from 'lucide-react';
import { 
  AIProjectManifest, 
  Framework, 
  ProjectAuditReport, 
  StandardAuditFinding, 
  FrameworkCategory, 
  AuditTrailEvent, 
  CustomAuditRule, 
  RiskTaxonomy,
  RemediationTodo
} from '../types';
import { SAMPLE_PROJECTS } from '../data/sampleProjects';
import { FRAMEWORK_CATEGORIES_INFO } from '../data/frameworks';
import { DEFAULT_CUSTOM_RULES } from '../data/customRules';
import { runProjectAuditAgainstXAxis } from '../utils/projectAuditEngine';
import { ProjectFormModal } from './ProjectFormModal';
import { AuditPdfReportModal } from './AuditPdfReportModal';
import { TableAuditPdfModal } from './TableAuditPdfModal';
import { ComplianceGaugeChart } from './ComplianceGaugeChart';
import { CustomRulesModal } from './CustomRulesModal';
import { CiCdPipelineGeneratorModal } from './CiCdPipelineGeneratorModal';
import { MaturityRadarModal } from './MaturityRadarModal';
import { RemediationKanbanModal } from './RemediationKanbanModal';
import { ModelCatalogModal } from './ModelCatalogModal';
import { IncidentSimulatorModal } from './IncidentSimulatorModal';
import { EuDoCGeneratorModal } from './EuDoCGeneratorModal';
import { RedTeamPlaygroundModal } from './RedTeamPlaygroundModal';
import { FriaAssessmentModal } from './FriaAssessmentModal';
import { VendorDueDiligenceModal } from './VendorDueDiligenceModal';

interface ProjectAuditRunnerProps {
  frameworks: Framework[];
  activeFrameworkIds: string[];
  projects?: AIProjectManifest[];
  selectedProjectId?: string;
  onSelectProjectId?: (id: string) => void;
  onSaveProject?: (project: AIProjectManifest) => void;
  onDeleteProject?: (id: string) => void;
  onNavigateToProjects?: () => void;
  onNavigateToMatrix?: () => void;
  onUpdateActiveFrameworks?: (ids: string[]) => void;
  onAddLogEvent?: (event: Omit<AuditTrailEvent, 'id' | 'timestamp' | 'integrityHash'>) => void;
}

export const ProjectAuditRunner: React.FC<ProjectAuditRunnerProps> = ({
  frameworks,
  activeFrameworkIds,
  projects: propProjects,
  selectedProjectId: propSelectedProjectId,
  onSelectProjectId,
  onSaveProject: propOnSaveProject,
  onDeleteProject: propOnDeleteProject,
  onNavigateToProjects,
  onNavigateToMatrix,
  onUpdateActiveFrameworks,
  onAddLogEvent
}) => {
  const [internalProjects, setInternalProjects] = useState<AIProjectManifest[]>([]);
  const projects = propProjects !== undefined ? propProjects : internalProjects;

  const [internalSelectedProjectId, setInternalSelectedProjectId] = useState<string>(() => projects[0]?.id || '');
  const selectedProjectId = propSelectedProjectId !== undefined ? propSelectedProjectId : internalSelectedProjectId;

  const setSelectedProjectId = (idOrUpdater: string | ((prev: string) => string)) => {
    const nextId = typeof idOrUpdater === 'function' ? idOrUpdater(selectedProjectId) : idOrUpdater;
    setInternalSelectedProjectId(nextId);
    if (onSelectProjectId) {
      onSelectProjectId(nextId);
    }
  };

  const setProjects = (updater: React.SetStateAction<AIProjectManifest[]>) => {
    setInternalProjects(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
  };

  const [filterSeverity, setFilterSeverity] = useState<'ALL' | 'BLOCKER' | 'WARNING' | 'COMPLIANT'>('ALL');
  const [selectedTaxonomy, setSelectedTaxonomy] = useState<RiskTaxonomy>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFrameworkFilter, setSelectedFrameworkFilter] = useState<string>('ALL');
  const [expandedFindingId, setExpandedFindingId] = useState<string | null>(null);
  const [addedToKanbanMap, setAddedToKanbanMap] = useState<Record<string, boolean>>({});

  // Eigene Prüfregeln & benutzerdefinierte Kriterien
  const [customRules, setCustomRules] = useState<CustomAuditRule[]>(() => {
    try {
      const saved = localStorage.getItem('harmonize_custom_audit_rules_v1');
      return saved ? JSON.parse(saved) : DEFAULT_CUSTOM_RULES;
    } catch {
      return DEFAULT_CUSTOM_RULES;
    }
  });
  const [isCustomRulesModalOpen, setIsCustomRulesModalOpen] = useState(false);

  const handleSaveCustomRules = (newRules: CustomAuditRule[]) => {
    setCustomRules(newRules);
    try {
      localStorage.setItem('harmonize_custom_audit_rules_v1', JSON.stringify(newRules));
    } catch (e) {
      console.warn('Fehler beim Speichern der benutzerdefinierten Regeln:', e);
    }
  };
  
  // Lokaler Scope für diesen Audit-Lauf (wird mit übergeordneten activeFrameworkIds synchronisiert)
  const [localScopeIds, setLocalScopeIds] = useState<string[]>(activeFrameworkIds);
  const [isScopeSelectionOpen, setIsScopeSelectionOpen] = useState(true);

  // Der tatsächlich wirksame Scope
  const effectiveScopeIds = useMemo(() => {
    return activeFrameworkIds && activeFrameworkIds.length > 0 ? activeFrameworkIds : localScopeIds;
  }, [activeFrameworkIds, localScopeIds]);

  const updateScopeIds = (newIds: string[]) => {
    const safeIds = newIds.length > 0 ? newIds : [frameworks[0]?.id || 'eu-ai-act'];
    setLocalScopeIds(safeIds);
    if (onUpdateActiveFrameworks) {
      onUpdateActiveFrameworks(safeIds);
    }
  };

  // File Upload State & Ref
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadNotification, setUploadNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  // Modals State
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [formInitialData, setFormInitialData] = useState<AIProjectManifest | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);
  const [jsonText, setJsonText] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [isTemplatesDropdownOpen, setIsTemplatesDropdownOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<AIProjectManifest | null>(null);

  // Standard-Portfolio / Plugin Inspector Modal State
  const [isPluginInspectorOpen, setIsPluginInspectorOpen] = useState(false);
  const [inspectPlugin, setInspectPlugin] = useState<Framework | null>(null);

  // Neue Erweiterungsmodule: CI/CD, Reifegrad & Remediation-Kanban
  const [isCiCdModalOpen, setIsCiCdModalOpen] = useState(false);
  const [isMaturityModalOpen, setIsMaturityModalOpen] = useState(false);
  const [isKanbanModalOpen, setIsKanbanModalOpen] = useState(false);

  // Weitere Spezialmodule: Modell-Katalog, Incident Simulator, EU-DoC, Red-Teaming, FRIA & Vendor Due Diligence
  const [isModelCatalogOpen, setIsModelCatalogOpen] = useState(false);
  const [isIncidentModalOpen, setIsIncidentModalOpen] = useState(false);
  const [isEuDoCModalOpen, setIsEuDoCModalOpen] = useState(false);
  const [isRedTeamModalOpen, setIsRedTeamModalOpen] = useState(false);
  const [isFriaModalOpen, setIsFriaModalOpen] = useState(false);
  const [isVendorModalOpen, setIsVendorModalOpen] = useState(false);

  // Tabellenansicht: Batch-Status-Update, Checkboxen, Overrides & Notizen
  const [selectedFindingKeys, setSelectedFindingKeys] = useState<string[]>([]);
  const [findingOverrides, setFindingOverrides] = useState<Record<string, {
    statusOverride?: 'BLOCKER' | 'WARNING' | 'COMPLIANT';
    auditorNote?: string;
    checkedAt?: string;
    auditorName?: string;
  }>>({});
  const [isTablePdfModalOpen, setIsTablePdfModalOpen] = useState(false);
  const [editingNoteKey, setEditingNoteKey] = useState<string | null>(null);
  const [noteInputValue, setNoteInputValue] = useState('');
  const [batchNoteModalOpen, setBatchNoteModalOpen] = useState(false);
  const [batchNoteValue, setBatchNoteValue] = useState('');

  const [todos, setTodos] = useState<RemediationTodo[]>(() => {
    try {
      const saved = localStorage.getItem('harmonize_remediation_todos_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleSaveTodos = (newTodos: RemediationTodo[]) => {
    setTodos(newTodos);
    try {
      localStorage.setItem('harmonize_remediation_todos_v1', JSON.stringify(newTodos));
    } catch (e) {
      console.warn('Fehler beim Speichern der Maßnahmen:', e);
    }
  };

  // JSON-Text oder Datei parsen, normalisieren und als Projekt laden
  const processUploadedJsonText = async (text: string, fileName?: string) => {
    try {
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Die Datei enthält kein gültiges JSON-Objekt.');
      }

      let normalized: AIProjectManifest;
      if (parsed.name && (parsed.id || parsed.technicalSpecs || parsed.declaredControls)) {
        normalized = {
          $schema: parsed.$schema || "https://json-schema.org/draft/2020-12/schema",
          schemaVersion: parsed.schemaVersion || "1.0.0-aibom-eu-annex4",
          id: parsed.id || `ki-system-${Date.now().toString().slice(-4)}`,
          name: parsed.name,
          version: parsed.version || '1.0.0',
          tagline: parsed.tagline || 'Importiertes KI-System',
          category: parsed.category || 'CUSTOM',
          intendedPurpose: parsed.intendedPurpose || 'Über JSON-Import erfasst',
          operationalDomain: parsed.operationalDomain || 'Unternehmenseinsatz',
          deploymentModel: parsed.deploymentModel || 'CLOUD_SAAS',
          technicalSpecs: {
            modelArchitecture: parsed.technicalSpecs?.modelArchitecture || 'Deep Learning / Transformer',
            inputModality: parsed.technicalSpecs?.inputModality || ['Text-Prompts'],
            outputType: parsed.technicalSpecs?.outputType || 'Textuelle Antworten',
            isBiometricProcessing: !!parsed.technicalSpecs?.isBiometricProcessing,
            hasRemoteIdentification: !!parsed.technicalSpecs?.hasRemoteIdentification,
            processesSensitiveData: !!parsed.technicalSpecs?.processesSensitiveData,
            syntheticMediaInvolved: !!parsed.technicalSpecs?.syntheticMediaInvolved
          },
          declaredControls: {
            hasHumanInTheLoop: !!parsed.declaredControls?.hasHumanInTheLoop,
            humanOversightMechanism: parsed.declaredControls?.humanOversightMechanism || '',
            hasContinuousLogging: !!parsed.declaredControls?.hasContinuousLogging,
            loggingRetentionDays: parsed.declaredControls?.loggingRetentionDays || 90,
            hasAdversarialDefense: !!parsed.declaredControls?.hasAdversarialDefense,
            adversarialTechniques: parsed.declaredControls?.adversarialTechniques || '',
            hasBiasTesting: !!parsed.declaredControls?.hasBiasTesting,
            biasMetricsReported: parsed.declaredControls?.biasMetricsReported || '',
            hasC2PASupport: !!parsed.declaredControls?.hasC2PASupport,
            hasEmergencyStop: !!parsed.declaredControls?.hasEmergencyStop,
            hasDlpPiiScrubbing: !!parsed.declaredControls?.hasDlpPiiScrubbing
          },
          knownLimitations: Array.isArray(parsed.knownLimitations) ? parsed.knownLimitations : [],
          falsePositiveImpact: parsed.falsePositiveImpact || ''
        };
      } else if (parsed.metadata?.component?.name) {
        normalized = {
          $schema: "https://json-schema.org/draft/2020-12/schema",
          schemaVersion: "1.0.0-aibom-eu-annex4",
          id: (parsed.metadata.component.name as string).toLowerCase().replace(/[^a-z0-9]/g, '-') || `aibom-${Date.now().toString().slice(-4)}`,
          name: parsed.metadata.component.name,
          version: parsed.metadata.component.version || '1.0.0',
          tagline: parsed.metadata.component.description || 'CycloneDX AI-BOM Komponente',
          category: 'CUSTOM',
          intendedPurpose: parsed.metadata.component.description || 'Aus AIBOM importiertes Modell',
          operationalDomain: 'Produktivbetrieb',
          deploymentModel: 'CLOUD_SAAS',
          technicalSpecs: {
            modelArchitecture: 'Deep Learning',
            inputModality: ['Multi-Modal'],
            outputType: 'Vorhersagen / Inferenz',
            isBiometricProcessing: false,
            hasRemoteIdentification: false,
            processesSensitiveData: false,
            syntheticMediaInvolved: false
          },
          declaredControls: {
            hasHumanInTheLoop: true,
            humanOversightMechanism: 'Menschliche Freigabe vor Ausführung',
            hasContinuousLogging: true,
            loggingRetentionDays: 180,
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
      } else {
        const generatedName = parsed.name || parsed.title || fileName?.replace(/\.json$/i, '') || 'Importiertes KI-System';
        normalized = {
          $schema: "https://json-schema.org/draft/2020-12/schema",
          schemaVersion: "1.0.0-aibom-eu-annex4",
          id: parsed.id || `import-${Date.now().toString().slice(-4)}`,
          name: generatedName,
          version: parsed.version || '1.0.0',
          tagline: parsed.tagline || parsed.description || 'Importiertes System',
          category: 'CUSTOM',
          intendedPurpose: parsed.intendedPurpose || parsed.purpose || parsed.description || 'Über JSON importiert',
          operationalDomain: 'Unternehmenseinsatz',
          deploymentModel: 'CLOUD_SAAS',
          technicalSpecs: {
            modelArchitecture: parsed.technicalSpecs?.modelArchitecture || 'Deep Learning / Transformer',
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

      setProjects(prev => {
        const exists = prev.some(p => p.id === normalized.id);
        return exists ? prev.map(p => p.id === normalized.id ? normalized : p) : [...prev, normalized];
      });
      setSelectedProjectId(normalized.id);

      await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(normalized)
      }).catch(err => console.warn('Konnte Projekt nicht auf Server speichern:', err));

      setUploadNotification({
        type: 'success',
        message: `Projekt "${normalized.name}" erfolgreich importiert und geladen!`
      });
      setTimeout(() => setUploadNotification(null), 5000);
    } catch (err: any) {
      setUploadNotification({
        type: 'error',
        message: `Fehler beim Einlesen der JSON-Datei: ${err.message}`
      });
      setTimeout(() => setUploadNotification(null), 6000);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      processUploadedJsonText(text, file.name);
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Drag & Drop Handler
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);

    const file = e.dataTransfer.files?.[0];
    if (file && (file.type === 'application/json' || file.name.endsWith('.json'))) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        processUploadedJsonText(text, file.name);
      };
      reader.readAsText(file);
    } else {
      setUploadNotification({
        type: 'error',
        message: 'Bitte eine gültige .json-Datei ablegen.'
      });
      setTimeout(() => setUploadNotification(null), 4000);
    }
  };

  // Lade Projekte vom lokalen Server (nur falls nicht via Props übergeben)
  useEffect(() => {
    if (propProjects !== undefined) return;
    fetch('/api/projects')
      .then(res => res.json())
      .then(data => {
        if (data.projects && Array.isArray(data.projects)) {
          setProjects(data.projects);
          if (data.projects.length > 0) {
            setSelectedProjectId(prev => data.projects.some((p: any) => p.id === prev) ? prev : data.projects[0].id);
          } else {
            setSelectedProjectId('');
          }
        }
      })
      .catch(err => {
        console.warn('Lokale Projekte konnten nicht über /api/projects geladen werden:', err);
      });
  }, [propProjects]);

  // Aktives Projekt
  const currentProject: AIProjectManifest | null = useMemo(() => {
    if (projects.length === 0) return null;
    return projects.find(p => p.id === selectedProjectId) || projects[0] || null;
  }, [projects, selectedProjectId]);

  // Overrides für Findings laden wenn sich das Projekt ändert
  useEffect(() => {
    if (!currentProject?.id) {
      setFindingOverrides({});
      setSelectedFindingKeys([]);
      return;
    }
    try {
      const saved = localStorage.getItem(`harmonize_finding_overrides_${currentProject.id}`);
      if (saved) {
        setFindingOverrides(JSON.parse(saved));
      } else {
        setFindingOverrides({});
      }
    } catch {
      setFindingOverrides({});
    }
    setSelectedFindingKeys([]);
  }, [currentProject?.id]);

  const saveOverrides = (newOverrides: Record<string, {
    statusOverride?: 'BLOCKER' | 'WARNING' | 'COMPLIANT';
    auditorNote?: string;
    checkedAt?: string;
    auditorName?: string;
  }>) => {
    setFindingOverrides(newOverrides);
    if (currentProject?.id) {
      try {
        localStorage.setItem(`harmonize_finding_overrides_${currentProject.id}`, JSON.stringify(newOverrides));
      } catch (e) {
        console.warn('Fehler beim Speichern der Finding-Overrides:', e);
      }
    }
  };

  // Aktive Standards für diesen Audit-Lauf
  const activeFrameworks = useMemo(() => {
    const list = frameworks.filter(f => effectiveScopeIds.includes(f.id));
    return list.length > 0 ? list : frameworks.slice(0, 3);
  }, [frameworks, effectiveScopeIds]);

  // Kategorisierte Standards für die Bereichsauswahl
  const categorizedFrameworks = useMemo(() => {
    const map: Record<string, Framework[]> = {
      'REGULATORY_LEGAL': [],
      'MANAGEMENT_GOVERNANCE': [],
      'TECHNICAL_SECURITY': [],
      'CLOUD_INFRASTRUCTURE': [],
      'GENERAL_INFOSEC': []
    };
    frameworks.forEach(f => {
      const key = f.categoryKey || 'TECHNICAL_SECURITY';
      if (!map[key]) map[key] = [];
      map[key].push(f);
    });
    return map;
  }, [frameworks]);

  // Scope Presets (Experten-Pakete nach Beratung)
  const applyScopePreset = (preset: 'EU_LEGAL' | 'APPSEC_TECH' | 'ENTERPRISE_CISO' | 'ALL_STANDARDS' | 'AI_NATIVE_ONLY') => {
    let targetIds: string[] = [];
    if (preset === 'EU_LEGAL') {
      targetIds = ['eu-ai-act', 'bsi-aic4', 'iso-42001', 'iso-23053'];
    } else if (preset === 'APPSEC_TECH') {
      targetIds = ['owasp-llm', 'owasp-agentic', 'mitre-atlas'];
    } else if (preset === 'ENTERPRISE_CISO') {
      targetIds = ['iso-42001', 'nist-ai-rmf', 'nist-genai', 'csa-ccm-ai', 'soc2', 'iso-27001'];
    } else if (preset === 'AI_NATIVE_ONLY') {
      targetIds = frameworks.filter(f => f.isCoreAiStandard !== false).map(f => f.id);
    } else if (preset === 'ALL_STANDARDS') {
      targetIds = frameworks.map(f => f.id);
    }
    updateScopeIds(targetIds);
  };

  // Direct Combobox change handler for scope/presets
  const handleComboboxScopeChange = (val: string) => {
    if (val.startsWith('ONLY_')) {
      const singleFwId = val.replace('ONLY_', '');
      updateScopeIds([singleFwId]);
    } else if (val === 'CUSTOM') {
      // Keep current selection
      return;
    } else {
      applyScopePreset(val as any);
    }
  };

  // Toggle einzelner Standard im Scope
  const toggleFrameworkInScope = (frameworkId: string) => {
    let next: string[];
    if (effectiveScopeIds.includes(frameworkId)) {
      if (effectiveScopeIds.length <= 1) return; // Mindestens 1 Standard aktiv halten
      next = effectiveScopeIds.filter(id => id !== frameworkId);
    } else {
      next = [...effectiveScopeIds, frameworkId];
    }
    updateScopeIds(next);
  };

  // Toggle ganze Kategorie im Scope
  const toggleCategoryInScope = (categoryKey: string, selectAll: boolean) => {
    const fwsInCategory = frameworks
      .filter(f => (f.categoryKey || 'TECHNICAL_SECURITY') === categoryKey)
      .map(f => f.id);

    let next: string[];
    if (selectAll) {
      next = Array.from(new Set([...effectiveScopeIds, ...fwsInCategory]));
    } else {
      next = effectiveScopeIds.filter(id => !fwsInCategory.includes(id));
      if (next.length === 0) {
        next = [frameworks[0]?.id || 'eu-ai-act'];
      }
    }
    updateScopeIds(next);
  };

  // Live Audit-Report gegen die ausgewählten Standards & eigene Prüfregeln
  const rawAuditReport: ProjectAuditReport | null = useMemo(() => {
    if (!currentProject) return null;
    return runProjectAuditAgainstXAxis(currentProject, activeFrameworks, customRules, selectedTaxonomy);
  }, [currentProject, activeFrameworks, customRules, selectedTaxonomy]);

  // Wirksamer Audit-Report mit Status-Overrides und Prüfernotizen (reaktiv für Gauge & Tabelle)
  const auditReport: ProjectAuditReport | null = useMemo(() => {
    if (!rawAuditReport) return null;

    const findingsWithOverrides: StandardAuditFinding[] = rawAuditReport.findings.map(f => {
      const key = `${f.frameworkName}-${f.clauseId}`;
      const override = findingOverrides[key];
      if (override) {
        return {
          ...f,
          severity: override.statusOverride || f.severity,
          statusOverride: override.statusOverride,
          auditorNote: override.auditorNote,
          evaluatedAt: override.checkedAt
        };
      }
      return f;
    });

    const blockerCount = findingsWithOverrides.filter(f => f.severity === 'BLOCKER').length;
    const warningCount = findingsWithOverrides.filter(f => f.severity === 'WARNING').length;
    const compliantCount = findingsWithOverrides.filter(f => f.severity === 'COMPLIANT').length;
    const total = findingsWithOverrides.length;

    // Dynamischer Konformitäts-Score (0 - 100%)
    let dynamicScore = 100;
    dynamicScore -= blockerCount * 25;
    dynamicScore -= warningCount * 10;
    if (dynamicScore < 10 && total > 0) dynamicScore = 10;
    if (blockerCount > 0 && dynamicScore > 65) dynamicScore = 65;
    if (total > 0 && compliantCount === total) dynamicScore = 100;
    dynamicScore = Math.max(0, Math.min(100, Math.round(dynamicScore)));

    return {
      ...rawAuditReport,
      findings: findingsWithOverrides,
      blockerCount,
      warningCount,
      compliantCount,
      overallScorePercent: dynamicScore
    };
  }, [rawAuditReport, findingOverrides]);

  // Zugeordnete Schutzmaßnahme für Direkt-Entscheidung
  const getRelatedControlForFinding = (finding: StandardAuditFinding): { key: keyof AIProjectManifest['declaredControls']; label: string } | null => {
    const cId = finding.clauseId.toUpperCase();
    const t = (finding.title + ' ' + finding.technicalRemediation).toLowerCase();

    if (cId.includes('ART. 14') || cId.includes('HUMAN') || t.includes('aufsicht') || t.includes('human-in-the-loop')) {
      return { key: 'hasHumanInTheLoop', label: 'Human-in-the-Loop (Art. 14)' };
    }
    if (cId.includes('ART. 12') || cId.includes('LOG') || t.includes('protokoll') || t.includes('worm')) {
      return { key: 'hasContinuousLogging', label: 'WORM-Audit-Logging (Art. 12)' };
    }
    if (cId.includes('ART. 15') || cId.includes('AML.') || t.includes('adversarial') || t.includes('härtung') || t.includes('evasion')) {
      return { key: 'hasAdversarialDefense', label: 'Adversarial Defense' };
    }
    if (t.includes('bias') || t.includes('diskriminierung') || t.includes('fairness') || cId.includes('ISO 42001 A.7')) {
      return { key: 'hasBiasTesting', label: 'Bias & Fairness Testing' };
    }
    if (cId.includes('14 ABS. 4') || t.includes('notfall-stopp') || t.includes('killswitch') || t.includes('emergency')) {
      return { key: 'hasEmergencyStop', label: 'Emergency Killswitch' };
    }
    if (cId.startsWith('AGENT04') || t.includes('sandbox') || t.includes('microvm') || t.includes('interpreter')) {
      return { key: 'hasSandboxedTools', label: 'Tool-Sandbox (MicroVM)' };
    }
    if (cId.startsWith('AGENT02') || t.includes('multi-agent') || t.includes('zero-trust')) {
      return { key: 'hasMultiAgentZeroTrust', label: 'Multi-Agent Zero-Trust' };
    }
    if (cId.startsWith('DSG02') || cId.startsWith('DSG01') || t.includes('vektor') || t.includes('acl') || t.includes('tenant')) {
      return { key: 'hasVectorAclAndTenantIsolation', label: 'Vektor-ACL & Mandantentrennung' };
    }
    if (cId.startsWith('DSG03') || t.includes('dlp') || t.includes('pii') || t.includes('anonymisier')) {
      return { key: 'hasDlpPiiScrubbing', label: 'DLP & PII-Maskierung' };
    }
    if (cId.startsWith('AGENT10') || t.includes('egress') || t.includes('exfiltration')) {
      return { key: 'hasEgressFilter', label: 'Egress-Firewall' };
    }
    if (cId.startsWith('DSG05') || t.includes('unlearning') || t.includes('löschung')) {
      return { key: 'hasMachineUnlearningPolicy', label: 'Machine Unlearning (Art. 17)' };
    }
    return null;
  };

  // 1-Click Übernahme in Remediation-Kanban
  const handleAddToKanban = (finding: StandardAuditFinding) => {
    const key = `${finding.frameworkName}-${finding.clauseId}`;
    try {
      const savedTodosStr = localStorage.getItem('harmonize_remediation_todos_v1');
      const existingTodos: RemediationTodo[] = savedTodosStr ? JSON.parse(savedTodosStr) : [];
      
      const newTodo: RemediationTodo = {
        id: `todo-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        riskId: finding.applicableToRiskCodes?.[0] || finding.clauseId,
        riskCode: finding.applicableToRiskCodes?.[0] || finding.clauseId,
        riskTitle: finding.title,
        frameworkId: finding.frameworkId || finding.frameworkName,
        frameworkName: finding.frameworkName,
        controlIds: [finding.clauseId],
        title: finding.title,
        remediationAction: finding.technicalRemediation,
        gapExplanation: finding.plainLanguageExplanation,
        priority: finding.severity === 'BLOCKER' ? 'CRITICAL' : finding.severity === 'WARNING' ? 'HIGH' : 'LOW',
        status: 'OPEN',
        assignedRole: 'AI Tech Lead / SecOps',
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        createdAt: new Date().toISOString(),
        sourceGapKey: `${finding.frameworkName}_${finding.clauseId}`,
        auditorComments: `Projekt: ${currentProject?.name || 'Standard'}. Automatisch aus Audit-Entscheidung übernommen.`
      };

      const updated = [newTodo, ...existingTodos.filter(t => !t.controlIds?.includes(finding.clauseId))];
      localStorage.setItem('harmonize_remediation_todos_v1', JSON.stringify(updated));
      setAddedToKanbanMap(prev => ({ ...prev, [key]: true }));
      setTimeout(() => {
        setAddedToKanbanMap(prev => ({ ...prev, [key]: false }));
      }, 3500);
    } catch (e) {
      console.warn('Fehler beim Speichern des Kanban-Tickets:', e);
    }
  };

  const filteredFindings = useMemo(() => {
    if (!auditReport) return [];
    let list = auditReport.findings;

    // Severity Filter
    if (filterSeverity !== 'ALL') {
      list = list.filter(f => f.severity === filterSeverity);
    }

    // Framework Filter
    if (selectedFrameworkFilter !== 'ALL') {
      list = list.filter(f => f.frameworkName.toLowerCase().includes(selectedFrameworkFilter.toLowerCase()) || f.clauseId.toLowerCase().includes(selectedFrameworkFilter.toLowerCase()));
    }

    // Search Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(f => 
        f.title.toLowerCase().includes(q) ||
        f.clauseId.toLowerCase().includes(q) ||
        f.frameworkName.toLowerCase().includes(q) ||
        f.plainLanguageExplanation.toLowerCase().includes(q) ||
        f.technicalRemediation.toLowerCase().includes(q) ||
        (f.auditorNote && f.auditorNote.toLowerCase().includes(q))
      );
    }

    return list;
  }, [auditReport, filterSeverity, selectedFrameworkFilter, searchQuery]);

  // Checkbox-Selektion für Batch-Aktionen
  const isAllVisibleSelected = filteredFindings.length > 0 && filteredFindings.every(f => 
    selectedFindingKeys.includes(`${f.frameworkName}-${f.clauseId}`)
  );

  const handleToggleSelectAllVisible = () => {
    if (isAllVisibleSelected) {
      const visibleKeys = new Set(filteredFindings.map(f => `${f.frameworkName}-${f.clauseId}`));
      setSelectedFindingKeys(prev => prev.filter(k => !visibleKeys.has(k)));
    } else {
      const visibleKeys = filteredFindings.map(f => `${f.frameworkName}-${f.clauseId}`);
      setSelectedFindingKeys(prev => Array.from(new Set([...prev, ...visibleKeys])));
    }
  };

  const handleToggleSelectKey = (key: string) => {
    setSelectedFindingKeys(prev => 
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  // Batch Status Updates
  const handleBatchSetStatus = (newSeverity: 'BLOCKER' | 'WARNING' | 'COMPLIANT') => {
    if (selectedFindingKeys.length === 0 || !currentProject) return;
    const now = new Date().toISOString();
    const nextOverrides = { ...findingOverrides };

    selectedFindingKeys.forEach(key => {
      nextOverrides[key] = {
        ...nextOverrides[key],
        statusOverride: newSeverity,
        checkedAt: now
      };
    });

    saveOverrides(nextOverrides);

    if (onAddLogEvent) {
      onAddLogEvent({
        actor: 'Lead Auditor',
        actorRole: 'Auditor & Compliance Officer',
        actionType: 'STATUS_CHANGE',
        actionTitle: `Batch-Status-Update: ${selectedFindingKeys.length} Kontrollen auf '${newSeverity}' gesetzt`,
        targetId: currentProject.id,
        targetTitle: currentProject.name,
        details: `${selectedFindingKeys.length} Klauseln aktualisiert auf ${newSeverity}.`
      });
    }

    setUploadNotification({
      type: 'success',
      message: `✓ ${selectedFindingKeys.length} Kontrollen erfolgreich auf '${newSeverity === 'COMPLIANT' ? 'KONFORM' : newSeverity === 'WARNING' ? 'WARNUNG' : 'BLOCKER'}' gesetzt.`
    });
    setTimeout(() => setUploadNotification(null), 4000);
  };

  const handleBatchResetStatus = () => {
    if (selectedFindingKeys.length === 0 || !currentProject) return;
    const nextOverrides = { ...findingOverrides };
    selectedFindingKeys.forEach(key => {
      if (nextOverrides[key]) {
        delete nextOverrides[key].statusOverride;
        delete nextOverrides[key].checkedAt;
        if (!nextOverrides[key].auditorNote) {
          delete nextOverrides[key];
        }
      }
    });

    saveOverrides(nextOverrides);
    setUploadNotification({
      type: 'success',
      message: `Status für ${selectedFindingKeys.length} Kontrollen auf automatische Engine-Bewertung zurückgesetzt.`
    });
    setTimeout(() => setUploadNotification(null), 3000);
  };

  const handleBatchActivateControls = () => {
    if (!currentProject || selectedFindingKeys.length === 0) return;
    const selectedFindings = filteredFindings.filter(f => selectedFindingKeys.includes(`${f.frameworkName}-${f.clauseId}`));
    const controlsToActivate: (keyof AIProjectManifest['declaredControls'])[] = [];

    selectedFindings.forEach(f => {
      const related = getRelatedControlForFinding(f);
      if (related && !currentProject.declaredControls[related.key]) {
        if (!controlsToActivate.includes(related.key)) {
          controlsToActivate.push(related.key);
        }
      }
    });

    if (controlsToActivate.length === 0) {
      setUploadNotification({
        type: 'success',
        message: 'Für die gewählten Klauseln sind bereits alle Schutzmaßnahmen aktiv oder keine verknüpft.'
      });
      setTimeout(() => setUploadNotification(null), 3000);
      return;
    }

    const updatedDeclared = { ...currentProject.declaredControls };
    controlsToActivate.forEach(key => {
      (updatedDeclared as any)[key] = true;
    });

    const updatedProject = {
      ...currentProject,
      declaredControls: updatedDeclared
    };

    setProjects(prev => prev.map(p => p.id === currentProject.id ? updatedProject : p));
    setUploadNotification({
      type: 'success',
      message: `✓ ${controlsToActivate.length} Schutzmaßnahmen (TOMs) für ausgewählte Klauseln erfolgreich aktiviert!`
    });
    setTimeout(() => setUploadNotification(null), 4000);
  };

  const handleBatchAddToKanban = () => {
    if (!currentProject || selectedFindingKeys.length === 0) return;
    const selectedFindings = filteredFindings.filter(f => selectedFindingKeys.includes(`${f.frameworkName}-${f.clauseId}`));
    let count = 0;
    selectedFindings.forEach(f => {
      handleAddToKanban(f);
      count++;
    });
    setUploadNotification({
      type: 'success',
      message: `✓ ${count} Klauseln als Aufgaben in das Remediation-Kanban übernommen.`
    });
    setTimeout(() => setUploadNotification(null), 3500);
  };

  const handleSaveSingleNote = (key: string, note: string) => {
    const nextOverrides = {
      ...findingOverrides,
      [key]: {
        ...findingOverrides[key],
        auditorNote: note.trim()
      }
    };
    if (!note.trim() && !nextOverrides[key].statusOverride) {
      delete nextOverrides[key];
    }
    saveOverrides(nextOverrides);
    setEditingNoteKey(null);
  };

  const handleApplyBatchNote = (note: string) => {
    if (!note.trim() || selectedFindingKeys.length === 0) return;
    const nextOverrides = { ...findingOverrides };
    selectedFindingKeys.forEach(key => {
      nextOverrides[key] = {
        ...nextOverrides[key],
        auditorNote: note.trim()
      };
    });
    saveOverrides(nextOverrides);
    setBatchNoteModalOpen(false);
    setBatchNoteValue('');
    setUploadNotification({
      type: 'success',
      message: `✓ Prüfernotiz zu ${selectedFindingKeys.length} Kontrollen hinzugefügt.`
    });
    setTimeout(() => setUploadNotification(null), 3000);
  };

  // Export JSON Report
  const handleExportJsonReport = () => {
    if (!currentProject || !auditReport) return;
    const reportText = JSON.stringify({
      report: auditReport,
      projectManifest: currentProject,
      evaluatedAgainstStandards: activeFrameworks.map(f => ({ id: f.id, name: f.name }))
    }, null, 2);

    const blob = new Blob([reportText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Audit-Bericht_${currentProject.id}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Download blank template JSON
  const handleDownloadSchabloneJson = () => {
    const templateManifest = {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      schemaVersion: "1.0.0-aibom-eu-annex4",
      id: "mein-neues-ki-system",
      name: "Mein KI-System (Schablone)",
      version: "1.0.0",
      tagline: "Kurze prägnante Zusammenfassung der Systemfunktionalität",
      category: "GENERATIVE_LLM_RAG",
      intendedPurpose: "Beschreiben Sie hier den genauen Einsatzzweck nach EU AI Act Anhang IV.",
      operationalDomain: "Unternehmenseinsatz",
      deploymentModel: "CLOUD_SAAS",
      technicalSpecs: {
        modelArchitecture: "Transformer / Deep Learning",
        inputModality: ["Text-Prompts"],
        outputType: "Textuelle Antworten",
        isBiometricProcessing: false,
        hasRemoteIdentification: false,
        processesSensitiveData: false,
        syntheticMediaInvolved: false
      },
      declaredControls: {
        hasHumanInTheLoop: true,
        humanOversightMechanism: "Menschliche Freigabe vor Ausführung",
        hasContinuousLogging: true,
        loggingRetentionDays: 180,
        hasAdversarialDefense: true,
        adversarialTechniques: "Eingabefilter & Prompt-Härtung",
        hasBiasTesting: true,
        biasMetricsReported: "Fairness-Evaluierung dokumentiert",
        hasC2PASupport: false,
        hasEmergencyStop: true,
        hasDlpPiiScrubbing: true
      },
      knownLimitations: ["Keine"],
      falsePositiveImpact: "Geringes Risiko"
    };

    const blob = new Blob([JSON.stringify(templateManifest, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = "Schablone_KI_Projekt_EU_AI_Act.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Neues Projekt anlegen
  const handleOpenCreateModal = () => {
    setFormInitialData(null);
    setIsFormModalOpen(true);
  };

  // Bestehendes Projekt bearbeiten
  const handleOpenEditModal = () => {
    if (!currentProject) {
      handleOpenCreateModal();
      return;
    }
    setFormInitialData(currentProject);
    setIsFormModalOpen(true);
  };

  // Speichern eines Projekts aus der Maske
  const handleSaveProjectFromModal = (manifest: AIProjectManifest) => {
    if (propOnSaveProject) {
      propOnSaveProject(manifest);
    }
    setProjects(prev => {
      const exists = prev.some(p => p.id === manifest.id);
      return exists ? prev.map(p => p.id === manifest.id ? manifest : p) : [manifest, ...prev];
    });
    setSelectedProjectId(manifest.id);

    fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(manifest)
    }).catch(err => console.warn('Konnte Projekt nicht auf Server persistieren:', err));
  };

  // Projekt-Löschung anfordern
  const handleRequestDeleteProject = (manifest: AIProjectManifest, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setProjectToDelete(manifest);
  };

  // Bestätigtes Löschen ausführen
  const handleConfirmDeleteProject = () => {
    if (!projectToDelete) return;
    const targetId = projectToDelete.id;

    if (propOnDeleteProject) {
      propOnDeleteProject(targetId);
    }

    setProjects(prev => {
      const next = prev.filter(p => p.id !== targetId);
      if (next.length === 0) {
        setSelectedProjectId('');
        return [];
      } else {
        if (selectedProjectId === targetId) {
          setSelectedProjectId(next[0].id);
        }
        return next;
      }
    });

    setProjectToDelete(null);

    fetch(`/api/projects/${targetId}`, {
      method: 'DELETE'
    }).catch(err => console.warn('Konnte Projekt nicht auf Server löschen:', err));
  };

  // Vorlage laden
  const handleLoadSamplePreset = (presetKey: 'LIPPENLESER' | 'DEEPFAKE') => {
    const preset = presetKey === 'LIPPENLESER' ? SAMPLE_PROJECTS[0] : SAMPLE_PROJECTS[1];
    setProjects(prev => {
      const exists = prev.some(p => p.id === preset.id);
      return exists ? prev : [...prev, preset];
    });
    setSelectedProjectId(preset.id);
    setIsTemplatesDropdownOpen(false);

    fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(preset)
    }).catch(err => console.warn('Konnte Vorlage nicht auf Server speichern:', err));
  };

  // JSON Manifest Editor Modal öffnen
  const handleOpenJsonEditor = () => {
    if (!currentProject) return;
    setJsonText(JSON.stringify(currentProject, null, 2));
    setJsonError(null);
    setIsJsonModalOpen(true);
  };

  // Speichern des editierten JSON-Manifests
  const handleSaveJson = () => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed.id || !parsed.name) {
        throw new Error('Das Manifest muss mindestens "id" und "name" enthalten.');
      }
      setProjects(prev => prev.map(p => p.id === currentProject?.id ? parsed : p));
      setSelectedProjectId(parsed.id);
      setIsJsonModalOpen(false);

      fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed)
      }).catch(err => console.warn('Konnte editiertes Manifest nicht auf Server speichern:', err));
    } catch (err: any) {
      setJsonError(err.message || 'Ungültiges JSON-Format.');
    }
  };

  // Toggle deklarierte Sicherheits-Kontrollen live
  const handleToggleControl = (controlKey: keyof AIProjectManifest['declaredControls']) => {
    if (!currentProject) return;
    const currentVal = !!currentProject.declaredControls[controlKey];
    const updated: AIProjectManifest = {
      ...currentProject,
      declaredControls: {
        ...currentProject.declaredControls,
        [controlKey]: !currentVal
      }
    };

    setProjects(prev => prev.map(p => p.id === currentProject.id ? updated : p));
  };

  return (
    <div 
      className={`space-y-6 transition-all ${isDraggingOver ? 'ring-4 ring-emerald-500 ring-dashed rounded-3xl p-2 bg-emerald-50/40' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Upload Feedback Toast */}
      {uploadNotification && (
        <div className={`p-4 rounded-2xl text-xs font-bold flex items-center justify-between shadow-xs animate-in fade-in duration-150 ${
          uploadNotification.type === 'success' 
            ? 'bg-emerald-50 border border-emerald-300 text-emerald-900' 
            : 'bg-rose-50 border border-rose-300 text-rose-900'
        }`}>
          <div className="flex items-center gap-2.5">
            {uploadNotification.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span>{uploadNotification.message}</span>
          </div>
          <button
            onClick={() => setUploadNotification(null)}
            className="p-1 hover:bg-black/5 rounded-lg cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      
      {/* 1. Schritt 1: Header & Projekt-Steuerungs-Zentrale */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden divide-y divide-slate-100">
        
        {/* Top Header Bar */}
        <div className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-900 text-white">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-blue-500/20 text-blue-300 border border-blue-500/30">
                EU AI Act & ISO/IEC 42001 Engine
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                100% Client-Side & Revisionssicher
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Enterprise KI-System & AIBOM Auditor
            </h1>
            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              Vollautomatisierte Konformitäts- und Sicherheitsprüfung realer KI-Systeme gegen 26 harmonisierte Standards, Risiko-Klassifikationen und Pflichtkontrollen.
            </p>
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileUpload}
              className="hidden"
              id="project-json-file-input"
            />

            {/* Neues System erfassen */}
            <button
              onClick={handleOpenCreateModal}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
              title="Geführte Eingabemaske öffnen"
            >
              <Plus className="w-4 h-4" />
              <span>+ System erfassen</span>
            </button>

            {/* JSON hochladen */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-bold transition-all cursor-pointer border border-slate-700"
              title="Projekt-JSON (.json) direkt hochladen & sofort prüfen"
            >
              <Upload className="w-4 h-4 text-emerald-400" />
              <span>JSON importieren</span>
            </button>

            {/* PDF Audit-Dossier & Artefakte */}
            <button
              onClick={() => setIsPdfModalOpen(true)}
              disabled={!currentProject}
              className="flex items-center gap-1.5 px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 hover:text-white rounded-xl text-xs font-bold transition-all cursor-pointer border border-slate-700"
              title="Offiziellen Konformitätsbericht, EU-Erklärung, ISO SoA oder AIBOM als druckfertiges PDF-Dossier öffnen"
            >
              <Printer className="w-4 h-4 text-blue-400" />
              <span>PDF-Dossier</span>
            </button>

            {/* JSON Template */}
            <button
              onClick={handleDownloadSchabloneJson}
              className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition-all cursor-pointer"
              title="Offizielle EU AI Act Anhang IV Schablone als leere JSON-Vorlage herunterladen"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Schablone (.json)</span>
            </button>
          </div>
        </div>

        {/* 2. Structured Governance & Specialized Modules Hub */}
        <div className="p-4 bg-slate-50 border-b border-slate-200">
          <div className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2.5 px-1 flex items-center justify-between">
            <span>Integrierte Spezialmodule & Governance-Suiten:</span>
            <span className="text-[10px] text-slate-400 font-normal">Klicken zum Öffnen der Fachmodule</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            
            {/* Group 1: Security & Adversarial Testing */}
            <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-2xs space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-black text-slate-900">
                <ShieldAlert className="w-4 h-4 text-orange-600" />
                <span>1. Security & Red-Teaming</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setIsRedTeamModalOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-950 border border-orange-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5 text-orange-600" />
                  <span>Red-Teaming Lab</span>
                </button>
                <button
                  onClick={() => setIsIncidentModalOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-950 border border-red-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  <AlertOctagon className="w-3.5 h-3.5 text-red-600" />
                  <span>Incident-Simulator</span>
                </button>
                <button
                  onClick={() => setIsModelCatalogOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-950 border border-blue-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  <Database className="w-3.5 h-3.5 text-blue-600" />
                  <span>Modell-Katalog</span>
                </button>
              </div>
            </div>

            {/* Group 2: Compliance & Legal Directives */}
            <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-2xs space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-black text-slate-900">
                <Scale className="w-4 h-4 text-indigo-600" />
                <span>2. Compliance & Recht</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setIsEuDoCModalOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  <Landmark className="w-3.5 h-3.5 text-amber-600" />
                  <span>EU-Erklärung (DoC)</span>
                </button>
                <button
                  onClick={() => setIsFriaModalOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-950 border border-indigo-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  <Scale className="w-3.5 h-3.5 text-indigo-600" />
                  <span>FRIA-Folgenabschätzung</span>
                </button>
                <button
                  onClick={() => setIsVendorModalOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-950 border border-teal-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  <Building2 className="w-3.5 h-3.5 text-teal-600" />
                  <span>Lieferketten-Audit</span>
                </button>
              </div>
            </div>

            {/* Group 3: Maturity, DevSecOps & Rules */}
            <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-2xs space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-black text-slate-900">
                <Compass className="w-4 h-4 text-emerald-600" />
                <span>3. Reife, DevSecOps & Regeln</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setIsMaturityModalOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 text-slate-700" />
                  <span>Reifegrad-Radar</span>
                </button>
                <button
                  onClick={() => setIsKanbanModalOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border border-emerald-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Maßnahmen ({todos.filter(t => t.status !== 'COMPLETED' && t.status !== 'VERIFIED').length})</span>
                </button>
                <button
                  onClick={() => setIsCiCdModalOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  <Terminal className="w-3.5 h-3.5 text-slate-700" />
                  <span>CI/CD</span>
                </button>
                <button
                  onClick={() => setIsCustomRulesModalOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-slate-700" />
                  <span>Regeln ({customRules.filter(r => r.isActive).length})</span>
                </button>
                <button
                  onClick={() => setIsPluginInspectorOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5 text-slate-700" />
                  <span>Portfolio ({frameworks.length})</span>
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* 3. Clean System- & Scope-Selection Bar */}
        <div className="p-4 bg-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            
            {/* 1. Aktives System Auswählen */}
            <div className="flex items-center gap-2">
              <label htmlFor="project-audit-combobox" className="text-xs font-bold text-slate-600 whitespace-nowrap flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-blue-600" />
                <span>Aktives KI-System:</span>
              </label>
              <select
                id="project-audit-combobox"
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                {projects.length === 0 ? (
                  <option value="">Kein Projekt geladen</option>
                ) : (
                  projects.map(proj => (
                    <option key={proj.id} value={proj.id}>
                      {proj.name} ({proj.version})
                    </option>
                  ))
                )}
              </select>

              {onNavigateToProjects && (
                <button
                  type="button"
                  onClick={onNavigateToProjects}
                  className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  title="Projektverwaltung, JSON-Import & Schablonen öffnen"
                >
                  <FolderKanban className="w-3.5 h-3.5 text-indigo-600" />
                  <span className="hidden sm:inline">Projekte & Schablonen</span>
                </button>
              )}
            </div>

            {/* 2. Prüf-Scope Dropdown */}
            <div className="flex items-center gap-2">
              <label htmlFor="audit-scope-preset-combobox" className="text-xs font-bold text-slate-600 whitespace-nowrap flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-blue-600" />
                <span>Audit-Scope:</span>
              </label>
              <select
                id="audit-scope-preset-combobox"
                value={
                  effectiveScopeIds.length === 1
                    ? `ONLY_${effectiveScopeIds[0]}`
                    : 'CUSTOM'
                }
                onChange={(e) => handleComboboxScopeChange(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-300 text-slate-900 font-bold rounded-xl text-xs shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="EU_LEGAL">🇪🇺 EU AI Act & Behörden-Paket (AI Act, BSI, ISO 42001 & 23053)</option>
                <option value="APPSEC_TECH">🛡️ AppSec & Red Team (OWASP LLM, Agents, MITRE ATLAS)</option>
                <option value="ENTERPRISE_CISO">🏢 Enterprise CISO & AIMS (ISO 42001, NIST, CSA, SOC 2, ISO 27001)</option>
                <option value="ALL_STANDARDS">✨ Vollprüfung (Alle {frameworks.length} Standards & Plugins)</option>
                <optgroup label="Single Framework Filter">
                  {frameworks.map(fw => (
                    <option key={fw.id} value={`ONLY_${fw.id}`}>
                      {fw.shortName} ({fw.organization})
                    </option>
                  ))}
                </optgroup>
                <option value="CUSTOM">⚙️ Benutzerdefiniert ({effectiveScopeIds.length} aktiv)</option>
              </select>
            </div>

            {/* Quick System Badges */}
            <div className="hidden xl:flex items-center gap-1.5 pl-2 border-l border-slate-200">
              {projects.map(proj => {
                const isSelected = selectedProjectId === proj.id;
                return (
                  <div
                    key={proj.id}
                    onClick={() => setSelectedProjectId(proj.id)}
                    className={`group flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-700 shadow-xs'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                    }`}
                  >
                    <span className="max-w-[120px] truncate">{proj.name}</span>
                    <button
                      onClick={(e) => handleRequestDeleteProject(proj, e)}
                      title={`Projekt "${proj.name}" entfernen`}
                      className={`p-0.5 rounded transition-colors ${
                        isSelected 
                          ? 'text-blue-200 hover:text-white hover:bg-white/20' 
                          : 'text-slate-400 hover:text-rose-600 hover:bg-slate-200'
                      }`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>

          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {currentProject && (
              <>
                <button
                  onClick={handleOpenEditModal}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors cursor-pointer border border-slate-200"
                  title="Spezifikationen in der geführten Maske bearbeiten"
                >
                  <Edit3 className="w-3.5 h-3.5 text-slate-600" />
                  <span>Bearbeiten</span>
                </button>

                <button
                  onClick={handleOpenJsonEditor}
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer border border-slate-200"
                  title="Manifest-JSON direkt editieren"
                >
                  <FileCode className="w-3.5 h-3.5 text-slate-600" />
                  <span>JSON</span>
                </button>
              </>
            )}

            {/* Dropdown: Beispiel-Vorlagen */}
            <div className="relative">
              <button
                onClick={() => setIsTemplatesDropdownOpen(!isTemplatesDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold border border-slate-300 transition-colors cursor-pointer"
                title="Vorgefertigte Beispiel-Projekte laden"
              >
                <span>Referenz-System laden</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              </button>

              {isTemplatesDropdownOpen && (
                <div className="absolute right-0 mt-1 w-64 bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 z-20 space-y-1">
                  <div className="px-2 py-1 text-[10px] font-bold uppercase text-slate-400">
                    Vordefinierte Test-Systeme:
                  </div>
                  <button
                    onClick={() => handleLoadSamplePreset('LIPPENLESER')}
                    className="w-full text-left px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 rounded-lg font-medium cursor-pointer block"
                  >
                    1. Lippenleser (Biometrie High-Risk)
                  </button>
                  <button
                    onClick={() => handleLoadSamplePreset('DEEPFAKE')}
                    className="w-full text-left px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 rounded-lg font-medium cursor-pointer block"
                  >
                    2. Deepfake-Scanner (Forensik)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {!currentProject ? (
        /* Rich Onboarding Hub */
        <div className="p-8 sm:p-12 bg-white border border-slate-200 rounded-3xl space-y-8 shadow-xs">
          <div className="max-w-xl mx-auto text-center space-y-2">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto shadow-xs border border-blue-100 mb-3">
              <Cpu className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight">
              KI-System für Compliance-Audit wählen oder importieren
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Starten Sie sofort mit einem vorkonfigurierten Referenz-System oder laden Sie Ihr eigenes AIBOM-Manifest ein.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Option 1: Sample Preloads */}
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase bg-blue-100 text-blue-800">
                  Option 1: Schnellstart
                </span>
                <h4 className="font-extrabold text-sm text-slate-900">Referenz-Systeme testen</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Laden Sie realistische KI-Systeme mit dokumentierten Schwachstellen und Hochrisiko-Einstufungen.
                </p>
              </div>
              <div className="space-y-2 pt-2">
                <button
                  onClick={() => handleLoadSamplePreset('LIPPENLESER')}
                  className="w-full py-2 px-3 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-xl text-xs font-bold transition-all text-left flex items-center justify-between cursor-pointer"
                >
                  <span>Lippenleser (Biometrie)</span>
                  <span className="text-[10px] text-red-600 font-extrabold">High-Risk</span>
                </button>
                <button
                  onClick={() => handleLoadSamplePreset('DEEPFAKE')}
                  className="w-full py-2 px-3 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-xl text-xs font-bold transition-all text-left flex items-center justify-between cursor-pointer"
                >
                  <span>Deepfake-Scanner</span>
                  <span className="text-[10px] text-amber-600 font-extrabold">Art. 50</span>
                </button>
              </div>
            </div>

            {/* Option 2: Upload File */}
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-800">
                  Option 2: Import
                </span>
                <h4 className="font-extrabold text-sm text-slate-900">AIBOM / JSON hochladen</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Ziehen Sie Ihre Manifest-Datei (.json) per Drag & Drop hierhin oder wählen Sie eine Datei aus.
                </p>
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <Upload className="w-4 h-4" />
                <span>JSON-Datei auswählen</span>
              </button>
            </div>

            {/* Option 3: Guided Wizard */}
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase bg-indigo-100 text-indigo-800">
                  Option 3: Neuerfassung
                </span>
                <h4 className="font-extrabold text-sm text-slate-900">Geführter Erfassungsassistent</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Erfassen Sie Zweck, Architektur, Trainingsdaten und Kontrollmechanismen strukturiert nach EU AI Act Anhang IV.
                </p>
              </div>
              <button
                onClick={handleOpenCreateModal}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Schablone ausfüllen</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
        {/* 2. Schritt 2: Audit-Scope & Standards festlegen (Kategorien ODER manuell) */}
        <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-extrabold tracking-wider uppercase">
                  Schritt 2
                </span>
                <h3 className="font-extrabold text-base text-slate-900 tracking-tight">
                  Audit-Scope & Standards festlegen
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                Wählen Sie nach Rücksprache mit Ihrem Berater ein <strong>Experten-Paket</strong>, aktivieren Sie ganze <strong>Kategorien</strong> oder selektieren Sie die Standards <strong>manuell</strong>.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700 font-mono bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                {activeFrameworks.length} von {frameworks.length} Standards aktiv
              </span>
              <button
                onClick={() => setIsScopeSelectionOpen(!isScopeSelectionOpen)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                title={isScopeSelectionOpen ? "Bereich einklappen" : "Bereich ausklappen"}
              >
                {isScopeSelectionOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {isScopeSelectionOpen && (
            <div className="space-y-4 pt-1 animate-in fade-in duration-150">
              
              {/* Option A: Experten-Pakete nach Beratung (1-Klick Presets) */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  A. Empfohlene Experten-Pakete (1-Klick-Auswahl nach Berater-Gespräch):
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <button
                    onClick={() => applyScopePreset('EU_LEGAL')}
                    className="p-3 bg-slate-50 hover:bg-blue-50/60 border border-slate-200 hover:border-blue-300 rounded-xl text-left transition-all cursor-pointer group space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900 group-hover:text-blue-700">
                        EU AI Act & Behörden
                      </span>
                      <Landmark className="w-3.5 h-3.5 text-blue-600" />
                    </div>
                    <p className="text-[11px] text-slate-500 leading-tight">
                      EU AI Act, BSI AIC4 & ISO 42001 für Inverkehrbringer-Audits.
                    </p>
                  </button>

                  <button
                    onClick={() => applyScopePreset('APPSEC_TECH')}
                    className="p-3 bg-slate-50 hover:bg-teal-50/60 border border-slate-200 hover:border-teal-300 rounded-xl text-left transition-all cursor-pointer group space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900 group-hover:text-teal-700">
                        AppSec & Red Team
                      </span>
                      <Shield className="w-3.5 h-3.5 text-teal-600" />
                    </div>
                    <p className="text-[11px] text-slate-500 leading-tight">
                      OWASP LLM v2.0, OWASP Agentic & MITRE ATLAS für Modellhärtung.
                    </p>
                  </button>

                  <button
                    onClick={() => applyScopePreset('ENTERPRISE_CISO')}
                    className="p-3 bg-slate-50 hover:bg-indigo-50/60 border border-slate-200 hover:border-indigo-300 rounded-xl text-left transition-all cursor-pointer group space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900 group-hover:text-indigo-700">
                        Enterprise CISO & AIMS
                      </span>
                      <Layers className="w-3.5 h-3.5 text-indigo-600" />
                    </div>
                    <p className="text-[11px] text-slate-500 leading-tight">
                      ISO 42001, NIST AI RMF, CSA AI & SOC 2 für B2B-Verträge.
                    </p>
                  </button>

                  <button
                    onClick={() => applyScopePreset('ALL_STANDARDS')}
                    className="p-3 bg-slate-50 hover:bg-emerald-50/60 border border-slate-200 hover:border-emerald-300 rounded-xl text-left transition-all cursor-pointer group space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900 group-hover:text-emerald-700">
                        Vollprüfung (Alle)
                      </span>
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    <p className="text-[11px] text-slate-500 leading-tight">
                      Lückenlose Crosswalk-Prüfung über alle regulatorischen & technischen Standards.
                    </p>
                  </button>
                </div>
              </div>

              {/* Option B: Kategorien mit den Standards ODER manuelle Einzelwahl */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  B. Kategorien & Manuelle Feinabstimmung (Standards an- oder abwählen):
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {Object.entries(categorizedFrameworks).map(([catKey, fws]) => {
                    if (fws.length === 0) return null;
                    const catInfo = FRAMEWORK_CATEGORIES_INFO[catKey] || {
                      label: catKey,
                      description: '',
                      icon: 'Layers'
                    };

                    const activeInCat = fws.filter(f => effectiveScopeIds.includes(f.id)).length;
                    const allInCatActive = activeInCat === fws.length;

                    return (
                      <div 
                        key={catKey}
                        className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200 space-y-2.5 flex flex-col justify-between"
                      >
                        <div>
                          {/* Category Header with Master Switch */}
                          <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-2">
                            <div className="min-w-0">
                              <span className="font-bold text-xs text-slate-900 truncate block" title={catInfo.label}>
                                {catInfo.label}
                              </span>
                              <span className="text-[10px] text-slate-500 font-mono">
                                {activeInCat} von {fws.length} gewählt
                              </span>
                            </div>
                            <button
                              onClick={() => toggleCategoryInScope(catKey, !allInCatActive)}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors cursor-pointer shrink-0 ${
                                allInCatActive
                                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                                  : activeInCat > 0
                                  ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                                  : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              {allInCatActive ? 'Ganze Kategorie an' : 'Kategorie wählen'}
                            </button>
                          </div>

                          {/* Standards List inside Category */}
                          <div className="space-y-1.5 pt-2">
                            {fws.map(fw => {
                              const isChecked = effectiveScopeIds.includes(fw.id);
                              const isAiNative = fw.aiSpecificity === 'AI_NATIVE';
                              const isGeneral = fw.aiSpecificity === 'GENERAL_INFOSEC';

                              return (
                                <div
                                  key={fw.id}
                                  onClick={() => toggleFrameworkInScope(fw.id)}
                                  className={`p-2 rounded-lg border text-xs flex items-center justify-between gap-2 cursor-pointer transition-all ${
                                    isChecked
                                      ? 'bg-white border-blue-300 shadow-2xs text-slate-900'
                                      : 'bg-slate-100/50 border-slate-200 text-slate-400 opacity-70 hover:opacity-100'
                                  }`}
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${
                                      isChecked ? 'bg-blue-600 border-blue-500 text-white' : 'border-slate-300 bg-white'
                                    }`}>
                                      {isChecked && <Check className="w-2.5 h-2.5" />}
                                    </div>
                                    <div className="truncate">
                                      <span className="font-semibold text-xs block truncate">{fw.shortName}</span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1 shrink-0">
                                    {isAiNative && (
                                      <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                        KI-Nativ
                                      </span>
                                    )}
                                    {isGeneral && (
                                      <span className="px-1.5 py-0.2 rounded text-[9px] font-medium bg-slate-200 text-slate-600" title="Allgemeine IT-Baseline">
                                        Allg. IT
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}
        </div>

        {/* 3. Schritt 3: Scoreboard & Audit-Ergebnisse */}
        {auditReport && (
          <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            {/* Card 1: EU AI Act Risikoklasse */}
            <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                EU AI Act Risikoklasse
              </span>
              <div className="flex items-center gap-2">
                {auditReport.riskClassificationEuAiAct === 'HIGH_RISK' && (
                  <span className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-rose-600" />
                    HOCHRISIKO-SYSTEM (Anhang III)
                  </span>
                )}
                {auditReport.riskClassificationEuAiAct === 'SPECIFIC_TRANSPARENCY' && (
                  <span className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    TRANSPARENZPFLICHT (Art. 50)
                  </span>
                )}
                {auditReport.riskClassificationEuAiAct === 'LOW_MINIMAL_RISK' && (
                  <span className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    MINIMALES RISIKO
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-600 leading-tight">
                {auditReport.riskClassificationEuAiAct === 'HIGH_RISK' && 'Biometrische Verarbeitung erfordert zwingend CE-Kennzeichnung und Notified Body Audit vor Release.'}
                {auditReport.riskClassificationEuAiAct === 'SPECIFIC_TRANSPARENCY' && 'Erkennung/Generierung synthetischer Medien verlangt maschinenlesbare Kennzeichnung.'}
                {auditReport.riskClassificationEuAiAct === 'LOW_MINIMAL_RISK' && 'Standard-Sicherheitsanforderungen ohne behördliche Vorab-Zulassung.'}
              </p>
            </div>

            {/* Card 2 & 3: Visuelle Fortschrittsanzeige (Gauge-Chart) für Compliance-Reifegrad */}
            <div className="col-span-1 md:col-span-2">
              <ComplianceGaugeChart
                scorePercent={auditReport.overallScorePercent}
                totalControls={auditReport.findings.length}
                compliantCount={auditReport.compliantCount}
                warningCount={auditReport.warningCount}
                blockerCount={auditReport.blockerCount}
                projectName={currentProject?.name}
              />
            </div>

            {/* Card 4: Aktive Standards */}
            <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Geprüfte Standards
                </span>
                {onNavigateToMatrix && (
                  <button
                    onClick={onNavigateToMatrix}
                    className="text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
                  >
                    In Matrix ansehen &raquo;
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto">
                {activeFrameworks.map(fw => (
                  <span key={fw.id} className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-200">
                    {fw.shortName}
                  </span>
                ))}
              </div>
            </div>

          </div>

          {/* 4. Live-Simulation von Schutzmaßnahmen (Interaktiv) */}
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-slate-700" />
                <h3 className="font-bold text-sm text-slate-900">
                  Live-Simulation von Schutzmaßnahmen (Direkte Auswirkung auf Score & Blocker)
                </h3>
              </div>
              <span className="text-xs text-slate-500 hidden sm:inline">
                Klicken Sie Kontrollen an/aus, um die Auswirkung auf die Klauseln in Echtzeit zu testen
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {[
                { key: 'hasHumanInTheLoop', label: 'Human-in-the-Loop (Art. 14)', desc: 'Menschliche Kontrollinstanz vor Auslösung' },
                { key: 'hasContinuousLogging', label: 'WORM-Audit-Logging (Art. 12)', desc: '180 Tage manipulationssichere Logs' },
                { key: 'hasAdversarialDefense', label: 'Adversarial Defense (AML.T0015)', desc: 'Rausch-Filter & Härtung gegen Evasion' },
                { key: 'hasBiasTesting', label: 'Bias & Fairness Testing (ISO A.7)', desc: 'Gleichbehandlung über demografische Gruppen' },
                { key: 'hasSandboxedTools', label: 'MCP Sandbox & Tool-Isolation', desc: 'Sichere Laufzeitumgebung für Agent-Werkzeuge' },
                { key: 'hasMultiAgentZeroTrust', label: 'Multi-Agent Zero-Trust', desc: 'Kryptografische Signatur & mTLS zwischen Agenten' },
                { key: 'hasVectorAclAndTenantIsolation', label: 'Vektor-ACL & Mandanten-Isolation', desc: 'Trennung von Embeddings & RAG-Chunks' },
                { key: 'hasDlpPiiScrubbing', label: 'DLP & PII Scrubbing (DSGVO Art. 9)', desc: 'Automatische Anonymisierung vor LLM-Inferenz' },
              ].map(ctrl => {
                const isActive = !!currentProject.declaredControls[ctrl.key as keyof AIProjectManifest['declaredControls']];
                return (
                  <button
                    key={ctrl.key}
                    onClick={() => handleToggleControl(ctrl.key as any)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-2 ${
                      isActive 
                        ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950' 
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0">
                      <span className="font-bold text-xs block truncate">{ctrl.label}</span>
                      <span className="text-[11px] text-slate-500 block leading-tight">{ctrl.desc}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                      isActive ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'
                    }`}>
                      {isActive ? 'AKTIV' : 'FEHLT'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Strukturierte Tabellarische Master-Audit-Ansicht mit Prüfspalte */}
          <div className="space-y-4">
            
            {/* Top Toolbar: Search, Taxonomy Chips & Filter Chips */}
            <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-extrabold text-base text-slate-900">
                    Prüfbericht: Tabellarische Klausel- & Revisionsmatrix
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                    {filteredFindings.length} von {auditReport.findings.length} Klauseln
                  </span>
                </div>

                <div className="flex items-center gap-2.5 w-full lg:w-auto">
                  {/* Export als PDF Button */}
                  <button
                    onClick={() => setIsTablePdfModalOpen(true)}
                    className="flex items-center gap-2 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black transition-all shadow-xs cursor-pointer shrink-0"
                    title="Aktuelle Tabellenansicht mit Status-Farben und Notizen als sauberes Audit-Protokoll (PDF) exportieren"
                  >
                    <FileText className="w-4 h-4 text-emerald-400" />
                    <span>Export als PDF</span>
                  </button>

                  {/* Suche */}
                  <div className="relative max-w-sm w-full">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Klausel, Standard oder Notiz suchen..."
                      className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                    />
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Filter Chips Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
                
                {/* Status Chips */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">Status:</span>
                  {[
                    { id: 'ALL', label: `Alle (${auditReport.findings.length})` },
                    { id: 'BLOCKER', label: `🔴 Blocker (${auditReport.blockerCount})` },
                    { id: 'WARNING', label: `🟡 Warnungen (${auditReport.warningCount})` },
                    { id: 'COMPLIANT', label: `🟢 Konform (${auditReport.compliantCount})` },
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setFilterSeverity(tab.id as any)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                        filterSeverity === tab.id
                          ? 'bg-slate-900 text-white shadow-2xs'
                          : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Taxonomy Filter Chips */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">Taxonomie:</span>
                  {[
                    { id: 'ALL', label: 'Alle Taxonomien' },
                    { id: 'AGENTIC_AI_2026', label: '🤖 Agentic AI 2026' },
                    { id: 'DSGAI_2026', label: '🇪🇺 DSGAI 2026' },
                    { id: 'LLM_CORE', label: '🧠 LLM Core' },
                  ].map(tax => (
                    <button
                      key={tax.id}
                      onClick={() => setSelectedTaxonomy(tax.id as RiskTaxonomy)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                        selectedTaxonomy === tax.id
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {tax.label}
                    </button>
                  ))}
                </div>

              </div>
            </div>

            {/* Batch-Status-Update Toolbar */}
            {selectedFindingKeys.length > 0 && (
              <div className="p-3 bg-slate-900 text-white rounded-2xl shadow-lg border border-slate-800 flex flex-wrap items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center gap-2.5">
                  <span className="p-1.5 bg-indigo-600 text-white rounded-lg">
                    <CheckSquare className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="text-xs font-black text-white">
                      {selectedFindingKeys.length} von {filteredFindings.length} Kontrollen ausgewählt
                    </span>
                    <span className="text-[11px] text-slate-400 block sm:inline sm:ml-2">
                      (Sammelaktion für markierte Zeilen ausführen)
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {/* Alle auf Konform setzen */}
                  <button
                    onClick={() => handleBatchSetStatus('COMPLIANT')}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                    title="Alle markierten Kontrollen auf 'KONFORM' setzen"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Auf 'Konform' setzen</span>
                  </button>

                  {/* Auf Warnung setzen */}
                  <button
                    onClick={() => handleBatchSetStatus('WARNING')}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                    title="Alle markierten Kontrollen auf 'WARNUNG' setzen"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Auf 'Warnung' setzen</span>
                  </button>

                  {/* Auf Blocker setzen */}
                  <button
                    onClick={() => handleBatchSetStatus('BLOCKER')}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                    title="Alle markierten Kontrollen auf 'BLOCKER' setzen"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Auf 'Blocker' setzen</span>
                  </button>

                  {/* TOMs aktivieren */}
                  <button
                    onClick={handleBatchActivateControls}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 bg-indigo-700 hover:bg-indigo-600 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                    title="Zugeordnete Schutzmaßnahmen (TOMs) für markierte Klauseln aktivieren"
                  >
                    <Sliders className="w-3.5 h-3.5 text-indigo-300" />
                    <span>TOMs aktivieren</span>
                  </button>

                  {/* Notiz hinterlegen */}
                  <button
                    onClick={() => setBatchNoteModalOpen(true)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    title="Prüfernotiz für alle markierten Klauseln hinterlegen"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                    <span>Notiz hinterlegen</span>
                  </button>

                  {/* In Kanban */}
                  <button
                    onClick={handleBatchAddToKanban}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    title="Markierte Klauseln als Aufgaben in das Remediation-Kanban übernehmen"
                  >
                    <CheckSquare className="w-3.5 h-3.5 text-slate-400" />
                    <span>In Kanban</span>
                  </button>

                  {/* Status zurücksetzen */}
                  <button
                    onClick={handleBatchResetStatus}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                    title="Manuelle Status-Overrides für markierte Zeilen zurücksetzen"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Zurücksetzen</span>
                  </button>

                  {/* Auswahl aufheben */}
                  <button
                    onClick={() => setSelectedFindingKeys([])}
                    className="p-1.5 hover:bg-white/10 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                    title="Auswahl aufheben"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Tabellarische Ansicht */}
            {filteredFindings.length === 0 ? (
              <div className="p-8 text-center bg-white border border-slate-200 rounded-2xl space-y-2">
                <p className="text-sm font-bold text-slate-700">Keine Befunde für die aktuellen Filterkriterien gefunden.</p>
                <button
                  onClick={() => {
                    setFilterSeverity('ALL');
                    setSelectedTaxonomy('ALL');
                    setSearchQuery('');
                  }}
                  className="px-3 py-1.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Filter zurücksetzen
                </button>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-600 tracking-wider">
                        <th className="py-3 px-3 w-[4%] text-center">
                          <input 
                            type="checkbox"
                            checked={filteredFindings.length > 0 && filteredFindings.every(f => selectedFindingKeys.includes(`${f.frameworkName}-${f.clauseId}`))}
                            onChange={handleToggleSelectAllVisible}
                            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                            title="Alle sichtbaren Zeilen markieren / abwählen"
                          />
                        </th>
                        <th className="py-3 px-4 w-[16%]">Standard & Klausel</th>
                        <th className="py-3 px-4 w-[26%]">Titel & Feststellung</th>
                        <th className="py-3 px-4 w-[15%] text-center">Audit-Status</th>
                        <th className="py-3 px-4 w-[21%]">Technische Maßnahme (TOM)</th>
                        <th className="py-3 px-4 w-[18%] text-right">Prüf- & Aktionsspalte</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredFindings.map((finding, idx) => {
                        const isBlocker = finding.severity === 'BLOCKER';
                        const isWarning = finding.severity === 'WARNING';
                        const isCompliant = finding.severity === 'COMPLIANT';
                        const rowKey = `${finding.frameworkName}-${finding.clauseId}`;
                        const isSelected = selectedFindingKeys.includes(rowKey);
                        const isExpanded = expandedFindingId === rowKey;
                        const relatedControl = getRelatedControlForFinding(finding);
                        const isControlActive = relatedControl && currentProject ? !!currentProject.declaredControls[relatedControl.key] : false;
                        const isAddedToKanban = !!addedToKanbanMap[rowKey];
                        const isEditingNote = editingNoteKey === rowKey;

                        return (
                          <React.Fragment key={rowKey || idx}>
                            <tr className={`transition-colors ${
                              isSelected
                                ? 'bg-indigo-50/80 ring-1 ring-inset ring-indigo-300'
                                : isBlocker ? 'bg-rose-50/20 hover:bg-rose-50/30' : isWarning ? 'bg-amber-50/20 hover:bg-amber-50/30' : 'hover:bg-slate-50/80'
                            }`}>
                              {/* Spalte 0: Zeilen-Checkbox */}
                              <td className="py-3.5 px-3 text-center align-top">
                                <input 
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => handleToggleSelectKey(rowKey)}
                                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer mt-1"
                                />
                              </td>

                              {/* Spalte 1: Standard & Klausel */}
                              <td className="py-3.5 px-4 align-top space-y-1">
                                <div className="flex flex-col items-start gap-1">
                                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900 text-white">
                                    {finding.frameworkName}
                                  </span>
                                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-800 border border-slate-200">
                                    {finding.clauseId}
                                  </span>
                                </div>
                              </td>

                              {/* Spalte 2: Titel & Feststellung + Notizen */}
                              <td className="py-3.5 px-4 align-top space-y-1.5">
                                <h4 className="font-bold text-slate-900 leading-snug">
                                  {finding.title}
                                </h4>
                                <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                                  {finding.plainLanguageExplanation}
                                </p>

                                {/* Prüfer-Notiz Anzeige */}
                                {finding.auditorNote && !isEditingNote && (
                                  <div className="p-2 bg-indigo-50/90 border border-indigo-200 rounded-xl text-[11px] text-indigo-950 mt-1 flex items-start justify-between gap-1.5">
                                    <div className="space-y-0.5">
                                      <span className="text-[9px] uppercase font-extrabold text-indigo-700 block">Prüfer-Notiz:</span>
                                      <p className="italic">{finding.auditorNote}</p>
                                    </div>
                                    <button
                                      onClick={() => {
                                        setEditingNoteKey(rowKey);
                                        setNoteInputValue(finding.auditorNote || '');
                                      }}
                                      className="p-1 text-indigo-600 hover:bg-indigo-100 rounded-lg cursor-pointer"
                                      title="Notiz bearbeiten"
                                    >
                                      <Edit3 className="w-3 h-3" />
                                    </button>
                                  </div>
                                )}

                                {!finding.auditorNote && !isEditingNote && (
                                  <button
                                    onClick={() => {
                                      setEditingNoteKey(rowKey);
                                      setNoteInputValue('');
                                    }}
                                    className="text-[10px] font-semibold text-slate-400 hover:text-indigo-600 flex items-center gap-1 cursor-pointer pt-0.5"
                                  >
                                    <MessageSquare className="w-3 h-3" />
                                    <span>+ Notiz hinzufügen</span>
                                  </button>
                                )}

                                {isEditingNote && (
                                  <div className="p-2 bg-white border border-indigo-300 rounded-xl space-y-1.5 mt-1 shadow-2xs">
                                    <span className="text-[10px] font-bold text-indigo-900 block">Prüfer-Notiz:</span>
                                    <textarea
                                      value={noteInputValue}
                                      onChange={(e) => setNoteInputValue(e.target.value)}
                                      placeholder="Notiz eingeben (z.B. Freigabe durch CISO)..."
                                      rows={2}
                                      className="w-full text-xs p-1.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500 bg-slate-50"
                                      autoFocus
                                    />
                                    <div className="flex items-center justify-end gap-1">
                                      <button
                                        onClick={() => setEditingNoteKey(null)}
                                        className="px-2 py-1 text-[10px] text-slate-500 hover:bg-slate-100 rounded cursor-pointer"
                                      >
                                        Abbrechen
                                      </button>
                                      <button
                                        onClick={() => handleSaveSingleNote(rowKey, noteInputValue)}
                                        className="px-2.5 py-1 text-[10px] font-bold bg-indigo-600 text-white rounded cursor-pointer hover:bg-indigo-700"
                                      >
                                        Speichern
                                      </button>
                                    </div>
                                  </div>
                                )}

                                <div>
                                  <button
                                    onClick={() => setExpandedFindingId(isExpanded ? null : rowKey)}
                                    className="text-[10px] font-bold text-indigo-600 hover:underline flex items-center gap-0.5 cursor-pointer pt-0.5"
                                  >
                                    <span>{isExpanded ? 'Details verbergen' : 'Vollständige Begründung anzeigen'}</span>
                                    {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                  </button>
                                </div>
                              </td>

                              {/* Spalte 3: Audit-Status */}
                              <td className="py-3.5 px-4 align-top text-center space-y-1">
                                {isBlocker && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-rose-100 text-rose-800 border border-rose-300 shadow-2xs">
                                    <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                                    BLOCKER (P0)
                                  </span>
                                )}
                                {isWarning && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300 shadow-2xs">
                                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                                    WARNUNG (P1)
                                  </span>
                                )}
                                {isCompliant && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                    KONFORM
                                  </span>
                                )}

                                {finding.statusOverride && (
                                  <div className="flex items-center justify-center gap-1 pt-1">
                                    <span className="text-[9px] text-slate-500 italic">
                                      Manuell angepasst
                                    </span>
                                    <button
                                      onClick={() => {
                                        const nextOverrides = { ...findingOverrides };
                                        if (nextOverrides[rowKey]) {
                                          delete nextOverrides[rowKey].statusOverride;
                                          if (!nextOverrides[rowKey].auditorNote) {
                                            delete nextOverrides[rowKey];
                                          }
                                        }
                                        saveOverrides(nextOverrides);
                                      }}
                                      className="text-slate-400 hover:text-slate-700 cursor-pointer"
                                      title="Auf automatische Bewertung zurücksetzen"
                                    >
                                      <RotateCcw className="w-2.5 h-2.5" />
                                    </button>
                                  </div>
                                )}
                              </td>

                              {/* Spalte 4: Technische Maßnahme (TOM) */}
                              <td className="py-3.5 px-4 align-top">
                                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-mono text-slate-800 leading-snug">
                                  {finding.technicalRemediation}
                                </div>
                              </td>

                              {/* Spalte 5: Prüf- & Aktionsspalte */}
                              <td className="py-3.5 px-4 align-top text-right space-y-1.5">
                                <div className="flex flex-col items-end gap-1.5">
                                  
                                  {/* Schutzmaßnahme direkt zuschalten */}
                                  {relatedControl && (
                                    <button
                                      onClick={() => handleToggleControl(relatedControl.key)}
                                      className={`w-full max-w-[170px] py-1.5 px-2.5 rounded-xl text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs ${
                                        isControlActive
                                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                          : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200'
                                      }`}
                                      title={isControlActive ? `${relatedControl.label} ist aktiv` : `${relatedControl.label} aktivieren, um Klausel zu erfüllen`}
                                    >
                                      {isControlActive ? (
                                        <>
                                          <Check className="w-3.5 h-3.5" />
                                          <span className="truncate">Maßnahme aktiv</span>
                                        </>
                                      ) : (
                                        <>
                                          <Plus className="w-3.5 h-3.5 text-indigo-600" />
                                          <span className="truncate">Schutz zuschalten</span>
                                        </>
                                      )}
                                    </button>
                                  )}

                                  {/* Als Kanban-Ticket anlegen */}
                                  <button
                                    onClick={() => handleAddToKanban(finding)}
                                    className={`w-full max-w-[170px] py-1 px-2.5 rounded-xl text-[10px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer border ${
                                      isAddedToKanban
                                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                        : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                                    }`}
                                  >
                                    <CheckSquare className="w-3 h-3 text-slate-500" />
                                    <span>{isAddedToKanban ? '✓ Im Kanban angelegt' : 'Als Ticket anlegen'}</span>
                                  </button>

                                </div>
                              </td>
                            </tr>

                            {/* Ausklappbare Detail-Zeile */}
                            {isExpanded && (
                              <tr className="bg-slate-50/90 border-b border-slate-200">
                                <td colSpan={6} className="p-4 space-y-3">
                                  <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-2 text-xs">
                                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                                      <span className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                                        <Info className="w-4 h-4 text-indigo-600" />
                                        <span>Ausführliche Revisionsanalyse: {finding.clauseId} ({finding.frameworkName})</span>
                                      </span>
                                      <span className="text-[11px] font-mono text-slate-500">
                                        Projekt: {currentProject?.name} ({currentProject?.version})
                                      </span>
                                    </div>
                                    <p className="text-slate-700 leading-relaxed">
                                      {finding.plainLanguageExplanation}
                                    </p>
                                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                                      <span className="font-bold text-slate-800 text-[11px] block">
                                        Vorgeschriebene Abhilfemaßnahme & Umsetzungsanleitung:
                                      </span>
                                      <p className="text-slate-600 font-mono text-[11px]">
                                        {finding.technicalRemediation}
                                      </p>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
          </>
        )}
        </>
      )}

      {/* MODAL 1: Projekt-Eingabemaske / Schablone */}
      <ProjectFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSave={handleSaveProjectFromModal}
        initialData={formInitialData}
      />

      {/* MODAL 2: Offizielles druckfertiges PDF-Dossier */}
      {isPdfModalOpen && currentProject && auditReport && (
        <AuditPdfReportModal
          isOpen={isPdfModalOpen}
          onClose={() => setIsPdfModalOpen(false)}
          report={auditReport}
          project={currentProject}
          activeFrameworks={activeFrameworks}
          onAddLogEvent={onAddLogEvent}
        />
      )}

      {/* MODAL 3: JSON Manifest Editor Modal */}
      {isJsonModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full p-6 space-y-4 shadow-xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileCode className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-base text-slate-900">
                  KI-Projektprotokoll (AIBOM / EU Annex IV JSON)
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer border border-slate-300 transition-colors">
                  <Upload className="w-3.5 h-3.5 text-slate-600" />
                  <span>Datei laden (.json)</span>
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const r = new FileReader();
                        r.onload = (ev) => {
                          setJsonText(ev.target?.result as string);
                        };
                        r.readAsText(file);
                      }
                    }}
                    className="hidden"
                  />
                </label>
                <button 
                  onClick={() => setIsJsonModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-600">
              Passen Sie die technischen Spezifikationen Ihres KI-Systems direkt im JSON an oder fügen Sie ein eigenes AIBOM-Manifest ein.
            </p>

            {jsonError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold">
                {jsonError}
              </div>
            )}

            <div className="flex-1 min-h-[300px] border border-slate-300 rounded-xl overflow-hidden font-mono text-xs">
              <textarea
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                className="w-full h-full p-3 resize-none focus:outline-hidden"
                rows={16}
                spellCheck={false}
              />
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-[11px] text-slate-500">
                100% lokal validiert • Keine Cloud-Übertragung
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsJsonModalOpen(false)}
                  className="px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Abbrechen
                </button>
                <button
                  onClick={handleSaveJson}
                  className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs cursor-pointer"
                >
                  Speichern & Neu prüfen
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: In-App Bestätigung für Projekt-Löschung */}
      {projectToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3">
              <div className="p-3 bg-rose-100 text-rose-700 rounded-xl shrink-0">
                <Trash2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-extrabold text-base text-slate-900">
                  Projekt wirklich löschen?
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Möchten Sie das KI-Projekt <strong>"{projectToDelete.name}"</strong> wirklich unwiderruflich entfernen?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setProjectToDelete(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                onClick={handleConfirmDeleteProject}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Projekt löschen</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: Standard-Portfolio & Plugin Katalog Modal */}
      {isPluginInspectorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-600/30 rounded-xl border border-blue-500/30">
                  <Layers className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold tracking-tight">
                    Standard-Portfolio & Plugin-Katalog
                  </h3>
                  <p className="text-xs text-slate-300">
                    Übersicht über alle {frameworks.length} im System aktiven Prüf-Plugins, Regularien & Normen
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsPluginInspectorOpen(false)}
                className="p-1.5 hover:bg-white/10 rounded-xl transition-colors cursor-pointer text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Plugin Grid */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {frameworks.map((fw) => {
                  const isActive = effectiveScopeIds.includes(fw.id);
                  return (
                    <div
                      key={fw.id}
                      className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                        isActive
                          ? 'bg-blue-50/40 border-blue-300 shadow-2xs'
                          : 'bg-slate-50/80 border-slate-200 opacity-75'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                              {fw.organization} • {fw.version}
                            </span>
                            <h4 className="font-extrabold text-sm text-slate-900 leading-snug">
                              {fw.name}
                            </h4>
                          </div>
                          <button
                            onClick={() => toggleFrameworkInScope(fw.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer border ${
                              isActive
                                ? 'bg-blue-600 text-white border-blue-700 shadow-2xs'
                                : 'bg-slate-200 text-slate-700 hover:bg-slate-300 border-slate-300'
                            }`}
                          >
                            {isActive ? 'Aktiv im Scope' : '+ Aktivieren'}
                          </button>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed">
                          {fw.description}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px]">
                        <span className="font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-2xs">
                          {fw.totalControlsCount} Kontrollen / Kriterien
                        </span>
                        <a
                          href={fw.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 font-bold text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          <span>Offizielle Norm</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 rounded-b-2xl flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600">
                {effectiveScopeIds.length} von {frameworks.length} Plugins für den Prüf-Lauf ausgewählt
              </span>
              <button
                onClick={() => setIsPluginInspectorOpen(false)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Fertig & Schließen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 6: Eigene Prüfregeln & Kriterien Manager */}
      <CustomRulesModal
        isOpen={isCustomRulesModalOpen}
        onClose={() => setIsCustomRulesModalOpen(false)}
        customRules={customRules}
        onSaveCustomRules={handleSaveCustomRules}
        currentProject={currentProject || undefined}
      />

      {/* MODAL 7: CI/CD & GitHub Actions Pipeline Generator */}
      <CiCdPipelineGeneratorModal
        isOpen={isCiCdModalOpen}
        onClose={() => setIsCiCdModalOpen(false)}
        currentProject={currentProject}
        customRules={customRules}
      />

      {/* MODAL 8: KI-Reifegrad-Radar & Benchmark */}
      <MaturityRadarModal
        isOpen={isMaturityModalOpen}
        onClose={() => setIsMaturityModalOpen(false)}
        currentProject={currentProject}
      />

      {/* MODAL 9: Remediation-Kanban & Maßnahmen-Tracker */}
      <RemediationKanbanModal
        isOpen={isKanbanModalOpen}
        onClose={() => setIsKanbanModalOpen(false)}
        currentProject={currentProject}
        findings={auditReport?.findings || []}
        todos={todos}
        onSaveTodos={handleSaveTodos}
      />

      {/* MODAL 10: KI-Modell-Katalog & Asset-Inventar */}
      <ModelCatalogModal
        isOpen={isModelCatalogOpen}
        onClose={() => setIsModelCatalogOpen(false)}
        currentProject={currentProject}
      />

      {/* MODAL 11: Incident-Response & Drift-Simulator */}
      <IncidentSimulatorModal
        isOpen={isIncidentModalOpen}
        onClose={() => setIsIncidentModalOpen(false)}
        currentProject={currentProject}
      />

      {/* MODAL 12: EU-Konformitätserklärung (DoC Anhang V) */}
      <EuDoCGeneratorModal
        isOpen={isEuDoCModalOpen}
        onClose={() => setIsEuDoCModalOpen(false)}
        currentProject={currentProject}
      />

      {/* MODAL 13: Live Red-Teaming & Prompt Injection Playground */}
      <RedTeamPlaygroundModal
        isOpen={isRedTeamModalOpen}
        onClose={() => setIsRedTeamModalOpen(false)}
        currentProject={currentProject}
      />

      {/* MODAL 14: Grundrechte-Folgenabschätzung (FRIA nach Art. 27 EU AI Act) */}
      <FriaAssessmentModal
        isOpen={isFriaModalOpen}
        onClose={() => setIsFriaModalOpen(false)}
        currentProject={currentProject}
      />

      {/* MODAL 15: KI-Lieferketten- & Vendor-Due-Diligence */}
      <VendorDueDiligenceModal
        isOpen={isVendorModalOpen}
        onClose={() => setIsVendorModalOpen(false)}
        currentProject={currentProject}
      />

      {/* MODAL 16: Aktuelle Tabellenansicht als PDF Exportieren */}
      {isTablePdfModalOpen && currentProject && (
        <TableAuditPdfModal
          isOpen={isTablePdfModalOpen}
          onClose={() => setIsTablePdfModalOpen(false)}
          project={currentProject}
          findings={filteredFindings}
          activeFrameworks={activeFrameworks}
          scorePercent={auditReport?.overallScorePercent || 0}
          filterContext={{
            severity: filterSeverity,
            taxonomy: selectedTaxonomy,
            searchQuery: searchQuery
          }}
          onAddLogEvent={onAddLogEvent}
        />
      )}

      {/* MODAL 17: Sammelnotiz für markierte Kontrollen */}
      {batchNoteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                  <MessageSquare className="w-5 h-5" />
                </span>
                <h3 className="font-bold text-base text-slate-900">
                  Prüfernotiz für {selectedFindingKeys.length} Kontrollen
                </h3>
              </div>
              <button
                onClick={() => setBatchNoteModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">
                Vermerk / Revisionsnotiz:
              </label>
              <textarea
                value={batchNoteValue}
                onChange={(e) => setBatchNoteValue(e.target.value)}
                placeholder="z.B.: Freigegeben durch CISO nach technischer Vor-Ort-Überprüfung..."
                rows={4}
                className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-slate-50 font-sans"
                autoFocus
              />
              <p className="text-[11px] text-slate-500">
                Diese Notiz wird für alle aktuell {selectedFindingKeys.length} ausgewählten Kontrollen hinterlegt und im Audit-Protokoll sowie im PDF-Export aufgeführt.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  setBatchNoteModalOpen(false);
                  setBatchNoteValue('');
                }}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                onClick={() => handleApplyBatchNote(batchNoteValue)}
                disabled={!batchNoteValue.trim()}
                className="px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl shadow-xs cursor-pointer"
              >
                Notiz für {selectedFindingKeys.length} Kontrollen anwenden
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

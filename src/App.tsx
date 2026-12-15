import React, { useState, useEffect, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { ViewMode } from './components/Navbar';
import { CrosswalkMatrix } from './components/CrosswalkMatrix';
import { SplitView } from './components/SplitView';
import { FrameworkExplorer } from './components/FrameworkExplorer';
import { GapAnalysisDashboard } from './components/GapAnalysisDashboard';
import { ArchitectureSandbox } from './components/ArchitectureSandbox';
import { ControlDetailModal } from './components/ControlDetailModal';
import { AiAssistantDrawer } from './components/AiAssistantDrawer';
import { ExportModal } from './components/ExportModal';
import { JsonImportModal } from './components/JsonImportModal';
import { PluginManager } from './components/PluginManager';
import { ImportStandardPluginModal } from './components/ImportStandardPluginModal';
import { ProjectAuditRunner } from './components/ProjectAuditRunner';
import { ProjectsManagerView } from './components/ProjectsManagerView';
import { AuditHistoryTimeline } from './components/AuditHistoryTimeline';
import { HandbuchView } from './components/HandbuchView';
import { DsgaiDashboard } from './components/DsgaiDashboard';
import { CodebaseAuditView } from './components/CodebaseAuditView';


import { FRAMEWORKS } from './data/frameworks';
import { GENAI_RISKS } from './data/risks';
import { CROSSWALK_DATA } from './data/crosswalkData';
import { SAMPLE_PROJECTS } from './data/sampleProjects';
import { 
  ArchitectureScenario, 
  FilterState, 
  Framework, 
  GenAIRisk, 
  ImplementationStatus, 
  UserOverridesMap, 
  SecurityPlugin,
  XAxisConfig,
  AuditTrailEvent,
  AIProjectManifest
} from './types';
import { filterCrosswalkData, getCoverageStats } from './utils/crosswalkUtils';
import { getStoredAuditTrail, appendAuditTrailEvent, getStoredAuditorProfile } from './utils/auditTrailUtils';
import { Lock, ShieldCheck, Compass, SlidersHorizontal, Plus, Download, Upload, AlertTriangle, History, FolderKanban } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'genai_security_crosswalk_overrides_v2';

export default function App() {
  // Aktiver Reiter
  const [activeView, setActiveView] = useState<ViewMode>('matrix');

  // Plugins State (geladen aus data/plugins/ über API)
  const [plugins, setPlugins] = useState<SecurityPlugin[]>([]);
  const [pluginsLoading, setPluginsLoading] = useState(true);

  // Liste bekannter Dummy/Mock-IDs zur automatischen Bereinigung
  const MOCK_PROJECT_IDS = useMemo(() => new Set([
    'proj-dnid-rppg',
    'proj-lippenleser',
    'proj-deepfakescanner',
    'proj-aethelgard-agent',
    'proj-finscore-credit',
    'proj-mediscan-onco',
    'proj-omnisearch-rag',
    'dnid-rppg-biometric-liveness-system'
  ]), []);

  // Globale KI-Projekte (AIBOM / EU AI Act Anhang IV) - Startet sauber leer ohne Dummydaten
  const [projects, setProjects] = useState<AIProjectManifest[]>(() => {
    try {
      const saved = localStorage.getItem('harmonize_custom_projects_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // Bereinige automatisch veraltete Dummy-Datensätze
          const userOnly = parsed.filter(p => !MOCK_PROJECT_IDS.has(p.id));
          return userOnly;
        }
      }
    } catch (e) {}
    return [];
  });

  const [activeProjectId, setActiveProjectId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('harmonize_active_project_id');
      if (saved && !MOCK_PROJECT_IDS.has(saved)) return saved;
    } catch (e) {}
    return '';
  });

  const activeProject = useMemo(() => {
    if (!projects || projects.length === 0) return null;
    return projects.find(p => p.id === activeProjectId) || projects[0] || null;
  }, [projects, activeProjectId]);

  // Lade nur echte persistierte Projekte aus /api/projects
  useEffect(() => {
    const fetchServerProjects = async () => {
      try {
        const res = await fetch('/api/projects');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.projects)) {
            const validUserProjects = data.projects.filter((p: AIProjectManifest) => !MOCK_PROJECT_IDS.has(p.id));
            if (validUserProjects.length > 0) {
              setProjects(prev => {
                const map = new Map<string, AIProjectManifest>();
                prev.forEach(p => map.set(p.id, p));
                validUserProjects.forEach((p: AIProjectManifest) => map.set(p.id, p));
                return Array.from(map.values());
              });
            }
          }
        }
      } catch (err) {
        console.warn('Backend API für Projekte nicht erreichbar:', err);
      }
    };
    fetchServerProjects();
  }, [MOCK_PROJECT_IDS]);

  // Standard-Plugin Import Modal
  const [isStandardImportModalOpen, setIsStandardImportModalOpen] = useState(false);

  // X-Achsen Konfiguration (vom Nutzer frei definierbar)
  const [xAxisConfig, setXAxisConfig] = useState<XAxisConfig>(() => ({
    mode: 'FRAMEWORKS',
    orderedFrameworkIds: FRAMEWORKS.map(f => f.id),
    hiddenFrameworkIds: []
  }));

  const fetchPlugins = async () => {
    try {
      const res = await fetch('/api/plugins');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.plugins)) {
          setPlugins(data.plugins);
        }
      }
    } catch (err) {
      console.warn('Backend API für Plugins nicht erreichbar:', err);
    } finally {
      setPluginsLoading(false);
    }
  };

  useEffect(() => {
    fetchPlugins();
  }, []);

  // Dynamisch verfügbare Frameworks (Basis + importierte Framework-Plugins)
  const allFrameworks: Framework[] = useMemo(() => {
    const list = [...FRAMEWORKS];
    plugins.forEach(p => {
      if (p.type === 'FRAMEWORK' || p.category) {
        const exists = list.some(f => f.id === p.id);
        if (!exists) {
          list.push({
            id: p.id,
            name: p.name,
            shortName: p.shortName || p.name,
            version: p.version || '1.0.0',
            organization: p.organization || p.author || 'Standards Gremium',
            type: (p.category as any) || 'Industry Standard',
            description: p.description || '',
            badgeColor: p.badgeColor || 'blue',
            totalControlsCount: p.totalControlsCount || 25,
            officialUrl: p.officialUrl || '#'
          });
        }
      }
    });
    return list;
  }, [plugins]);

  // Synchronize X-axis ordered frameworks if new frameworks are discovered
  useEffect(() => {
    setXAxisConfig(prev => {
      const currentIds = prev.orderedFrameworkIds;
      const newIds = allFrameworks.map(f => f.id).filter(id => !currentIds.includes(id));
      if (newIds.length === 0) return prev;
      return {
        ...prev,
        orderedFrameworkIds: [...currentIds, ...newIds]
      };
    });
  }, [allFrameworks]);

  // Audit-Historie State (revisionssicher im Browser-Speicher)
  const [auditLogs, setAuditLogs] = useState<AuditTrailEvent[]>(() => {
    return getStoredAuditTrail();
  });

  const handleAppendAuditLog = (event: Omit<AuditTrailEvent, 'id' | 'timestamp' | 'integrityHash'>) => {
    const created = appendAuditTrailEvent(event);
    setAuditLogs(prev => [created, ...prev]);
  };

  const handleReviewPlugin = async (pluginId: string, reviewedBy: string, reviewNotes: string) => {
    try {
      const res = await fetch(`/api/plugins/${encodeURIComponent(pluginId)}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewStatus: 'REVIEWED', reviewedBy, reviewNotes })
      });
      if (res.ok) {
        const data = await res.json();
        setPlugins(prev => prev.map(p => p.id === pluginId ? data.plugin : p));
      }
    } catch (err) {
      console.error('Fehler bei Plugin-Review:', err);
      setPlugins(prev => prev.map(p => p.id === pluginId ? {
        ...p,
        reviewStatus: 'REVIEWED',
        reviewedBy,
        reviewedAt: new Date().toISOString(),
        reviewNotes
      } : p));
    }

    const auditor = getStoredAuditorProfile();
    handleAppendAuditLog({
      actor: reviewedBy || auditor.name,
      actorRole: auditor.role,
      actionType: 'PLUGIN_REVIEW',
      actionTitle: `Standard-Plugin freigegeben: ${pluginId}`,
      targetId: pluginId,
      targetTitle: `Plugin: ${pluginId}`,
      newValue: 'REVIEWED',
      details: reviewNotes || 'Formale Freigabe für Audit-Zwecke erteilt.'
    });
  };

  const handleResetPluginReview = async (pluginId: string) => {
    try {
      const res = await fetch(`/api/plugins/${encodeURIComponent(pluginId)}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          reviewStatus: 'UNREVIEWED', 
          reviewedBy: undefined, 
          reviewNotes: 'Freigabe widerrufen. Erneute Prüfung erforderlich.' 
        })
      });
      if (res.ok) {
        const data = await res.json();
        setPlugins(prev => prev.map(p => p.id === pluginId ? data.plugin : p));
      }
    } catch (err) {
      console.error('Fehler beim Zurücksetzen des Reviews:', err);
      setPlugins(prev => prev.map(p => p.id === pluginId ? {
        ...p,
        reviewStatus: 'UNREVIEWED',
        reviewedBy: undefined,
        reviewedAt: undefined,
        reviewNotes: 'Freigabe widerrufen.'
      } : p));
    }

    const auditor = getStoredAuditorProfile();
    handleAppendAuditLog({
      actor: auditor.name,
      actorRole: auditor.role,
      actionType: 'PLUGIN_REVIEW',
      actionTitle: `Plugin-Freigabe widerrufen: ${pluginId}`,
      targetId: pluginId,
      targetTitle: `Plugin: ${pluginId}`,
      newValue: 'UNREVIEWED',
      details: 'Freigabestatus zurückgesetzt. Erneute Validierung erforderlich.'
    });
  };

  const handleTogglePlugin = async (pluginId: string, isActive: boolean) => {
    try {
      const res = await fetch(`/api/plugins/${encodeURIComponent(pluginId)}/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive })
      });
      if (res.ok) {
        const data = await res.json();
        setPlugins(prev => prev.map(p => p.id === pluginId ? data.plugin : p));
      }
    } catch (err) {
      console.error('Fehler beim Umschalten des Plugins:', err);
      setPlugins(prev => prev.map(p => p.id === pluginId ? { ...p, isActive } : p));
    }
  };

  const handleDeletePlugin = async (pluginId: string) => {
    try {
      const res = await fetch(`/api/plugins/${encodeURIComponent(pluginId)}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setPlugins(prev => prev.filter(p => p.id !== pluginId));
      }
    } catch (err) {
      console.error('Fehler beim Löschen des Plugins:', err);
      setPlugins(prev => prev.filter(p => p.id !== pluginId));
    }
  };

  const handleSaveNewPlugin = async (newPlugin: Partial<SecurityPlugin>) => {
    const res = await fetch('/api/plugins', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newPlugin)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Fehler beim Speichern des Plugins.');
    }
    const data = await res.json();
    setPlugins(prev => [...prev, data.plugin]);
  };

  const handleImportStandardSuccess = (newStandardPlugin: SecurityPlugin) => {
    setPlugins(prev => {
      const exists = prev.some(p => p.id === newStandardPlugin.id);
      return exists ? prev.map(p => p.id === newStandardPlugin.id ? newStandardPlugin : p) : [...prev, newStandardPlugin];
    });
    // Ensure column is visible on X-axis and switch to matrix view
    setXAxisConfig(prev => ({
      ...prev,
      orderedFrameworkIds: prev.orderedFrameworkIds.includes(newStandardPlugin.id) 
        ? prev.orderedFrameworkIds 
        : [newStandardPlugin.id, ...prev.orderedFrameworkIds],
      hiddenFrameworkIds: prev.hiddenFrameworkIds.filter(id => id !== newStandardPlugin.id)
    }));
    setActiveView('matrix');
  };

  const handleSelectActiveProject = (projectId: string) => {
    setActiveProjectId(projectId);
    try {
      localStorage.setItem('harmonize_active_project_id', projectId);
    } catch (e) {}
    const p = projects.find(item => item.id === projectId);
    if (p) {
      handleAppendAuditLog({
        actor: getStoredAuditorProfile().name,
        actorRole: getStoredAuditorProfile().role,
        actionType: 'PROJECT_SELECT',
        actionTitle: `Aktives KI-Projekt umgeschaltet: ${p.name}`,
        targetId: p.id,
        targetTitle: p.name,
        details: `Systemweit deklariertes Projekt gewechselt zu Version ${p.version} (${p.category})`
      });
    }
  };

  const handleSaveProject = (project: AIProjectManifest) => {
    setProjects(prev => {
      const exists = prev.some(p => p.id === project.id);
      const next = exists ? prev.map(p => p.id === project.id ? project : p) : [project, ...prev];
      try {
        localStorage.setItem('harmonize_custom_projects_v2', JSON.stringify(next));
      } catch (e) {}
      return next;
    });

    fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(project)
    }).catch(err => console.warn('Konnte Projekt nicht auf Server persistieren:', err));

    handleAppendAuditLog({
      actor: getStoredAuditorProfile().name,
      actorRole: getStoredAuditorProfile().role,
      actionType: 'PROJECT_UPDATE',
      actionTitle: `KI-Projektmanifest aktualisiert: ${project.name}`,
      targetId: project.id,
      targetTitle: project.name,
      details: `Version: ${project.version}, Modellarchitektur: ${project.technicalSpecs?.modelArchitecture || 'N/A'}`
    });
  };

  const handleDeleteProject = (projectId: string) => {
    const p = projects.find(item => item.id === projectId);
    setProjects(prev => {
      const next = prev.filter(p => p.id !== projectId);
      try {
        localStorage.setItem('harmonize_custom_projects_v2', JSON.stringify(next));
      } catch (e) {}
      return next;
    });

    if (activeProjectId === projectId) {
      const remaining = projects.filter(p => p.id !== projectId);
      if (remaining.length > 0) {
        handleSelectActiveProject(remaining[0].id);
      } else {
        handleSelectActiveProject('');
      }
    }

    if (p) {
      handleAppendAuditLog({
        actor: getStoredAuditorProfile().name,
        actorRole: getStoredAuditorProfile().role,
        actionType: 'PROJECT_DELETE',
        actionTitle: `KI-Projekt gelöscht: ${p.name}`,
        targetId: p.id,
        targetTitle: p.name,
        details: `Projekt ${p.name} (v${p.version}) wurde aus dem Speicher entfernt.`
      });
    }

    fetch(`/api/projects/${encodeURIComponent(projectId)}`, {
      method: 'DELETE'
    }).catch(err => console.warn('Konnte Projekt nicht auf Server löschen:', err));
  };

  const unreviewedPluginCount = useMemo(() => {
    return plugins.filter(p => p.reviewStatus === 'UNREVIEWED').length;
  }, [plugins]);

  // Filter-Zustand
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    selectedFrameworks: [],
    selectedSeverities: [],
    selectedCategories: [],
    selectedPhases: [],
    selectedCoverageStatuses: [],
    selectedTaxonomy: 'ALL',
    onlyGaps: false,
    implementationFilter: 'ALL',
  });

  const handleResetFilters = () => {
    setFilters({
      searchQuery: '',
      selectedFrameworks: [],
      selectedSeverities: [],
      selectedCategories: [],
      selectedPhases: [],
      selectedCoverageStatuses: [],
      selectedTaxonomy: 'ALL',
      onlyGaps: false,
      implementationFilter: 'ALL',
    });
  };

  // Benutzer-Überschreibungen & Notizen
  const [overrides, setOverrides] = useState<UserOverridesMap>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(overrides));
    } catch (e) {
      console.error('Failed to save overrides to localStorage', e);
    }
  }, [overrides]);

  // Modals & Drawers
  const [selectedCell, setSelectedCell] = useState<{ riskId: string; frameworkId: string } | null>(null);
  const [selectedRiskId, setSelectedRiskId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);
  const [aiContext, setAiContext] = useState<{
    risk: GenAIRisk | null;
    framework: Framework | null;
    mapping: any | null;
    prompt: string;
  }>({
    risk: null,
    framework: null,
    mapping: null,
    prompt: ''
  });

  // Filterung
  const filteredRisks = useMemo(() => {
    return filterCrosswalkData(filters, overrides);
  }, [filters, overrides]);

  // Coverage Stats
  const coverageStats = useMemo(() => {
    return getCoverageStats(allFrameworks.map(f => f.id), filteredRisks, overrides);
  }, [allFrameworks, filteredRisks, overrides]);


  // Aktive Frameworks (unter Berücksichtigung des Filters)
  const activeFrameworks = useMemo(() => {
    if (filters.selectedFrameworks.length === 0) {
      return allFrameworks;
    }
    return allFrameworks.filter(f => filters.selectedFrameworks.includes(f.id));
  }, [allFrameworks, filters.selectedFrameworks]);

  // Modal Daten
  const selectedRiskForModal = useMemo(() => {
    if (selectedCell) {
      return GENAI_RISKS.find(r => r.id === selectedCell.riskId) || null;
    }
    if (selectedRiskId) {
      return GENAI_RISKS.find(r => r.id === selectedRiskId) || null;
    }
    return null;
  }, [selectedCell, selectedRiskId]);

  const selectedFrameworkForModal = useMemo(() => {
    if (selectedCell) {
      return allFrameworks.find(f => f.id === selectedCell.frameworkId) || null;
    }
    return null;
  }, [selectedCell, allFrameworks]);

  const handleSelectCell = (riskId: string, frameworkId: string) => {
    setSelectedCell({ riskId, frameworkId });
    setSelectedRiskId(null);
    setIsModalOpen(true);
  };

  const handleSelectRisk = (riskId: string) => {
    setSelectedRiskId(riskId);
    setSelectedCell(null);
    setIsModalOpen(true);
  };

  const handleSaveOverride = (
    key: string,
    overrideData: {
      implementationStatus?: ImplementationStatus;
      customCoverage?: any;
      userNotes?: string;
      assignedOwner?: string;
      targetDate?: string;
    }
  ) => {
    const previous = overrides[key];
    setOverrides(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        ...overrideData
      }
    }));

    // Revisionssicheres Audit-Event protokollieren
    const auditor = getStoredAuditorProfile();
    if (overrideData.customCoverage && overrideData.customCoverage !== previous?.customCoverage) {
      handleAppendAuditLog({
        actor: overrideData.assignedOwner || auditor.name,
        actorRole: auditor.role,
        actionType: 'COVERAGE_OVERRIDE',
        actionTitle: `Klausel-Abdeckung manuell reklassifiziert`,
        targetId: key,
        targetTitle: `Crosswalk-Zelle: ${key}`,
        previousValue: previous?.customCoverage || 'STANDARD',
        newValue: overrideData.customCoverage,
        details: overrideData.userNotes || 'Audit-Klassifizierung durch Prüfer begründet angepasst.'
      });
    } else if (overrideData.userNotes && overrideData.userNotes !== previous?.userNotes) {
      handleAppendAuditLog({
        actor: overrideData.assignedOwner || auditor.name,
        actorRole: auditor.role,
        actionType: 'NOTE_ADDED',
        actionTitle: `Prüfvermerk / Notiz zu Klausel erfasst`,
        targetId: key,
        targetTitle: `Crosswalk-Zelle: ${key}`,
        details: overrideData.userNotes
      });
    } else if (overrideData.implementationStatus && overrideData.implementationStatus !== previous?.implementationStatus) {
      handleAppendAuditLog({
        actor: overrideData.assignedOwner || auditor.name,
        actorRole: auditor.role,
        actionType: 'STATUS_CHANGE',
        actionTitle: `Umsetzungsstatus aktualisiert`,
        targetId: key,
        targetTitle: `Risiko/Klausel: ${key}`,
        previousValue: previous?.implementationStatus || 'NOT_STARTED',
        newValue: overrideData.implementationStatus,
        details: overrideData.userNotes || `Fälligkeit: ${overrideData.targetDate || 'Nicht definiert'}`
      });
    }
  };

  const handleUpdateImplementationStatus = (riskId: string, status: ImplementationStatus) => {
    const prevStatus = overrides[riskId]?.implementationStatus || 'NOT_STARTED';
    const risk = GENAI_RISKS.find(r => r.id === riskId);

    setOverrides(prev => ({
      ...prev,
      [riskId]: {
        ...prev[riskId],
        implementationStatus: status
      }
    }));

    const auditor = getStoredAuditorProfile();
    handleAppendAuditLog({
      actor: auditor.name,
      actorRole: auditor.role,
      actionType: 'STATUS_CHANGE',
      actionTitle: `Umsetzungsstatus für ${risk?.code || riskId} geändert`,
      targetId: riskId,
      targetTitle: risk ? `${risk.code}: ${risk.title}` : riskId,
      previousValue: prevStatus,
      newValue: status,
      details: `Statusänderung auf "${status}" im Audit-Dossier hinterlegt.`
    });
  };

  const handleResetOverrides = () => {
    if (window.confirm('Möchten Sie wirklich alle benutzerdefinierten Audit-Einstufungen, Notizen und Statuswerte auf die Standardwerte zurücksetzen?')) {
      setOverrides({});
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      const auditor = getStoredAuditorProfile();
      handleAppendAuditLog({
        actor: auditor.name,
        actorRole: auditor.role,
        actionType: 'STATUS_CHANGE',
        actionTitle: 'Audit-Einstufungen auf Standardwerte zurückgesetzt',
        targetId: 'ALL_OVERRIDES',
        targetTitle: 'Vollständiger Audit-Status',
        details: 'Alle manuellen Overrides und Statuswerte wurden auf Baseline-Standards zurückgesetzt.'
      });
    }
  };

  const handleOpenAiAnalysis = (risk: GenAIRisk, fw: Framework, mapping: any) => {
    setAiContext({
      risk,
      framework: fw,
      mapping,
      prompt: ''
    });
    setIsAiDrawerOpen(true);
  };

  const handleOpenAiCustomThreatModel = (customPrompt: string) => {
    setAiContext({
      risk: null,
      framework: null,
      mapping: null,
      prompt: customPrompt
    });
    setIsAiDrawerOpen(true);
  };

  const handleApplyScenarioFilter = (scenario: ArchitectureScenario) => {
    setFilters(prev => ({
      ...prev,
      searchQuery: '',
      selectedSeverities: [],
      selectedCategories: [],
      selectedPhases: [],
      selectedCoverageStatuses: [],
      onlyGaps: false,
      implementationFilter: 'ALL',
      selectedFrameworks: scenario.suggestedFrameworks
    }));
    setActiveView('matrix');
  };

  const handleImportOverrides = (newOverrides: UserOverridesMap) => {
    setOverrides(prev => ({
      ...prev,
      ...newOverrides
    }));
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-row font-sans">
      
      {/* 1. DIE NEUE KLARE SIDEBAR (Lagert Navigation, Spaltenwahl, Filter & Status aus) */}
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        frameworks={allFrameworks}
        xAxisConfig={xAxisConfig}
        setXAxisConfig={setXAxisConfig}
        filters={filters}
        setFilters={setFilters}
        unreviewedPluginCount={unreviewedPluginCount}
        gapCount={coverageStats.totalGap}
        overallCoverageScore={coverageStats.overallScorePercent}
        projects={projects}
        activeProjectId={activeProjectId}
        onSelectActiveProject={handleSelectActiveProject}
        onOpenImportModal={() => setIsStandardImportModalOpen(true)}
        onOpenExportModal={() => setIsExportOpen(true)}
        onOpenStateImportModal={() => setIsImportOpen(true)}
        onResetFilters={handleResetFilters}
      />

      {/* 2. HAUPT-INHALTSBEREICH (Aufgeräumt, fokussiert und verständlich) */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto max-h-screen">
        
        {/* Schlanker Kopfbereich */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 shadow-2xs px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight">
                  {activeView === 'projects' && 'Projekt-Management & Schablonen (JSON-Zentrale)'}
                  {activeView === 'code-audit' && 'Codebase AI-Audit: Lokales Repository mit LM Studio / Qwen prüfen'}
                  {activeView === 'project-audit' && 'KI-Projekt-Auditor: Reales System gegen X-Achse prüfen'}
                  {activeView === 'dsgai-dashboard' && 'DSGAI 2026: Datenschutz-Governance & DSGVO-KI-Audit'}
                  {activeView === 'matrix' && 'Kontroll-Matrix: Bedrohungsvektoren zu Standards'}
                  {activeView === 'split' && 'Split-Explorer: Risiko vs. Klauseln'}
                  {activeView === 'gap-analysis' && 'Lückenanalyse & Sanierungsplan'}
                  {activeView === 'audit-history' && 'Revisionssichere Audit-Historie (Audit Trail)'}
                  {activeView === 'plugins' && 'Standard- & Bedrohungs-Plugins'}
                  {activeView === 'handbuch' && 'Handbuch & Plugin-Dokumentation'}
                  {activeView === 'frameworks' && 'Standards-Katalog'}
                  {activeView === 'scenarios' && 'Architektur-Sandbox'}
                </h1>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[11px] border border-emerald-200">
                  <Lock className="w-3 h-3 text-emerald-600" />
                  100% Offline
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate hidden sm:block">
                {activeView === 'projects' && 'Eigene KI-Systeme als JSON hochladen, Schablonen wählen & systemweit als aktives Audit-Ziel deklarieren'}
                {activeView === 'code-audit' && 'Deep Inspection lokaler Quellcode-Repositories mit Qwen 2.5-Coder / LM Studio gegen EU AI Act, OWASP & ISO 42001'}
                {activeView === 'project-audit' && 'Reale KI-Systeme & AIBOM-Manifeste direkt gegen EU AI Act, ISO 42001 & NIST evaluieren'}
                {activeView === 'dsgai-dashboard' && 'EDPB-Leitlinien 2026, Vektor-ACLs, PII-Maskierung & Machine Unlearning (Art. 17 DSGVO)'}
                {activeView === 'matrix' && 'Zeilen = Risiken • Spalten (X-Achse) = Vom Nutzer gewählte Compliance-Standards'}
                {activeView === 'plugins' && 'Modulare Standards & Bedrohungskataloge mit revisionssicherem Audit-Review-Workflow'}
                {activeView === 'handbuch' && 'Detaillierte Dokumentation aller 25 Standards, Plugin-Architektur, JSON-Felder & Entwickler-Guide'}
                {activeView === 'gap-analysis' && 'Identifizierte Normlücken und automatische Generierung konkreter Maßnahmen-Todos'}
                {activeView === 'audit-history' && 'Lückenlose, kryptografisch verkettete Historie aller Statuswechsel, Overrides, Maßnahmen & Prüfvermerke'}
              </p>

            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Global deklariertes aktives Projekt in der Kopfzeile */}
            {activeProject ? (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 border border-indigo-200 rounded-xl shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span className="text-[10px] font-black uppercase text-indigo-700 tracking-wider hidden md:inline">
                  Aktives KI-Projekt:
                </span>
                <span className="text-xs font-extrabold text-slate-900 max-w-[180px] truncate" title={activeProject.name}>
                  {activeProject.name}
                </span>
                <span className="text-[10px] font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-indigo-200 text-indigo-800 hidden sm:inline">
                  v{activeProject.version}
                </span>
                <button
                  onClick={() => setActiveView('projects')}
                  className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 underline ml-1 cursor-pointer"
                  title="Projekt wechseln oder JSON verwalten"
                >
                  Wechseln
                </button>
              </div>
            ) : (
              <button
                onClick={() => setActiveView('projects')}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold transition-all cursor-pointer"
                title="Eigenes Projekt-JSON hochladen oder anlegen"
              >
                <FolderKanban className="w-3.5 h-3.5 text-indigo-600" />
                <span className="hidden sm:inline">Kein Projekt aktiv</span>
                <span className="text-indigo-600 font-extrabold underline ml-0.5">+ Projekt laden</span>
              </button>
            )}

            {/* Standard Importieren Schnell-Button */}
            <button
              onClick={() => setIsStandardImportModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-all cursor-pointer shadow-xs"
              title="Einen Standard als JSON-Plugin importieren"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Standard importieren (JSON)</span>
            </button>

            {/* Audit-Berater Copilot */}
            <button
              onClick={() => {
                setAiContext({
                  risk: GENAI_RISKS[0],
                  framework: FRAMEWORKS[0],
                  mapping: CROSSWALK_DATA[0].mappings[FRAMEWORKS[0].id],
                  prompt: ''
                });
                setIsAiDrawerOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-cyan-300" />
              <span className="hidden sm:inline">Audit-Berater</span>
            </button>
          </div>
        </header>

        {/* Hauptansichten */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-full">
          
          {/* Ansicht: Zentrales KI-Projektmanagement & AIBOM-Manifeste */}
          {activeView === 'projects' && (
            <ProjectsManagerView
              projects={projects}
              activeProjectId={activeProjectId}
              onSelectActiveProject={handleSelectActiveProject}
              onSaveProject={handleSaveProject}
              onDeleteProject={handleDeleteProject}
              onNavigateToAudit={(projId) => {
                if (projId) handleSelectActiveProject(projId);
                setActiveView('project-audit');
              }}
              onNavigateToDsgai={(projId) => {
                if (projId) handleSelectActiveProject(projId);
                setActiveView('dsgai-dashboard');
              }}
              onAddLogEvent={handleAppendAuditLog}
            />
          )}

          {/* Ansicht: Codebase AI-Audit & LM Studio Deep Scanner */}
          {activeView === 'code-audit' && (
            <CodebaseAuditView
              frameworks={allFrameworks}
              activeProject={activeProject}
              onSaveProject={(newProj) => {
                handleSaveProject(newProj);
                handleSelectActiveProject(newProj.id);
              }}
              onNavigateToAudit={(projId) => {
                if (projId) handleSelectActiveProject(projId);
                setActiveView('project-audit');
              }}
              onNavigateToProjects={() => setActiveView('projects')}
              onAddLogEvent={handleAppendAuditLog}
            />
          )}

          {/* Ansicht 0: Reale Projekt-Prüfung gegen X-Achse (Lippenleser, Deepfake-Scanner & AIBOM) */}
          {activeView === 'project-audit' && (
            <ProjectAuditRunner
              frameworks={allFrameworks}
              activeFrameworkIds={xAxisConfig.orderedFrameworkIds.filter(id => !xAxisConfig.hiddenFrameworkIds.includes(id))}
              projects={projects}
              selectedProjectId={activeProjectId}
              onSelectProjectId={handleSelectActiveProject}
              onSaveProject={handleSaveProject}
              onDeleteProject={handleDeleteProject}
              onNavigateToProjects={() => setActiveView('projects')}
              onNavigateToMatrix={() => setActiveView('matrix')}
              onUpdateActiveFrameworks={(ids) => {
                setXAxisConfig(prev => ({
                  ...prev,
                  hiddenFrameworkIds: allFrameworks.map(f => f.id).filter(id => !ids.includes(id))
                }));
              }}
              onAddLogEvent={handleAppendAuditLog}
            />
          )}

          {/* Ansicht: DSGAI 2026 Dashboard (Datenschutz & DSGVO AI Governance) */}
          {activeView === 'dsgai-dashboard' && (
            <DsgaiDashboard
              frameworks={allFrameworks}
              projects={projects}
              selectedProjectId={activeProjectId}
              onSelectProjectId={handleSelectActiveProject}
              onSaveProject={handleSaveProject}
              onNavigateToProjects={() => setActiveView('projects')}
              onNavigateToMatrix={() => setActiveView('matrix')}
              onNavigateToAudit={() => setActiveView('project-audit')}
            />
          )}

          {/* Ansicht 1: Interaktive Kontrollmatrix mit voller X-Achsen-Kontrolle & Erklärung */}
          {activeView === 'matrix' && (

            <CrosswalkMatrix
              frameworks={allFrameworks}
              risks={filteredRisks}
              overrides={overrides}
              xAxisConfig={xAxisConfig}
              setXAxisConfig={setXAxisConfig}
              onSelectCell={handleSelectCell}
              onSelectRisk={handleSelectRisk}
              onOpenImportModal={() => setIsStandardImportModalOpen(true)}
              coverageStats={coverageStats}
            />
          )}

          {/* Ansicht: Handbuch & Plugin-Dokumentation */}
          {activeView === 'handbuch' && (
            <HandbuchView
              frameworks={allFrameworks}
              plugins={plugins}
              onNavigateToPlugins={() => setActiveView('plugins')}
              onNavigateToAudit={() => setActiveView('project-audit')}
            />
          )}

          {/* Ansicht: Modulare Plugins (Standards & Bedrohungen) */}
          {activeView === 'plugins' && (
            <PluginManager
              plugins={plugins}
              onReviewPlugin={handleReviewPlugin}
              onResetPluginReview={handleResetPluginReview}
              onTogglePlugin={handleTogglePlugin}
              onDeletePlugin={handleDeletePlugin}
              onSaveNewPlugin={handleSaveNewPlugin}
              onOpenImportStandardModal={() => setIsStandardImportModalOpen(true)}
            />
          )}

          {/* Ansicht 2: Split-Explorer */}
          {activeView === 'split' && (
            <SplitView
              frameworks={activeFrameworks}
              risks={filteredRisks}
              overrides={overrides}
              onSelectCell={handleSelectCell}
              onOpenAiAnalysis={handleOpenAiAnalysis}
            />
          )}

          {/* Ansicht 3: Standards im Detail */}
          {activeView === 'frameworks' && (
            <FrameworkExplorer
              frameworks={allFrameworks}
              risks={filteredRisks}
              overrides={overrides}
              onSelectCell={handleSelectCell}
              onOpenAiAnalysis={handleOpenAiAnalysis}
            />
          )}

          {/* Ansicht 4: Lückenanalyse & Maßnahmen-Plan */}
          {activeView === 'gap-analysis' && (
            <GapAnalysisDashboard
              frameworks={activeFrameworks}
              risks={filteredRisks}
              overrides={overrides}
              onSelectCell={handleSelectCell}
              onUpdateImplementationStatus={handleUpdateImplementationStatus}
              onOpenAiAnalysis={handleOpenAiAnalysis}
              onOpenExport={() => setIsExportOpen(true)}
              onAddLogEvent={handleAppendAuditLog}
            />
          )}

          {/* Ansicht: Revisionssichere Audit-Historie (Audit Trail Zeitstrahl) */}
          {activeView === 'audit-history' && (
            <AuditHistoryTimeline
              logs={auditLogs}
              onAddLogEvent={handleAppendAuditLog}
              onResetLogs={() => setAuditLogs(getStoredAuditTrail())}
            />
          )}

          {/* Ansicht 5: Architektur-Sandbox */}
          {activeView === 'scenarios' && (
            <ArchitectureSandbox
              frameworks={activeFrameworks}
              risks={GENAI_RISKS}
              onApplyScenarioFilter={handleApplyScenarioFilter}
              onOpenAiCustomThreatModel={handleOpenAiCustomThreatModel}
            />
          )}

        </main>

        {/* Schlanke Fußzeile */}
        <footer className="border-t border-slate-200 bg-white py-4 px-6 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            HarmonAIze • 100% Client-seitige & lokale Datenhaltung • ISO 42001, NIST AI RMF, EU AI Act, SOC 2, OWASP LLM, MITRE ATLAS
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setIsExportOpen(true)} className="hover:text-slate-800 font-medium cursor-pointer">
              Bericht exportieren
            </button>
            <span>•</span>
            <button onClick={() => setIsStandardImportModalOpen(true)} className="hover:text-slate-800 font-medium cursor-pointer">
              Plugin importieren (.JSON)
            </button>
          </div>
        </footer>

      </div>

      {/* MODALE DIALOGE */}

      {/* Standard-Plugin Import Modal (JSON) */}
      <ImportStandardPluginModal
        isOpen={isStandardImportModalOpen}
        onClose={() => setIsStandardImportModalOpen(false)}
        onImportSuccess={handleImportStandardSuccess}
      />

      {/* Kontroll-Detail-Inspektor Modal */}
      <ControlDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        risk={selectedRiskForModal}
        framework={selectedFrameworkForModal}
        allFrameworks={allFrameworks}
        overrides={overrides}
        onSaveOverride={handleSaveOverride}
        onOpenAiAnalysis={(r, f, m) => {
          setIsModalOpen(false);
          handleOpenAiAnalysis(r, f, m);
        }}
      />

      {/* Sanierungsleitfaden Drawer (100% Offline) */}
      <AiAssistantDrawer
        isOpen={isAiDrawerOpen}
        onClose={() => setIsAiDrawerOpen(false)}
        contextRisk={aiContext.risk}
        contextFramework={aiContext.framework}
        contextMapping={aiContext.mapping}
        customThreatModelPrompt={aiContext.prompt}
      />

      {/* Export Modal */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        frameworks={activeFrameworks}
        risks={filteredRisks}
        overrides={overrides}
        onAddLogEvent={handleAppendAuditLog}
      />

      {/* JSON State Import Modal */}
      <JsonImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImportOverrides={handleImportOverrides}
      />

    </div>
  );
}

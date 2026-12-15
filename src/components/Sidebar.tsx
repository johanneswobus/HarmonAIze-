import React, { useState, useMemo } from 'react';
import { 
  Grid3X3, 
  Columns2, 
  AlertOctagon, 
  Puzzle, 
  Cpu, 
  SlidersHorizontal, 
  ChevronLeft, 
  ChevronRight, 
  ChevronDown,
  Plus, 
  Check, 
  ArrowUp, 
  ArrowDown, 
  Search, 
  Filter, 
  RotateCcw, 
  ShieldCheck, 
  ShieldAlert, 
  Download, 
  Upload, 
  HelpCircle,
  Eye,
  EyeOff,
  Sparkles,
  Zap,
  Landmark,
  Cloud,
  Layers,
  Info,
  History,
  BookOpen,
  FolderKanban,
  FolderSearch
} from 'lucide-react';

import { ViewMode } from './Navbar';
import { Framework, FilterState, RiskSeverity, XAxisConfig, FrameworkCategory, AIProjectManifest } from '../types';
import { FRAMEWORK_CATEGORIES_INFO } from '../data/frameworks';

interface SidebarProps {
  activeView: ViewMode;
  setActiveView: (view: ViewMode) => void;
  frameworks: Framework[];
  xAxisConfig: XAxisConfig;
  setXAxisConfig: React.Dispatch<React.SetStateAction<XAxisConfig>>;
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  unreviewedPluginCount: number;
  gapCount: number;
  overallCoverageScore: number;
  projects?: AIProjectManifest[];
  activeProjectId?: string;
  onSelectActiveProject?: (id: string) => void;
  onOpenImportModal: () => void;
  onOpenExportModal: () => void;
  onOpenStateImportModal: () => void;
  onResetFilters: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  setActiveView,
  frameworks,
  xAxisConfig,
  setXAxisConfig,
  filters,
  setFilters,
  unreviewedPluginCount,
  gapCount,
  overallCoverageScore,
  projects = [],
  activeProjectId,
  onSelectActiveProject,
  onOpenImportModal,
  onOpenExportModal,
  onOpenStateImportModal,
  onResetFilters,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const activeProject = projects.find(p => p.id === activeProjectId) || null;

  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    'REGULATORY_LEGAL': true,
    'MANAGEMENT_GOVERNANCE': true,
    'TECHNICAL_SECURITY': true,
    'CLOUD_INFRASTRUCTURE': false,
    'GENERAL_INFOSEC': false
  });

  // Toggle visible framework on X-axis
  const toggleFrameworkOnXAxis = (frameworkId: string) => {
    setXAxisConfig(prev => {
      const isHidden = prev.hiddenFrameworkIds.includes(frameworkId);
      const newHidden = isHidden
        ? prev.hiddenFrameworkIds.filter(id => id !== frameworkId)
        : [...prev.hiddenFrameworkIds, frameworkId];

      if (newHidden.length >= prev.orderedFrameworkIds.length) {
        return prev;
      }

      return {
        ...prev,
        hiddenFrameworkIds: newHidden
      };
    });
  };

  // Toggle all frameworks in a category
  const toggleCategoryOnXAxis = (categoryKey: string, selectAll: boolean) => {
    const categoryFwIds = frameworks
      .filter(f => (f.categoryKey || 'TECHNICAL_SECURITY') === categoryKey)
      .map(f => f.id);

    setXAxisConfig(prev => {
      let nextHidden = [...prev.hiddenFrameworkIds];
      if (selectAll) {
        // Unhide all in category
        nextHidden = nextHidden.filter(id => !categoryFwIds.includes(id));
      } else {
        // Hide all in category (ensure at least 1 remains visible overall)
        const candidates = Array.from(new Set([...nextHidden, ...categoryFwIds]));
        if (candidates.length < prev.orderedFrameworkIds.length) {
          nextHidden = candidates;
        }
      }
      return {
        ...prev,
        hiddenFrameworkIds: nextHidden
      };
    });
  };

  // Move column left/up in order
  const moveColumn = (frameworkId: string, direction: 'up' | 'down') => {
    setXAxisConfig(prev => {
      const list = [...prev.orderedFrameworkIds];
      const index = list.indexOf(frameworkId);
      if (index === -1) return prev;

      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= list.length) return prev;

      const temp = list[index];
      list[index] = list[targetIndex];
      list[targetIndex] = temp;

      return {
        ...prev,
        orderedFrameworkIds: list
      };
    });
  };

  // Presets for X-Axis
  const applyPreset = (preset: 'ALL' | 'AI_CORE' | 'EU_CORE' | 'TECH' | 'ENTERPRISE') => {
    if (preset === 'ALL') {
      setXAxisConfig(prev => ({ ...prev, hiddenFrameworkIds: [] }));
    } else if (preset === 'AI_CORE') {
      const targetVisible = frameworks.filter(f => f.isCoreAiStandard !== false).map(f => f.id);
      const hidden = frameworks.map(f => f.id).filter(id => !targetVisible.includes(id));
      setXAxisConfig(prev => ({ ...prev, hiddenFrameworkIds: hidden }));
    } else if (preset === 'EU_CORE') {
      const targetVisible = ['eu-ai-act', 'bsi-aic4', 'iso-42001', 'nist-ai-rmf'];
      const hidden = frameworks.map(f => f.id).filter(id => !targetVisible.includes(id));
      setXAxisConfig(prev => ({ ...prev, hiddenFrameworkIds: hidden }));
    } else if (preset === 'TECH') {
      const targetVisible = ['owasp-llm', 'owasp-agentic', 'mitre-atlas'];
      const hidden = frameworks.map(f => f.id).filter(id => !targetVisible.includes(id));
      setXAxisConfig(prev => ({ ...prev, hiddenFrameworkIds: hidden }));
    } else if (preset === 'ENTERPRISE') {
      const targetVisible = ['iso-42001', 'nist-ai-rmf', 'csa-ccm-ai', 'soc2'];
      const hidden = frameworks.map(f => f.id).filter(id => !targetVisible.includes(id));
      setXAxisConfig(prev => ({ ...prev, hiddenFrameworkIds: hidden }));
    }
  };

  // Group frameworks by category
  const categorizedFrameworks = useMemo(() => {
    const categories: Record<string, Framework[]> = {
      'REGULATORY_LEGAL': [],
      'MANAGEMENT_GOVERNANCE': [],
      'TECHNICAL_SECURITY': [],
      'CLOUD_INFRASTRUCTURE': [],
      'GENERAL_INFOSEC': []
    };

    frameworks.forEach(f => {
      const cat = f.categoryKey || 'TECHNICAL_SECURITY';
      if (!categories[cat]) categories[cat] = [];
      categories[cat].push(f);
    });

    return categories;
  }, [frameworks]);

  const visibleColumnsCount = xAxisConfig.orderedFrameworkIds.filter(
    id => !xAxisConfig.hiddenFrameworkIds.includes(id)
  ).length;

  return (
    <aside 
      className={`relative bg-slate-900 text-slate-200 border-r border-slate-800 transition-all duration-300 flex flex-col shrink-0 z-30 ${
        isCollapsed ? 'w-16' : 'w-72 sm:w-80'
      }`}
    >
      {/* Sidebar Header & Toggle */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        {!isCollapsed && (
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-base tracking-tight truncate">
                HarmonAIze
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                100% Offline
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">
              Threat & Standard Harmonizer
            </p>
          </div>
        )}

        <button
          onClick={() => setIsCollapsed(prev => !prev)}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer ml-auto"
          title={isCollapsed ? "Sidebar ausklappen" : "Sidebar einklappen"}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-5 text-xs">

        {/* Global Aktives Projekt Card in Sidebar */}
        {!isCollapsed && (
          activeProject ? (
            <div className="p-3 bg-slate-800/90 border border-slate-700/80 rounded-2xl space-y-1.5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-black tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Aktives KI-Projekt
                </span>
                <button 
                  onClick={() => setActiveView('projects')} 
                  className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 underline cursor-pointer"
                >
                  Wechseln
                </button>
              </div>
              <div className="font-bold text-xs text-white truncate" title={activeProject.name}>
                {activeProject.name}
              </div>
              <div className="text-[10px] text-slate-400 font-mono flex items-center justify-between">
                <span>v{activeProject.version}</span>
                <span className="text-[10px] text-indigo-300 truncate max-w-[120px]">{activeProject.category}</span>
              </div>
            </div>
          ) : (
            <div className="p-2.5 bg-slate-800/40 border border-slate-700/60 border-dashed rounded-2xl space-y-1 text-center">
              <span className="text-[10px] text-slate-400 block font-medium">Kein KI-Projekt gewählt</span>
              <button 
                onClick={() => setActiveView('projects')} 
                className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 underline cursor-pointer inline-flex items-center gap-1"
              >
                + Projekt laden / anlegen
              </button>
            </div>
          )
        )}

        {/* 1. Haupt-Navigation */}
        <div className="space-y-1">
          {!isCollapsed && (
            <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Navigation
            </div>
          )}

          {[
            { id: 'projects', label: 'Projekte & Schablonen', icon: FolderKanban, badge: 'AIBOM & JSON', badgeColor: 'bg-indigo-500/30 text-indigo-200 border-indigo-400/40' },
            { id: 'code-audit', label: 'Codebase-Audit (LM Studio)', icon: FolderSearch, badge: 'Qwen-Coder', badgeColor: 'bg-emerald-500/30 text-emerald-200 border-emerald-400/40' },
            { id: 'project-audit', label: 'Projekt-Prüfung (Praxis)', icon: Zap, badge: 'EU AI Act / AIBOM', badgeColor: 'bg-blue-500/30 text-blue-200 border-blue-400/40' },
            { id: 'dsgai-dashboard', label: 'DSGAI 2026 Dashboard', icon: ShieldCheck, badge: 'DSGVO & AI', badgeColor: 'bg-indigo-500/30 text-indigo-200 border-indigo-400/40' },
            { id: 'matrix', label: 'Kontroll-Matrix', icon: Grid3X3, badge: `${visibleColumnsCount} Spalten` },
            { id: 'gap-analysis', label: 'Lücken & Maßnahmen', icon: AlertOctagon, badge: `${gapCount} Gaps`, badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30' },
            { id: 'audit-history', label: 'Audit-Historie (Trail)', icon: History, badge: 'Revisionssicher', badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
            { id: 'plugins', label: 'Standards & Plugins', icon: Puzzle, badge: unreviewedPluginCount > 0 ? `${unreviewedPluginCount} Ungeprüft` : undefined, badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
            { id: 'handbuch', label: 'Handbuch & Plugin-Doku', icon: BookOpen, badge: 'Doku', badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
            { id: 'split', label: 'Explorer (Detail)', icon: Columns2 },
            { id: 'scenarios', label: 'Architektur-Sandbox', icon: Cpu },
          ].map(item => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id as ViewMode)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm font-bold'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                {!isCollapsed && (
                  <div className="flex items-center justify-between flex-1 min-w-0">
                    <span className="truncate">{item.label}</span>
                    {item.badge && (
                      <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold border ${
                        item.badgeColor || (isActive ? 'bg-blue-700 text-white border-blue-500' : 'bg-slate-800 text-slate-300 border-slate-700')
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* 2. Standards & Kategorien (Kategorisiert & Nutzerfreundlich) */}
        {!isCollapsed && (
          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-bold text-white text-[11px] uppercase tracking-wider">
                <SlidersHorizontal className="w-3.5 h-3.5 text-blue-400" />
                <span>Standards & Kategorien</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">
                {visibleColumnsCount}/{frameworks.length} aktiv
              </span>
            </div>

            {/* Quick Presets */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => applyPreset('AI_CORE')}
                className="px-2 py-1 bg-blue-900/60 hover:bg-blue-800 border border-blue-700/60 rounded text-[10px] font-semibold text-blue-200 transition-colors cursor-pointer text-center"
                title="Aktiviert alle originären KI-Standards (EU AI Act, ISO 42001, NIST, OWASP, MITRE)"
              >
                Alle KI-Standards
              </button>
              <button
                onClick={() => applyPreset('EU_CORE')}
                className="px-2 py-1 bg-slate-700 hover:bg-slate-600 rounded text-[10px] font-semibold text-slate-200 transition-colors cursor-pointer text-center"
              >
                EU AI Act & ISO
              </button>
              <button
                onClick={() => applyPreset('TECH')}
                className="px-2 py-1 bg-slate-700 hover:bg-slate-600 rounded text-[10px] font-semibold text-slate-200 transition-colors cursor-pointer text-center"
              >
                AppSec & Red Team
              </button>
              <button
                onClick={() => applyPreset('ALL')}
                className="px-2 py-1 bg-slate-700 hover:bg-slate-600 rounded text-[10px] font-semibold text-slate-200 transition-colors cursor-pointer text-center"
              >
                Alle (inkl. SOC 2)
              </button>
            </div>

            {/* Kategorisierte Standards-Liste mit Accordion & Master-Toggle */}
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {Object.entries(categorizedFrameworks).map(([catKey, fws]) => {
                if (fws.length === 0) return null;
                const catInfo = FRAMEWORK_CATEGORIES_INFO[catKey] || {
                  label: catKey,
                  description: '',
                  icon: 'Layers',
                  badgeColor: 'slate'
                };

                const isExpanded = expandedCategories[catKey] !== false;
                const activeCount = fws.filter(f => !xAxisConfig.hiddenFrameworkIds.includes(f.id)).length;
                const allActive = activeCount === fws.length;

                return (
                  <div key={catKey} className="rounded-lg bg-slate-900/80 border border-slate-700/60 overflow-hidden">
                    {/* Category Header */}
                    <div className="px-2.5 py-1.5 bg-slate-800/90 flex items-center justify-between border-b border-slate-700/50">
                      <button
                        onClick={() => setExpandedCategories(prev => ({ ...prev, [catKey]: !isExpanded }))}
                        className="flex items-center gap-1.5 text-left flex-1 min-w-0 cursor-pointer"
                      >
                        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isExpanded ? '' : '-rotate-90'}`} />
                        <span className="font-bold text-[11px] text-slate-200 truncate" title={catInfo.label}>
                          {catInfo.label}
                        </span>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[9px] font-mono text-slate-400">
                          {activeCount}/{fws.length}
                        </span>
                        <button
                          onClick={() => toggleCategoryOnXAxis(catKey, !allActive)}
                          className={`px-1.5 py-0.5 rounded text-[9px] font-bold cursor-pointer transition-colors ${
                            allActive 
                              ? 'bg-blue-600 text-white hover:bg-blue-500' 
                              : activeCount > 0 
                                ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' 
                                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                          }`}
                          title={allActive ? "Kategorie deaktivieren" : "Ganze Kategorie aktivieren"}
                        >
                          {allActive ? 'Alle an' : activeCount > 0 ? 'Teilweise' : 'Alle aus'}
                        </button>
                      </div>
                    </div>

                    {/* Standards in Category */}
                    {isExpanded && (
                      <div className="p-1 space-y-1">
                        {fws.map(fw => {
                          const isVisible = !xAxisConfig.hiddenFrameworkIds.includes(fw.id);
                          const isAiNative = fw.aiSpecificity === 'AI_NATIVE';
                          const isGeneral = fw.aiSpecificity === 'GENERAL_INFOSEC';

                          return (
                            <div
                              key={fw.id}
                              className={`flex items-center justify-between p-1.5 rounded transition-all ${
                                isVisible 
                                  ? 'bg-slate-800/80 border border-slate-700/80 text-white' 
                                  : 'bg-slate-900/40 border border-transparent text-slate-500 opacity-60'
                              }`}
                            >
                              <button
                                onClick={() => toggleFrameworkOnXAxis(fw.id)}
                                className="flex items-center gap-2 flex-1 min-w-0 text-left cursor-pointer"
                              >
                                <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${
                                  isVisible ? 'bg-blue-600 border-blue-500 text-white' : 'border-slate-600 bg-slate-800'
                                }`}>
                                  {isVisible && <Check className="w-2.5 h-2.5" />}
                                </div>
                                <div className="truncate flex-1 min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="truncate text-xs font-semibold">{fw.shortName}</span>
                                    {isAiNative && (
                                      <span className="px-1 py-0.2 rounded text-[8px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                        KI-Nativ
                                      </span>
                                    )}
                                    {isGeneral && (
                                      <span className="px-1 py-0.2 rounded text-[8px] font-medium bg-slate-700 text-slate-400" title="Reine IT-Baseline, keine originären KI-Kontrollen">
                                        Allg. IT
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Neuen Standard-Plugin importieren Button */}
            <button
              onClick={onOpenImportModal}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Standard importieren (JSON)</span>
            </button>
          </div>
        )}

        {/* 3. Schnelle Filter (Bedrohungen) */}
        {!isCollapsed && (
          <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/60 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-bold text-white text-[11px] uppercase tracking-wider">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <span>Filter (Bedrohungsvektoren)</span>
              </div>
              <button
                onClick={onResetFilters}
                className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-2.5 h-2.5" />
                <span>Reset</span>
              </button>
            </div>

            {/* Suche */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={filters.searchQuery}
                onChange={(e) => setFilters(prev => ({ ...prev, searchQuery: e.target.value }))}
                placeholder="Risiko / Prompt / Agent..."
                className="w-full pl-8 pr-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-blue-500"
              />
            </div>
          </div>
        )}

        {/* 4. Aktionen (Export / Import / Reset) */}
        {!isCollapsed && (
          <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-700/40 space-y-2">
            <button
              onClick={onOpenExportModal}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer border border-slate-700"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" />
              <span>Dossier / Matrix exportieren</span>
            </button>
            <button
              onClick={onOpenStateImportModal}
              className="w-full flex items-center justify-center gap-2 px-3 py-1.5 bg-slate-800/50 hover:bg-slate-700/80 text-slate-300 rounded-lg text-[11px] font-medium transition-colors cursor-pointer border border-slate-700/50"
            >
              <Upload className="w-3 h-3 text-emerald-400" />
              <span>Audit-Status wiederherstellen</span>
            </button>
          </div>
        )}

      </div>
    </aside>
  );
};

import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Grid3X3, 
  Columns2, 
  BookOpenCheck, 
  TrendingUp, 
  Cpu, 
  Download, 
  Upload, 
  RotateCcw,
  SlidersHorizontal,
  Lock,
  Compass,
  Puzzle,
  FolderKanban,
  ChevronDown,
  Check
} from 'lucide-react';
import { AIProjectManifest } from '../types';

export type ViewMode = 'projects' | 'code-audit' | 'matrix' | 'split' | 'frameworks' | 'gap-analysis' | 'scenarios' | 'plugins' | 'project-audit' | 'audit-history' | 'handbuch' | 'dsgai-dashboard';


interface NavbarProps {
  activeView: ViewMode;
  setActiveView: (view: ViewMode) => void;
  overallCoverageScore: number;
  gapCount: number;
  unreviewedPluginCount?: number;
  projects?: AIProjectManifest[];
  activeProjectId?: string;
  onSelectActiveProject?: (id: string) => void;
  onOpenAiCopilot: () => void;
  onOpenExport: () => void;
  onOpenImport: () => void;
  onResetOverrides: () => void;
  hasOverrides: boolean;
  onToggleFilters: () => void;
  filtersOpen: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  setActiveView,
  overallCoverageScore,
  gapCount,
  unreviewedPluginCount = 0,
  projects = [],
  activeProjectId,
  onSelectActiveProject,
  onOpenAiCopilot,
  onOpenExport,
  onOpenImport,
  onResetOverrides,
  hasOverrides,
  onToggleFilters,
  filtersOpen
}) => {
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
  const activeProject = projects.find(p => p.id === activeProjectId) || projects[0] || null;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      {/* Oberste Statusleiste: 100% Offline & Datenschutzkonform */}
      <div className="bg-slate-100 border-b border-slate-200 px-4 py-1 text-[11px] text-slate-600 flex items-center justify-between">
        <div className="flex items-center gap-2 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            <Lock className="w-3 h-3 text-emerald-600" />
            100% Offline & Datenschutzkonform
          </span>
          <span className="hidden sm:inline text-slate-500">
            Keine Cloud-Übertragung externer KI-Dienste. Alle Prüfungen und Auditdaten verbleiben lokal.
          </span>
          <span className="ml-auto text-slate-500 font-medium hidden md:inline">
            Modulare Architektur (data/plugins)
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Eigenständiger App-Name HarmonAIze */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-slate-900 text-white shadow-xs shrink-0">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-base sm:text-lg tracking-tight text-slate-900 truncate">
                  HarmonAIze
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-300">
                  AI Governance
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden xl:block truncate">
                Modulare Harmonisierung von Bedrohungsvektoren & Standards (ISO 42001, EU AI Act, DSGAI)
              </p>
            </div>
          </div>

          {/* Global Aktives Projekt Selector Dropdown */}
          {activeProject && (
            <div className="relative shrink-0">
              <button
                id="btn-navbar-active-project"
                onClick={() => setIsProjectDropdownOpen(!isProjectDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-950 transition-all cursor-pointer shadow-2xs max-w-[200px] sm:max-w-[260px] md:max-w-xs"
                title="Aktives Systemweites KI-Projekt umschalten"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <div className="flex flex-col text-left min-w-0">
                  <span className="text-[9px] font-black uppercase tracking-wider text-indigo-600 leading-none">
                    Aktives System
                  </span>
                  <span className="text-xs font-bold truncate">
                    {activeProject.name}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-indigo-600 shrink-0 ml-auto" />
              </button>

              {/* Project Quick-Switch Dropdown */}
              {isProjectDropdownOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setIsProjectDropdownOpen(false)} 
                  />
                  <div className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-72 sm:w-84 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 p-2 space-y-1">
                    <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        Systemweites Projekt ({projects.length})
                      </span>
                      <button
                        onClick={() => {
                          setIsProjectDropdownOpen(false);
                          setActiveView('projects');
                        }}
                        className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        Verwalten & Schablonen
                      </button>
                    </div>

                    <div className="max-h-60 overflow-y-auto space-y-1 py-1">
                      {projects.map(p => {
                        const isSelected = p.id === activeProjectId;
                        return (
                          <button
                            key={p.id}
                            onClick={() => {
                              if (onSelectActiveProject) onSelectActiveProject(p.id);
                              setIsProjectDropdownOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all flex items-start justify-between gap-2 cursor-pointer ${
                              isSelected
                                ? 'bg-indigo-50 text-indigo-950 font-bold border border-indigo-200'
                                : 'hover:bg-slate-50 text-slate-700'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="truncate font-semibold">{p.name}</div>
                              <div className="text-[10px] text-slate-400 font-mono">v{p.version} • {p.category}</div>
                            </div>
                            {isSelected && (
                              <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-1.5 border-t border-slate-100 flex flex-col gap-1">
                      <button
                        onClick={() => {
                          setIsProjectDropdownOpen(false);
                          setActiveView('projects');
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-all flex items-center gap-2 cursor-pointer"
                      >
                        <FolderKanban className="w-4 h-4 text-indigo-600" />
                        <span>Zur Projekt-Verwaltung & Schablonen</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Mittlere Navigation Tabs */}
          <nav className="hidden lg:flex items-center p-1 bg-slate-100 border border-slate-200 rounded-lg gap-1">
            <button
              id="nav-tab-projects"
              onClick={() => setActiveView('projects')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                activeView === 'projects'
                  ? 'bg-white text-indigo-900 shadow-xs border border-indigo-200 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <FolderKanban className="w-3.5 h-3.5 text-indigo-600" />
              Projekte
            </button>

            <button
              id="nav-tab-matrix"
              onClick={() => setActiveView('matrix')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                activeView === 'matrix'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5 text-slate-700" />
              Matrix
            </button>

            <button
              id="nav-tab-split"
              onClick={() => setActiveView('split')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                activeView === 'split'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5 text-slate-700" />
              Explorer
            </button>

            <button
              id="nav-tab-gap-analysis"
              onClick={() => setActiveView('gap-analysis')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                activeView === 'gap-analysis'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 text-slate-700" />
              Lückenanalyse
              {gapCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 border border-rose-200">
                  {gapCount}
                </span>
              )}
            </button>

            <button
              id="nav-tab-plugins"
              onClick={() => setActiveView('plugins')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                activeView === 'plugins'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <Puzzle className="w-3.5 h-3.5 text-blue-600" />
              Plugins & Module
              {unreviewedPluginCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300" title={`${unreviewedPluginCount} Module noch ungeprüft (UNREVIEWED)`}>
                  {unreviewedPluginCount} ungeprüft
                </span>
              )}
            </button>

            <button
              id="nav-tab-frameworks"
              onClick={() => setActiveView('frameworks')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                activeView === 'frameworks'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <BookOpenCheck className="w-3.5 h-3.5 text-slate-700" />
              Standards
            </button>

            <button
              id="nav-tab-scenarios"
              onClick={() => setActiveView('scenarios')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                activeView === 'scenarios'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <Cpu className="w-3.5 h-3.5 text-slate-700" />
              Sandbox
            </button>
          </nav>

          {/* Rechte Aktions-Steuerung */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Live Abdeckungsanzeige */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-[11px] text-slate-500 uppercase tracking-wider font-medium">Abdeckung:</span>
              <span className={`text-xs font-bold ${
                overallCoverageScore >= 75 ? 'text-emerald-700' : overallCoverageScore >= 50 ? 'text-amber-700' : 'text-rose-700'
              }`}>
                {overallCoverageScore}%
              </span>
            </div>

            {/* Offline / Lokaler Audit-Berater Button */}
            <button
              id="btn-open-ai-copilot"
              onClick={onOpenAiCopilot}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white shadow-xs border border-slate-800 transition-all cursor-pointer"
              title="Audit-Leitfaden & Lokaler Bedrohungs-Berater (100% Offline)"
            >
              <Compass className="w-3.5 h-3.5 text-cyan-300" />
              <span className="hidden sm:inline">Audit-Berater</span>
            </button>

            {/* Filter umschalten */}
            <button
              id="btn-toggle-filter-panel"
              onClick={onToggleFilters}
              className={`p-2 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                filtersOpen 
                  ? 'bg-blue-50 border-blue-300 text-blue-800' 
                  : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
              title="Filterleiste ein-/ausblenden"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            {/* Export Menü Button */}
            <button
              id="btn-export-crosswalk"
              onClick={onOpenExport}
              className="p-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-all cursor-pointer"
              title="Bericht exportieren (CSV / JSON / PDF-Druck)"
            >
              <Download className="w-4 h-4" />
            </button>

            {/* Import JSON Button */}
            <button
              id="btn-import-json"
              onClick={onOpenImport}
              className="p-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-all cursor-pointer"
              title="Benutzerdefiniertes Audit-JSON importieren"
            >
              <Upload className="w-4 h-4" />
            </button>

            {/* Änderungen zurücksetzen */}
            {hasOverrides && (
              <button
                id="btn-reset-overrides"
                onClick={onResetOverrides}
                className="p-2 bg-rose-50 border border-rose-300 rounded-lg text-rose-700 hover:bg-rose-100 transition-all cursor-pointer"
                title="Eigene Audit-Notizen und Überschreibungen zurücksetzen"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Mobile View Selector Bar */}
        <div className="flex lg:hidden overflow-x-auto py-2 gap-1 border-t border-slate-200 no-scrollbar">
          <button
            onClick={() => setActiveView('matrix')}
            className={`px-3 py-1 rounded-md text-xs font-semibold shrink-0 transition-all ${
              activeView === 'matrix' ? 'bg-slate-900 text-white' : 'text-slate-700 bg-slate-100'
            }`}
          >
            Matrix-Heatmap
          </button>
          <button
            onClick={() => setActiveView('split')}
            className={`px-3 py-1 rounded-md text-xs font-semibold shrink-0 transition-all ${
              activeView === 'split' ? 'bg-slate-900 text-white' : 'text-slate-700 bg-slate-100'
            }`}
          >
            Explorer (Split)
          </button>
          <button
            onClick={() => setActiveView('gap-analysis')}
            className={`px-3 py-1 rounded-md text-xs font-semibold shrink-0 transition-all ${
              activeView === 'gap-analysis' ? 'bg-slate-900 text-white' : 'text-slate-700 bg-slate-100'
            }`}
          >
            Lückenanalyse ({gapCount})
          </button>
          <button
            onClick={() => setActiveView('frameworks')}
            className={`px-3 py-1 rounded-md text-xs font-semibold shrink-0 transition-all ${
              activeView === 'frameworks' ? 'bg-slate-900 text-white' : 'text-slate-700 bg-slate-100'
            }`}
          >
            Standards
          </button>
          <button
            onClick={() => setActiveView('scenarios')}
            className={`px-3 py-1 rounded-md text-xs font-semibold shrink-0 transition-all ${
              activeView === 'scenarios' ? 'bg-slate-900 text-white' : 'text-slate-700 bg-slate-100'
            }`}
          >
            Architektur
          </button>
        </div>
      </div>
    </header>
  );
};

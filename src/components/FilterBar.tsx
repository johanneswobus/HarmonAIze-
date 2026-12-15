import React from 'react';
import { 
  Search, 
  X, 
  AlertTriangle, 
  CheckCircle2, 
  Layers, 
  Clock, 
  RotateCcw,
  SlidersHorizontal,
  ShieldAlert,
  Bot,
  ShieldCheck,
  Zap,
  Grid
} from 'lucide-react';
import { FRAMEWORKS } from '../data/frameworks';
import { CoverageStatus, FilterState, LifecyclePhase, RiskCategory, RiskSeverity, RiskTaxonomy } from '../types';

interface FilterBarProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  totalRisksCount: number;
  filteredRisksCount: number;
  isOpen: boolean;
}

const ALL_TAXONOMIES: { id: RiskTaxonomy; label: string; icon: any; count: number; badge: string; desc: string }[] = [
  { 
    id: 'ALL', 
    label: 'Gesamtkatalog', 
    icon: Grid, 
    count: 30, 
    badge: 'bg-slate-100 text-slate-800 border-slate-300',
    desc: 'Alle 30 Risikovektoren über alle Domänen hinweg'
  },
  { 
    id: 'AGENTIC_AI_2026', 
    label: 'Agentic AI Top 10 (2026)', 
    icon: Bot, 
    count: 10, 
    badge: 'bg-cyan-50 text-cyan-800 border-cyan-300',
    desc: 'Autonome Tool-Calling-Angriffe, MCP-Security, Multi-Agent Swarms & Loop-Gefahren'
  },
  { 
    id: 'DSGAI_2026', 
    label: 'DSGAI 2026 (Datenschutz & AI)', 
    icon: ShieldCheck, 
    count: 10, 
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    desc: 'Vektor-Inversion, RAG-Mandantentrennung, Art. 17 Machine Unlearning & PII-Schutz'
  },
  { 
    id: 'LLM_CORE', 
    label: 'LLM Core Baseline', 
    icon: Zap, 
    count: 10, 
    badge: 'bg-purple-50 text-purple-800 border-purple-300',
    desc: 'Prompt Injections, Modellvergiftung, System-Prompt-Leaks & Output-Handling'
  }
];

const ALL_SEVERITIES: { id: RiskSeverity; label: string; badge: string }[] = [
  { id: 'CRITICAL', label: 'Kritisch', badge: 'bg-rose-100 text-rose-800 border-rose-300' },
  { id: 'HIGH', label: 'Hoch', badge: 'bg-orange-100 text-orange-800 border-orange-300' },
  { id: 'MEDIUM', label: 'Mittel', badge: 'bg-amber-100 text-amber-800 border-amber-300' },
  { id: 'LOW', label: 'Niedrig', badge: 'bg-slate-100 text-slate-800 border-slate-300' }
];

const ALL_CATEGORIES: { id: RiskCategory; label: string }[] = [
  { id: 'Input Manipulation & Injection', label: 'Eingabemanipulation & Injection' },
  { id: 'Data Privacy & Leakage', label: 'Datenschutz & Datenabfluss' },
  { id: 'Agentic & Autonomous Execution', label: 'Autonome Agenten & Tool-Ausführung' },
  { id: 'Supply Chain & Model Integrity', label: 'Lieferkette & Modellintegrität' },
  { id: 'System Availability & Resource DoS', label: 'Verfügbarkeit & DoS (Denial of Wallet)' },
  { id: 'Output Safety & Downstream Integrity', label: 'Ausgabensicherheit & nachgelagerte Systeme' }
];

const ALL_PHASES: { id: LifecyclePhase; label: string }[] = [
  { id: 'Design & Requirements', label: 'Konzeption & Anforderung' },
  { id: 'Data Preparation & Pre-training', label: 'Datenaufbereitung' },
  { id: 'Fine-Tuning & RAG Pipeline', label: 'Fine-Tuning & RAG' },
  { id: 'Deployment & Infrastructure', label: 'Bereitstellung & Infrastruktur' },
  { id: 'Runtime & Inference', label: 'Laufzeit & Inferenz' }
];

const ALL_COVERAGES: { status: CoverageStatus; label: string; color: string }[] = [
  { status: 'FULL', label: 'Vollständig abgedeckt', color: 'bg-emerald-50 text-emerald-800 border-emerald-300' },
  { status: 'PARTIAL', label: 'Teilweise abgedeckt', color: 'bg-amber-50 text-amber-800 border-amber-300' },
  { status: 'COMPENSATING', label: 'Kompensierende Kontrolle', color: 'bg-blue-50 text-blue-800 border-blue-300' },
  { status: 'GAP', label: 'Sicherheitslücke (Gap)', color: 'bg-rose-50 text-rose-800 border-rose-300' }
];

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  setFilters,
  totalRisksCount,
  filteredRisksCount,
  isOpen
}) => {
  const hasActiveFilters = 
    filters.searchQuery !== '' ||
    filters.selectedTaxonomy !== 'ALL' ||
    filters.selectedFrameworks.length > 0 ||
    filters.selectedSeverities.length > 0 ||
    filters.selectedCategories.length > 0 ||
    filters.selectedPhases.length > 0 ||
    filters.selectedCoverageStatuses.length > 0 ||
    filters.onlyGaps ||
    filters.implementationFilter !== 'ALL';

  const resetFilters = () => {
    setFilters({
      searchQuery: '',
      selectedTaxonomy: 'ALL',
      selectedFrameworks: [],
      selectedSeverities: [],
      selectedCategories: [],
      selectedPhases: [],
      selectedCoverageStatuses: [],
      onlyGaps: false,
      implementationFilter: 'ALL'
    });
  };

  const toggleFramework = (id: string) => {
    setFilters(prev => {
      const exists = prev.selectedFrameworks.includes(id);
      return {
        ...prev,
        selectedFrameworks: exists
          ? prev.selectedFrameworks.filter(f => f !== id)
          : [...prev.selectedFrameworks, id]
      };
    });
  };

  const toggleSeverity = (sev: RiskSeverity) => {
    setFilters(prev => {
      const exists = prev.selectedSeverities.includes(sev);
      return {
        ...prev,
        selectedSeverities: exists
          ? prev.selectedSeverities.filter(s => s !== sev)
          : [...prev.selectedSeverities, sev]
      };
    });
  };

  const toggleCoverage = (cov: CoverageStatus) => {
    setFilters(prev => {
      const exists = prev.selectedCoverageStatuses.includes(cov);
      return {
        ...prev,
        selectedCoverageStatuses: exists
          ? prev.selectedCoverageStatuses.filter(c => c !== cov)
          : [...prev.selectedCoverageStatuses, cov]
      };
    });
  };

  if (!isOpen) return null;

  return (
    <div className="bg-white border-b border-slate-200 py-4 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        
        {/* Priorität A: Umschaltbare Taxonomien / 2026 Standard-Kataloge */}
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
              Taxonomie & Risikokatalog (Fokus 2026):
            </span>
            <span className="text-[11px] text-slate-500">
              Klicken Sie zur schnellen Umschaltung des Prüfbereichs
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {ALL_TAXONOMIES.map(tax => {
              const Icon = tax.icon;
              const isSelected = filters.selectedTaxonomy === tax.id;
              return (
                <button
                  key={tax.id}
                  id={`filter-taxonomy-${tax.id.toLowerCase()}`}
                  onClick={() => setFilters(prev => ({ ...prev, selectedTaxonomy: tax.id }))}
                  className={`flex flex-col text-left p-2.5 rounded-lg border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white border-indigo-600 shadow-sm ring-2 ring-indigo-500/20'
                      : 'bg-white/80 border-slate-200 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <div className="flex items-center gap-1.5 font-semibold text-xs text-slate-900">
                      <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-indigo-600' : 'text-slate-500'}`} />
                      <span>{tax.label}</span>
                    </div>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${tax.badge}`}>
                      {tax.count}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 line-clamp-1 leading-tight">
                    {tax.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Suchfeld und Schnellschalter */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          
          {/* Suchleiste */}
          <div className="relative flex-1 max-w-2xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              id="filter-search-input"
              type="text"
              value={filters.searchQuery}
              onChange={(e) => setFilters(prev => ({ ...prev, searchQuery: e.target.value }))}
              placeholder="Suche nach Risiken (z.B. AGENT01, DSGAI, LLM01, Prompt Injection, RAG, MCP, EU AI Act)..."
              className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all"
            />
            {filters.searchQuery && (
              <button
                onClick={() => setFilters(prev => ({ ...prev, searchQuery: '' }))}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Schnell-Filter & Schalter */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Nur Lücken (Gaps) Button */}
            <button
              id="filter-only-gaps-btn"
              onClick={() => setFilters(prev => ({ ...prev, onlyGaps: !prev.onlyGaps }))}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                filters.onlyGaps
                  ? 'bg-rose-600 text-white border-rose-700 shadow-xs'
                  : 'bg-white text-rose-700 border-rose-300 hover:bg-rose-50'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Nur Lücken (Gaps)</span>
            </button>

            {/* Interner Umsetzungsstatus Filter */}
            <select
              id="filter-implementation-status"
              value={filters.implementationFilter}
              onChange={(e) => setFilters(prev => ({ ...prev, implementationFilter: e.target.value }))}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
            >
              <option value="ALL">Alle Umsetzungsstati</option>
              <option value="NOT_STARTED">Status: Nicht begonnen</option>
              <option value="IN_PROGRESS">Status: In Bearbeitung</option>
              <option value="IMPLEMENTED">Status: Implementiert</option>
              <option value="RISK_ACCEPTED">Status: Risiko akzeptiert</option>
            </select>

            {/* Filter zurücksetzen */}
            {hasActiveFilters && (
              <button
                id="filter-reset-all-btn"
                onClick={resetFilters}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-300 transition-all cursor-pointer"
                title="Alle Such- und Filterkriterien zurücksetzen"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Filter leeren</span>
              </button>
            )}

            {/* Ergebnis-Zähler */}
            <span className="text-xs text-slate-500 font-medium px-2 py-1 bg-slate-100 rounded-md border border-slate-200">
              {filteredRisksCount} von {totalRisksCount} Risiken
            </span>
          </div>

        </div>

        {/* Multi-Select Tags: Frameworks */}
        <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-slate-100">
          <span className="text-xs font-semibold text-slate-600 mr-1 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-slate-500" />
            Standards:
          </span>
          {FRAMEWORKS.map(fw => {
            const isSelected = filters.selectedFrameworks.includes(fw.id);
            return (
              <button
                key={fw.id}
                id={`filter-fw-${fw.id}`}
                onClick={() => toggleFramework(fw.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {fw.shortName}
              </button>
            );
          })}
        </div>

        {/* Schweregrade & Abdeckungsstatus */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs pt-2 border-t border-slate-100">
          
          {/* Schweregrade */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-semibold text-slate-600 mr-1 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 text-slate-500" />
              Schweregrad:
            </span>
            {ALL_SEVERITIES.map(sev => {
              const isSelected = filters.selectedSeverities.includes(sev.id);
              return (
                <button
                  key={sev.id}
                  id={`filter-sev-${sev.id}`}
                  onClick={() => toggleSeverity(sev.id)}
                  className={`px-2 py-0.5 rounded text-xs font-semibold border transition-all cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-slate-900 ' + sev.badge
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {sev.label}
                </button>
              );
            })}
          </div>

          {/* Abdeckungsstatus */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-semibold text-slate-600 mr-1 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-slate-500" />
              Abdeckung:
            </span>
            {ALL_COVERAGES.map(cov => {
              const isSelected = filters.selectedCoverageStatuses.includes(cov.status);
              return (
                <button
                  key={cov.status}
                  id={`filter-cov-${cov.status}`}
                  onClick={() => toggleCoverage(cov.status)}
                  className={`px-2 py-0.5 rounded text-xs font-semibold border transition-all cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-slate-900 ' + cov.color
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {cov.label}
                </button>
              );
            })}
          </div>

        </div>

      </div>
    </div>
  );
};

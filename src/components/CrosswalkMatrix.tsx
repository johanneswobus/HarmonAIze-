import React, { useState, useRef } from 'react';
import { 
  ExternalLink, 
  Info, 
  Shield, 
  ArrowRight, 
  ChevronLeft, 
  ChevronRight, 
  SlidersHorizontal,
  Maximize2,
  Minimize2,
  Check,
  CheckCircle2,
  AlertCircle,
  ArrowLeftRight,
  LayoutGrid,
  Table as TableIcon,
  Plus,
  ArrowLeft,
  X,
  HelpCircle,
  FileCheck2,
  AlertTriangle
} from 'lucide-react';
import { Framework, GenAIRisk, UserOverridesMap, CoverageStatus, XAxisConfig } from '../types';
import { CROSSWALK_DATA } from '../data/crosswalkData';
import { getCoverageBadgeDetails, getSeverityBadgeDetails } from '../utils/crosswalkUtils';

interface CrosswalkMatrixProps {
  frameworks: Framework[];
  risks: GenAIRisk[];
  overrides: UserOverridesMap;
  xAxisConfig: XAxisConfig;
  setXAxisConfig: React.Dispatch<React.SetStateAction<XAxisConfig>>;
  onSelectCell: (riskId: string, frameworkId: string) => void;
  onSelectRisk: (riskId: string) => void;
  onOpenImportModal: () => void;
  coverageStats: {
    frameworkStats: Record<string, {
      total: number;
      full: number;
      partial: number;
      compensating: number;
      gap: number;
      scorePercent: number;
    }>;
  };
}

export const CrosswalkMatrix: React.FC<CrosswalkMatrixProps> = ({
  frameworks,
  risks,
  overrides,
  xAxisConfig,
  setXAxisConfig,
  onSelectCell,
  onSelectRisk,
  onOpenImportModal,
  coverageStats
}) => {
  const tableContainerRef = useRef<HTMLDivElement>(null);
  
  // Modus: Kompakt vs. Standard
  const [isCompact, setIsCompact] = useState(false);
  
  // Ansicht: Tabelle (Matrix) vs. Übersichtliche Karten
  const [presentationMode, setPresentationMode] = useState<'matrix' | 'cards'>('matrix');

  // Schnell-Presets für X-Achse
  const applyPreset = (preset: 'ALL' | 'EU_CORE' | 'US_ENTERPRISE' | 'TECH_THREATS') => {
    if (preset === 'ALL') {
      setXAxisConfig(prev => ({ ...prev, hiddenFrameworkIds: [] }));
    } else if (preset === 'EU_CORE') {
      const targetVisible = ['eu-ai-act', 'iso-42001', 'nist-ai-rmf'];
      const hidden = frameworks.map(f => f.id).filter(id => !targetVisible.includes(id));
      setXAxisConfig(prev => ({ ...prev, hiddenFrameworkIds: hidden }));
    } else if (preset === 'US_ENTERPRISE') {
      const targetVisible = ['nist-ai-rmf', 'soc2', 'iso-42001', 'csa-ccm-ai'];
      const hidden = frameworks.map(f => f.id).filter(id => !targetVisible.includes(id));
      setXAxisConfig(prev => ({ ...prev, hiddenFrameworkIds: hidden }));
    } else if (preset === 'TECH_THREATS') {
      const targetVisible = ['owasp-llm', 'mitre-atlas', 'eu-ai-act'];
      const hidden = frameworks.map(f => f.id).filter(id => !targetVisible.includes(id));
      setXAxisConfig(prev => ({ ...prev, hiddenFrameworkIds: hidden }));
    }
  };

  // Spalte verschieben (Move Left / Right on X-Axis)
  const moveColumn = (frameworkId: string, direction: 'left' | 'right') => {
    setXAxisConfig(prev => {
      const list = [...prev.orderedFrameworkIds];
      const index = list.indexOf(frameworkId);
      if (index === -1) return prev;

      const targetIndex = direction === 'left' ? index - 1 : index + 1;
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

  // Spalte ausblenden
  const hideColumn = (frameworkId: string) => {
    setXAxisConfig(prev => {
      if (prev.hiddenFrameworkIds.includes(frameworkId)) return prev;
      // Keep at least 1 column
      if (prev.orderedFrameworkIds.length - prev.hiddenFrameworkIds.length <= 1) return prev;
      return {
        ...prev,
        hiddenFrameworkIds: [...prev.hiddenFrameworkIds, frameworkId]
      };
    });
  };

  // Spalte einblenden
  const showColumn = (frameworkId: string) => {
    setXAxisConfig(prev => ({
      ...prev,
      hiddenFrameworkIds: prev.hiddenFrameworkIds.filter(id => id !== frameworkId)
    }));
  };

  // Visible Frameworks based on order & visibility
  const visibleFrameworks = xAxisConfig.orderedFrameworkIds
    .filter(id => !xAxisConfig.hiddenFrameworkIds.includes(id))
    .map(id => frameworks.find(f => f.id === id))
    .filter((f): f is Framework => Boolean(f));

  const scrollTable = (direction: 'left' | 'right') => {
    if (tableContainerRef.current) {
      const offset = direction === 'left' ? -340 : 340;
      tableContainerRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full space-y-4">
      
      {/* 1. KLARE MATRIX-LESEHILFE & ERKLÄRUNG */}
      <div className="p-4 bg-gradient-to-r from-blue-50/90 via-slate-50 to-indigo-50/90 border border-blue-200/80 rounded-2xl shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-600 text-white rounded-xl shadow-xs shrink-0 mt-0.5">
              <Info className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <span>So funktioniert die Kontroll-Matrix</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                  Interaktiver Crosswalk
                </span>
              </h3>
              <div className="text-xs text-slate-600 mt-1 space-y-1">
                <p>
                  • <strong>Y-Achse (Zeilen):</strong> Konkrete KI-Bedrohungen (z. B. Prompt Injection, RAG-Poisoning, Zielübernahme).
                </p>
                <p>
                  • <strong>X-Achse (Spalten):</strong> Von Ihnen gewählte Compliance-Standards (NIST, ISO, EU AI Act, etc.). 
                  <span className="text-blue-700 font-semibold ml-1">Spalten können frei sortiert, ein-/ausgeblendet oder als JSON importiert werden.</span>
                </p>
                <p>
                  • <strong>Schnittpunkt (Zellen):</strong> Zeigt die exakte Norm-Klausel (z. B. <em>Art. 15</em> oder <em>A.6.2.8</em>) und den Abdeckungsgrad. Klick öffnet Details!
                </p>
              </div>
            </div>
          </div>

          {/* Umschalter: Matrix-Tabelle vs. Karten-Ansicht */}
          <div className="flex items-center gap-2 shrink-0 self-start md:self-center">
            <span className="text-xs font-bold text-slate-700">Ansicht:</span>
            <div className="p-1 bg-white border border-slate-300 rounded-xl flex items-center gap-1 shadow-2xs">
              <button
                onClick={() => setPresentationMode('matrix')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  presentationMode === 'matrix'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Klassische 2D-Tabelle"
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span>Matrix-Tabelle</span>
              </button>
              <button
                onClick={() => setPresentationMode('cards')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  presentationMode === 'cards'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Übersichtliche Karten pro Risiko (einfacher zu lesen)"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Karten-Ansicht</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. X-ACHSEN-STEUERUNG (Vollständige Kontrolle über Spalten) */}
      <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              X-Achse konfigurieren ({visibleFrameworks.length} von {frameworks.length} Spalten aktiv):
            </span>
          </div>

          {/* Presets & Schnell-Auswahl */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-slate-500 font-semibold">Schnell-Presets:</span>
            <button
              onClick={() => applyPreset('ALL')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                visibleFrameworks.length === frameworks.length 
                  ? 'bg-slate-900 text-white border-slate-900' 
                  : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              Alle ({frameworks.length})
            </button>
            <button
              onClick={() => applyPreset('EU_CORE')}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-300 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Fokus EU & ISO
            </button>
            <button
              onClick={() => applyPreset('US_ENTERPRISE')}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-300 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              NIST / SOC 2
            </button>
            <button
              onClick={() => applyPreset('TECH_THREATS')}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-300 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              OWASP & MITRE
            </button>

            <span className="text-slate-300">|</span>

            {/* Standard importieren Button */}
            <button
              onClick={onOpenImportModal}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition-colors cursor-pointer shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Standard importieren (JSON)</span>
            </button>

            {/* Kompakt-Toggle */}
            {presentationMode === 'matrix' && (
              <button
                onClick={() => setIsCompact(prev => !prev)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  isCompact
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                    : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
                title="Kompaktansicht für schmale Bildschirme"
              >
                {isCompact ? <Minimize2 className="w-3 h-3 text-indigo-600" /> : <Maximize2 className="w-3 h-3 text-slate-500" />}
                <span>{isCompact ? 'Kompakt' : 'Standard'}</span>
              </button>
            )}

            {/* Scroll-Pfeile */}
            {presentationMode === 'matrix' && (
              <div className="flex items-center gap-1 pl-1">
                <button
                  onClick={() => scrollTable('left')}
                  className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 cursor-pointer"
                  title="Tabelle nach links scrollen"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => scrollTable('right')}
                  className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 cursor-pointer"
                  title="Tabelle nach rechts scrollen"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

          </div>
        </div>

        {/* Einzelne Spalten-Buttons (Klick zum Ein-/Ausblenden) */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 text-xs">
          <span className="text-slate-500 font-semibold text-[11px]">Spalten auf X-Achse:</span>
          {frameworks.map(fw => {
            const isVisible = !xAxisConfig.hiddenFrameworkIds.includes(fw.id);
            return (
              <button
                key={fw.id}
                onClick={() => isVisible ? hideColumn(fw.id) : showColumn(fw.id)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  isVisible
                    ? 'bg-blue-50 border-blue-300 text-blue-900 shadow-2xs'
                    : 'bg-slate-100 border-slate-200 text-slate-400 hover:text-slate-700'
                }`}
              >
                {isVisible ? <Check className="w-3.5 h-3.5 text-blue-600" /> : <Plus className="w-3.5 h-3.5 text-slate-400" />}
                <span>{fw.shortName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. FARBLEGENDE */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs shadow-2xs">
        <div className="flex items-center gap-2 text-slate-600">
          <span className="font-semibold text-slate-800">Bedeutung der Zellen:</span>
          <span>Klick auf eine Zelle öffnet die Prüffrage und Implementierungsempfehlung</span>
        </div>

        <div className="flex items-center gap-3 flex-wrap text-[11px] font-medium">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800">
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            <span>✓ Vollständig abgedeckt</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-800">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span>~ Teilweise abgedeckt</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-blue-800">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            <span>🛡 Kompensierend</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-50 border border-rose-200 text-rose-800">
            <span className="w-2 h-2 rounded-full bg-rose-600" />
            <span>✕ Lücke (Norm-Gap)</span>
          </div>
        </div>
      </div>

      {/* 4. PRESENTATION MODE A: KLASSISCHE MATRIX-TABELLE */}
      {presentationMode === 'matrix' && (
        <div 
          ref={tableContainerRef}
          className="relative overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-xs"
        >
          <table className="w-full border-collapse text-left">
            
            {/* Kopfzeile: Framework-Spalten */}
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90">
                
                {/* Fixierte Spalte links: Bedrohungsvektoren */}
                <th className={`sticky left-0 z-30 p-3.5 bg-slate-100 border-r border-slate-200 text-xs font-bold text-slate-900 tracking-wider ${
                  isCompact ? 'w-[220px] min-w-[220px]' : 'w-[280px] min-w-[280px]'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="block uppercase text-[11px] text-slate-500">Y-Achse (Zeilen)</span>
                      <span className="text-slate-900 font-extrabold text-xs">KI-Bedrohungsvektoren</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-200 text-slate-700 rounded-md">
                      {risks.length} Risiken
                    </span>
                  </div>
                </th>

                {/* Dynamische X-Achsen Spalten (Frameworks) mit direkter Verschiebung */}
                {visibleFrameworks.map((fw, colIndex) => {
                  const stat = coverageStats.frameworkStats[fw.id];

                  return (
                    <th 
                      key={fw.id} 
                      className={`p-3 border-r border-slate-200 last:border-r-0 transition-all ${
                        isCompact ? 'w-[210px] min-w-[210px]' : 'w-[260px] min-w-[260px]'
                      }`}
                    >
                      <div className="flex flex-col space-y-2">
                        
                        {/* Spalten-Tools: Verschieben & Schließen */}
                        <div className="flex items-center justify-between pb-1 border-b border-slate-200/80">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 truncate">
                            {fw.type}
                          </span>
                          
                          <div className="flex items-center gap-0.5">
                            <button
                              onClick={(e) => { e.stopPropagation(); moveColumn(fw.id, 'left'); }}
                              disabled={colIndex === 0}
                              className="p-1 hover:bg-slate-200 disabled:opacity-20 rounded text-slate-500 cursor-pointer"
                              title="Spalte nach links verschieben"
                            >
                              <ArrowLeft className="w-3 h-3" />
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); moveColumn(fw.id, 'right'); }}
                              disabled={colIndex === visibleFrameworks.length - 1}
                              className="p-1 hover:bg-slate-200 disabled:opacity-20 rounded text-slate-500 cursor-pointer"
                              title="Spalte nach rechts verschieben"
                            >
                              <ArrowRight className="w-3 h-3" />
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); hideColumn(fw.id); }}
                              className="p-1 hover:bg-rose-100 hover:text-rose-700 rounded text-slate-400 cursor-pointer"
                              title="Spalte ausblenden"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        {/* Framework Name & Score */}
                        <div className="flex items-start justify-between gap-1.5">
                          <div>
                            <span className="font-bold text-slate-900 text-xs block leading-tight">
                              {fw.shortName}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">
                              {fw.version}
                            </span>
                          </div>

                          {stat && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-900 border border-emerald-300 shrink-0">
                              {stat.scorePercent}%
                            </span>
                          )}
                        </div>

                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            {/* Zeilen (Risiken) */}
            <tbody className="divide-y divide-slate-200 text-xs">
              {risks.map((risk, rowIndex) => {
                const sev = getSeverityBadgeDetails(risk.severity);

                return (
                  <tr 
                    key={risk.id}
                    className={`hover:bg-blue-50/40 transition-colors ${
                      rowIndex % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'
                    }`}
                  >
                    {/* Linke Kopf-Spalte: Risiko-Info */}
                    <td 
                      onClick={() => onSelectRisk(risk.id)}
                      className={`sticky left-0 z-20 p-3.5 border-r border-slate-200 cursor-pointer transition-colors shadow-xs ${
                        rowIndex % 2 === 0 ? 'bg-white hover:bg-blue-50/80' : 'bg-slate-100/90 hover:bg-blue-50/80'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-900 text-white">
                            {risk.code}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${sev.bg} ${sev.border} ${sev.text}`}>
                            {sev.label}
                          </span>
                        </div>

                        <span className="font-bold text-slate-900 block text-xs leading-snug line-clamp-2">
                          {risk.title}
                        </span>

                        {!isCompact && (
                          <span className="text-[11px] text-slate-500 block truncate">
                            {risk.category}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Zellen für jedes aktive Framework */}
                    {visibleFrameworks.map(fw => {
                      const crosswalkEntry = CROSSWALK_DATA.find(c => c.riskId === risk.id);
                      const mapping = crosswalkEntry?.mappings[fw.id];
                      const override = overrides[`${risk.id}_${fw.id}`];
                      const activeCoverage: CoverageStatus = override?.customCoverage || mapping?.coverage || 'GAP';
                      const badge = getCoverageBadgeDetails(activeCoverage);

                      return (
                        <td
                          key={fw.id}
                          onClick={() => onSelectCell(risk.id, fw.id)}
                          className="p-2.5 border-r border-slate-200 last:border-r-0 cursor-pointer hover:bg-blue-100/60 transition-colors align-top"
                        >
                          <div className={`p-2.5 rounded-xl border h-full flex flex-col justify-between space-y-1.5 transition-shadow hover:shadow-sm ${badge.bg} ${badge.border}`}>
                            
                            {/* Status Header */}
                            <div className="flex items-center justify-between gap-1">
                              <span className={`font-bold text-[11px] flex items-center gap-1 ${badge.text}`}>

                                {activeCoverage === 'FULL' && '✓ Vollständig'}
                                {activeCoverage === 'PARTIAL' && '~ Teilweise'}
                                {activeCoverage === 'COMPENSATING' && '🛡 Kompensierend'}
                                {activeCoverage === 'GAP' && '✕ Lücke'}
                              </span>

                              {override?.customCoverage && (
                                <span className="px-1 py-0.2 rounded text-[9px] font-bold bg-blue-700 text-white">
                                  Manuell
                                </span>
                              )}
                            </div>

                            {/* Klausel-Kürzel (z. B. Art. 15, A.6.2.8) */}
                            {mapping && mapping.controlIds && mapping.controlIds.length > 0 ? (
                              <div className="space-y-0.5">
                                <span className="text-[11px] font-extrabold text-slate-900 block truncate">
                                  {mapping.controlIds.slice(0, 2).join(', ')}
                                  {mapping.controlIds.length > 2 ? ` (+${mapping.controlIds.length - 2})` : ''}
                                </span>
                                {!isCompact && mapping.controlTitles && mapping.controlTitles.length > 0 && (
                                  <span className="text-[10px] text-slate-600 block line-clamp-1">
                                    {mapping.controlTitles[0]}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-[10px] text-slate-400 italic">
                                Keine explizite Klausel
                              </span>
                            )}

                          </div>
                        </td>
                      );
                    })}

                  </tr>
                );
              })}
            </tbody>

          </table>
        </div>
      )}

      {/* 5. PRESENTATION MODE B: KARTEN-ANSICHT (BESONDERS EINFACH VERSTÄNDLICH) */}
      {presentationMode === 'cards' && (
        <div className="space-y-4">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              <strong>Karten-Modus:</strong> Jedes Risiko wird als eigenständiger Prüfblock dargestellt. Darunter sehen Sie direkt alle gewählten Standards und deren Klauseln.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {risks.map(risk => {
              const sev = getSeverityBadgeDetails(risk.severity);
              const crosswalkEntry = CROSSWALK_DATA.find(c => c.riskId === risk.id);

              return (
                <div 
                  key={risk.id}
                  className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-3 hover:border-blue-400 transition-all"
                >
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-900 text-white">
                          {risk.code}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${sev.bg} ${sev.border} ${sev.text}`}>
                          {sev.label}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm leading-snug">
                        {risk.title}
                      </h4>
                    </div>

                    <button
                      onClick={() => onSelectRisk(risk.id)}
                      className="px-2.5 py-1 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer shrink-0"
                    >
                      Details &raquo;
                    </button>
                  </div>

                  {/* Standard-Abdeckungen Liste */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                      Abdeckung durch aktive Standards (X-Achse):
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {visibleFrameworks.map(fw => {
                        const mapping = crosswalkEntry?.mappings[fw.id];
                        const override = overrides[`${risk.id}_${fw.id}`];
                        const activeCoverage: CoverageStatus = override?.customCoverage || mapping?.coverage || 'GAP';
                        const badge = getCoverageBadgeDetails(activeCoverage);

                        return (
                          <div
                            key={fw.id}
                            onClick={() => onSelectCell(risk.id, fw.id)}
                            className={`p-2.5 rounded-xl border cursor-pointer hover:shadow-xs transition-all ${badge.bg} ${badge.border}`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs text-slate-900 truncate">
                                {fw.shortName}
                              </span>
                              <span className={`font-extrabold text-[10px] ${badge.text}`}>
                                {activeCoverage === 'FULL' && '✓ Vollständig'}
                                {activeCoverage === 'PARTIAL' && '~ Teilweise'}
                                {activeCoverage === 'COMPENSATING' && '🛡 Kompensierend'}
                                {activeCoverage === 'GAP' && '✕ Lücke'}
                              </span>
                            </div>


                            <div className="mt-1 text-[11px] text-slate-700 truncate font-mono">
                              {mapping?.controlIds?.join(', ') || 'Keine Klausel'}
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
      )}

    </div>
  );
};

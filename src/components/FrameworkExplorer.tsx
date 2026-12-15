import React, { useState } from 'react';
import { 
  BookOpenCheck, 
  ExternalLink, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  Layers,
  ArrowRight,
  Compass
} from 'lucide-react';
import { Framework, GenAIRisk, UserOverridesMap, CoverageStatus } from '../types';
import { CROSSWALK_DATA } from '../data/crosswalkData';
import { getCoverageBadgeDetails, getSeverityBadgeDetails } from '../utils/crosswalkUtils';

interface FrameworkExplorerProps {
  frameworks: Framework[];
  risks: GenAIRisk[];
  overrides: UserOverridesMap;
  onSelectCell: (riskId: string, frameworkId: string) => void;
  onOpenAiAnalysis: (risk: GenAIRisk, fw: Framework, mapping: any) => void;
}

export const FrameworkExplorer: React.FC<FrameworkExplorerProps> = ({
  frameworks,
  risks,
  overrides,
  onSelectCell,
  onOpenAiAnalysis
}) => {
  const [selectedFwId, setSelectedFwId] = useState<string>(frameworks[0]?.id || 'eu-ai-act');
  const [coverageFilter, setCoverageFilter] = useState<string>('ALL');

  const activeFramework = frameworks.find(f => f.id === selectedFwId) || frameworks[0];

  // Berechne Statistiken für den ausgewählten Standard
  let fullCount = 0;
  let partialCount = 0;
  let compensatingCount = 0;
  let gapCount = 0;

  const mappedRisks = risks.map(risk => {
    const crosswalkEntry = CROSSWALK_DATA.find(c => c.riskId === risk.id);
    const mapping = crosswalkEntry?.mappings[activeFramework.id];
    const override = overrides[`${risk.id}_${activeFramework.id}`];
    const effectiveCoverage: CoverageStatus = override?.customCoverage || mapping?.coverage || 'GAP';

    if (effectiveCoverage === 'FULL') fullCount++;
    else if (effectiveCoverage === 'PARTIAL') partialCount++;
    else if (effectiveCoverage === 'COMPENSATING') compensatingCount++;
    else if (effectiveCoverage === 'GAP') gapCount++;

    return {
      risk,
      mapping,
      effectiveCoverage
    };
  });

  const totalEvaluations = mappedRisks.length;
  const scorePercent = totalEvaluations > 0 
    ? Math.round(((fullCount * 1.0 + partialCount * 0.5 + compensatingCount * 0.4) / totalEvaluations) * 100) 
    : 0;

  const filteredMappedRisks = mappedRisks.filter(item => {
    if (coverageFilter === 'ALL') return true;
    return item.effectiveCoverage === coverageFilter;
  });

  return (
    <div className="space-y-6">
      
      {/* Standard-Auswahl-Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar border-b border-slate-200">
        {frameworks.map(fw => {
          const isSelected = fw.id === selectedFwId;
          return (
            <button
              key={fw.id}
              onClick={() => setSelectedFwId(fw.id)}
              className={`px-4 py-2.5 text-xs font-bold transition-all border-b-2 shrink-0 cursor-pointer ${
                isSelected
                  ? 'border-slate-900 text-slate-900 bg-white'
                  : 'border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              {fw.shortName}
            </button>
          );
        })}
      </div>

      {/* Detail-Header des aktiven Standards */}
      <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">{activeFramework.name}</h2>
              <span className="px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                {activeFramework.version}
              </span>
              <span className="px-2 py-0.5 rounded text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200">
                {activeFramework.type}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600 max-w-3xl leading-relaxed">
              {activeFramework.description}
            </p>
          </div>

          <a
            href={activeFramework.officialUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 transition-all shrink-0 cursor-pointer self-start md:self-auto"
          >
            <span>Offizielle Dokumentation</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Kennzahlen & Abdeckungsbalken */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-3 border-t border-slate-100 text-center">
          <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[11px] text-slate-500 font-semibold block">Konformitätsgrad</span>
            <span className="text-xl font-extrabold text-slate-900">{scorePercent}%</span>
          </div>
          <div className="p-2.5 bg-emerald-50 rounded-lg border border-emerald-200">
            <span className="text-[11px] text-emerald-800 font-semibold block">Vollständig</span>
            <span className="text-xl font-extrabold text-emerald-700">{fullCount}</span>
          </div>
          <div className="p-2.5 bg-amber-50 rounded-lg border border-amber-200">
            <span className="text-[11px] text-amber-800 font-semibold block">Teilweise</span>
            <span className="text-xl font-extrabold text-amber-700">{partialCount}</span>
          </div>
          <div className="p-2.5 bg-blue-50 rounded-lg border border-blue-200">
            <span className="text-[11px] text-blue-800 font-semibold block">Kompensierend</span>
            <span className="text-xl font-extrabold text-blue-700">{compensatingCount}</span>
          </div>
          <div className="p-2.5 bg-rose-50 rounded-lg border border-rose-200 col-span-2 sm:col-span-1">
            <span className="text-[11px] text-rose-800 font-semibold block">Lücken (Gaps)</span>
            <span className="text-xl font-extrabold text-rose-700">{gapCount}</span>
          </div>
        </div>
      </div>

      {/* Filterleiste für Abdeckungsstatus */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-xs font-semibold text-slate-600 mr-1">Filtern nach:</span>
        {[
          { id: 'ALL', label: `Alle Bedrohungen (${mappedRisks.length})` },
          { id: 'FULL', label: `Vollständig (${fullCount})` },
          { id: 'PARTIAL', label: `Teilweise (${partialCount})` },
          { id: 'COMPENSATING', label: `Kompensierend (${compensatingCount})` },
          { id: 'GAP', label: `Lücken (${gapCount})` }
        ].map(btn => (
          <button
            key={btn.id}
            onClick={() => setCoverageFilter(btn.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              coverageFilter === btn.id
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Liste der gemappten Risiken */}
      <div className="space-y-3">
        {filteredMappedRisks.map(({ risk, mapping, effectiveCoverage }) => {
          const sBadge = getSeverityBadgeDetails(risk.severity);
          const cBadge = getCoverageBadgeDetails(effectiveCoverage);

          return (
            <div
              key={risk.id}
              className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs space-y-3 hover:border-slate-300 transition-all"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded font-mono font-bold text-xs bg-slate-900 text-white">
                    {risk.code}
                  </span>
                  <span className="font-bold text-sm text-slate-900">
                    {risk.title}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${sBadge.bg} ${sBadge.text} ${sBadge.border}`}>
                    {sBadge.label}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded text-xs font-bold border ${cBadge.bg} ${cBadge.border} ${cBadge.text}`}>
                    {cBadge.label}
                  </span>
                </div>
              </div>

              {mapping ? (
                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2 flex-wrap text-slate-600 font-mono">
                    <span className="font-semibold text-slate-800">Relevante Kontrollen:</span>
                    {mapping.controlIds.map((cid, i) => (
                      <span key={i} className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-bold text-slate-800">
                        {cid}
                      </span>
                    ))}
                    <span className="text-slate-500 truncate max-w-md">({mapping.controlTitles.join(', ')})</span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-700 leading-relaxed">
                    <span className="font-bold text-slate-900 block mb-0.5">Anforderung nach {activeFramework.shortName}:</span>
                    {mapping.requirementSummary}
                  </div>

                  <div className="flex items-start gap-2 p-2.5 bg-blue-50/40 rounded-lg border border-blue-200 text-slate-800">
                    <HelpCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-blue-950 block mb-0.5">Prüffrage im Compliance-Audit:</span>
                      {mapping.auditQuestion}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <button
                      onClick={() => onSelectCell(risk.id, activeFramework.id)}
                      className="text-xs font-semibold text-blue-700 hover:text-blue-900 flex items-center gap-1 cursor-pointer"
                    >
                      <span>Vollständige Kontrollanalyse ansehen</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onOpenAiAnalysis(risk, activeFramework, mapping)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 transition-all cursor-pointer"
                    >
                      <Compass className="w-3.5 h-3.5 text-slate-700" />
                      <span>Sanierungsleitfaden (Offline)</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-500 italic p-3 bg-slate-50 rounded-lg border border-slate-200">
                  Keine direkte Zuordnung für dieses Risiko in {activeFramework.shortName} vorhanden.
                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
};

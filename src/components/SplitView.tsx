import React, { useState } from 'react';
import { 
  Shield, 
  AlertTriangle, 
  ArrowRight, 
  CheckCircle2, 
  FileCheck2, 
  Layers, 
  HelpCircle,
  Wrench,
  Search,
  ExternalLink,
  ChevronRight,
  BookOpen,
  Compass
} from 'lucide-react';
import { Framework, GenAIRisk, UserOverridesMap, CoverageStatus } from '../types';
import { CROSSWALK_DATA } from '../data/crosswalkData';
import { getCoverageBadgeDetails, getSeverityBadgeDetails } from '../utils/crosswalkUtils';

interface SplitViewProps {
  frameworks: Framework[];
  risks: GenAIRisk[];
  overrides: UserOverridesMap;
  onSelectCell: (riskId: string, frameworkId: string) => void;
  onOpenAiAnalysis: (risk: GenAIRisk, fw: Framework, mapping: any) => void;
}

export const SplitView: React.FC<SplitViewProps> = ({
  frameworks,
  risks,
  overrides,
  onSelectCell,
  onOpenAiAnalysis
}) => {
  const [selectedRiskId, setSelectedRiskId] = useState<string>(risks[0]?.id || 'risk-prompt-injection');
  const [selectedFrameworkTab, setSelectedFrameworkTab] = useState<string>('all');

  const activeRisk = risks.find(r => r.id === selectedRiskId) || risks[0];
  const crosswalkEntry = CROSSWALK_DATA.find(c => c.riskId === activeRisk?.id);

  if (!activeRisk) {
    return (
      <div className="p-12 text-center text-slate-500 bg-white rounded-xl border border-slate-200">
        Keine Risiken entsprechen Ihren Filterkriterien. Bitte passen Sie die Filter an.
      </div>
    );
  }

  const sevBadge = getSeverityBadgeDetails(activeRisk.severity);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* Linke Spalte: Risikoliste (5 Spalten) */}
      <div className="lg:col-span-5 space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
            <Shield className="w-4 h-4 text-slate-800" />
            <span>KI-Bedrohungsvektoren ({risks.length})</span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">Klick zur Auswahl</span>
        </div>

        <div className="space-y-2 max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
          {risks.map(risk => {
            const isSelected = risk.id === selectedRiskId;
            const sBadge = getSeverityBadgeDetails(risk.severity);
            const userImplStatus = overrides[risk.id]?.implementationStatus || 'NOT_STARTED';

            // Berechne Lücken für dieses Risiko
            const cEntry = CROSSWALK_DATA.find(c => c.riskId === risk.id);
            let gapCount = 0;
            if (cEntry) {
              frameworks.forEach(fw => {
                const m = cEntry.mappings[fw.id];
                const effCov = overrides[`${risk.id}_${fw.id}`]?.customCoverage || m?.coverage;
                if (effCov === 'GAP') gapCount++;
              });
            }

            return (
              <div
                key={risk.id}
                id={`split-risk-item-${risk.id}`}
                onClick={() => setSelectedRiskId(risk.id)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer text-left ${
                  isSelected
                    ? 'bg-blue-50/70 border-blue-400 shadow-xs ring-1 ring-blue-400'
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className={`px-2 py-0.5 rounded font-mono font-bold text-xs ${
                      isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-800 border border-slate-300'
                    }`}>
                      {risk.code}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${sBadge.bg} ${sBadge.text} ${sBadge.border}`}>
                      {sBadge.label}
                    </span>
                  </div>

                  {gapCount > 0 && (
                    <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                      <AlertTriangle className="w-3 h-3" />
                      {gapCount} {gapCount === 1 ? 'Lücke' : 'Lücken'}
                    </span>
                  )}
                </div>

                <div className="font-bold text-sm text-slate-900 line-clamp-1 mb-1">
                  {risk.title}
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {risk.shortDescription}
                </p>

                <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="truncate max-w-[200px]">{risk.category}</span>
                  {userImplStatus !== 'NOT_STARTED' && (
                    <span className="font-semibold text-slate-700">
                      Status: {userImplStatus === 'IMPLEMENTED' ? 'Implementiert' : userImplStatus === 'IN_PROGRESS' ? 'In Bearbeitung' : 'Akzeptiert'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Rechte Spalte: Detaillierte Kontrollen & Framework-Mappings (7 Spalten) */}
      <div className="lg:col-span-7 space-y-4">
        
        {/* Aktiver Risiko-Header */}
        <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md font-mono font-bold text-sm bg-slate-900 text-white">
                {activeRisk.code}
              </span>
              <span className={`px-2.5 py-0.5 rounded text-xs font-semibold border ${sevBadge.bg} ${sevBadge.text} ${sevBadge.border}`}>
                {sevBadge.label}
              </span>
              <span className="text-xs text-slate-500 font-medium px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
                {activeRisk.category}
              </span>
            </div>

            {activeRisk.owaspReference && (
              <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded border border-slate-200">
                {activeRisk.owaspReference}
              </span>
            )}
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              {activeRisk.title}
            </h2>
            <p className="mt-1.5 text-xs text-slate-700 leading-relaxed">
              {activeRisk.shortDescription}
            </p>
          </div>

          {/* Technischer Mechanismus & Angriffsszenario */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-900 block mb-1">Technischer Wirkungsmechanismus:</span>
              <p className="text-slate-600 leading-relaxed">{activeRisk.technicalMechanism}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-900 block mb-1">Typisches Angriffsszenario:</span>
              <p className="text-slate-600 leading-relaxed">{activeRisk.attackScenario}</p>
            </div>
          </div>

          {/* Primäre Schutzmaßnahmen */}
          <div className="pt-2">
            <span className="text-xs font-bold text-slate-900 block mb-2">Empfohlene primäre Schutzmaßnahmen (Defense-in-Depth):</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {activeRisk.primaryDefenses.map((defense, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-700 bg-slate-50 p-2 rounded border border-slate-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{defense}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Framework-Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => setSelectedFrameworkTab('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all shrink-0 cursor-pointer ${
              selectedFrameworkTab === 'all'
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Alle Standards ({frameworks.length})
          </button>
          {frameworks.map(fw => {
            const isTabActive = selectedFrameworkTab === fw.id;
            const mapping = crosswalkEntry?.mappings[fw.id];
            const effCov = overrides[`${activeRisk.id}_${fw.id}`]?.customCoverage || mapping?.coverage || 'GAP';
            const badge = getCoverageBadgeDetails(effCov);

            return (
              <button
                key={fw.id}
                onClick={() => setSelectedFrameworkTab(fw.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all shrink-0 cursor-pointer ${
                  isTabActive
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span>{fw.shortName}</span>
                <span className={`w-2 h-2 rounded-full ${badge.dot}`} />
              </button>
            );
          })}
        </div>

        {/* Mappings-Liste für das aktive Risiko */}
        <div className="space-y-3">
          {frameworks
            .filter(fw => selectedFrameworkTab === 'all' || selectedFrameworkTab === fw.id)
            .map(fw => {
              const mapping = crosswalkEntry?.mappings[fw.id];
              if (!mapping) return null;

              const override = overrides[`${activeRisk.id}_${fw.id}`];
              const effectiveCoverage: CoverageStatus = override?.customCoverage || mapping.coverage;
              const badge = getCoverageBadgeDetails(effectiveCoverage);

              return (
                <div
                  key={fw.id}
                  id={`mapping-card-${activeRisk.id}-${fw.id}`}
                  className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs space-y-3"
                >
                  {/* Standard-Kopf */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{fw.name}</span>
                      <span className="text-xs text-slate-500 font-mono">({fw.version})</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded text-xs font-bold border flex items-center gap-1.5 ${badge.bg} ${badge.border} ${badge.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                        {badge.label}
                      </span>
                    </div>
                  </div>

                  {/* Kontroll-Klauseln & Titel */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-slate-500">Zugeordnete Kontroll-Klauseln:</span>
                      {mapping.controlIds.map((cid, i) => (
                        <span key={i} className="px-2 py-0.5 rounded font-mono font-bold text-xs bg-slate-100 text-slate-800 border border-slate-300">
                          {cid}
                        </span>
                      ))}
                    </div>
                    <div className="text-xs font-medium text-slate-800">
                      {mapping.controlTitles.join(' • ')}
                    </div>
                  </div>

                  {/* Anforderungs-Zusammenfassung */}
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700 leading-relaxed">
                    <span className="font-bold text-slate-900 block mb-0.5">Vorgeschriebene Anforderung:</span>
                    {mapping.requirementSummary}
                  </div>

                  {/* Audit-Prüffrage */}
                  <div className="flex items-start gap-2 p-2.5 bg-blue-50/50 rounded-lg border border-blue-200 text-xs text-slate-800">
                    <HelpCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-blue-950 block mb-0.5">Audit-Prüffrage für Nachweisführung:</span>
                      {mapping.auditQuestion}
                    </div>
                  </div>

                  {/* Lückenbegründung (falls vorhanden) */}
                  {mapping.gapExplanation && (
                    <div className="p-2.5 bg-rose-50 rounded-lg border border-rose-200 text-xs text-rose-900">
                      <span className="font-bold block mb-0.5">Identifizierte Lücke im Standard:</span>
                      {mapping.gapExplanation}
                    </div>
                  )}

                  {/* Aktionen: Detail-Prüfung & Audit-Berater */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <button
                      onClick={() => onSelectCell(activeRisk.id, fw.id)}
                      className="text-xs font-semibold text-blue-700 hover:text-blue-900 flex items-center gap-1 cursor-pointer"
                    >
                      <span>Vollständige Klauseldetails & Audit-Notizen</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onOpenAiAnalysis(activeRisk, fw, mapping)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 transition-all cursor-pointer"
                    >
                      <Compass className="w-3.5 h-3.5 text-slate-700" />
                      <span>Sanierungsleitfaden (Offline)</span>
                    </button>
                  </div>
                </div>
              );
            })}
        </div>

      </div>

    </div>
  );
};

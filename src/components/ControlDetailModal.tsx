import React, { useState } from 'react';
import { 
  X, 
  ShieldAlert, 
  Layers, 
  HelpCircle, 
  Wrench, 
  AlertTriangle, 
  CheckCircle2, 
  FileText, 
  ExternalLink,
  Save,
  Check,
  Compass
} from 'lucide-react';
import { Framework, GenAIRisk, UserOverridesMap, CoverageStatus, ImplementationStatus } from '../types';
import { CROSSWALK_DATA } from '../data/crosswalkData';
import { getCoverageBadgeDetails, getSeverityBadgeDetails } from '../utils/crosswalkUtils';

interface ControlDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  risk: GenAIRisk | null;
  framework: Framework | null;
  allFrameworks: Framework[];
  overrides: UserOverridesMap;
  onSaveOverride: (key: string, data: any) => void;
  onOpenAiAnalysis: (risk: GenAIRisk, fw: Framework, mapping: any) => void;
}

export const ControlDetailModal: React.FC<ControlDetailModalProps> = ({
  isOpen,
  onClose,
  risk,
  framework,
  allFrameworks,
  overrides,
  onSaveOverride,
  onOpenAiAnalysis
}) => {
  // Ausgewählter Standard im Modal
  const [activeFwId, setActiveFwId] = useState<string>(framework?.id || allFrameworks[0]?.id || 'eu-ai-act');
  const [savedToast, setSavedToast] = useState(false);

  const overrideKey = risk ? `${risk.id}_${activeFwId}` : '';
  const userOverride = overrides[overrideKey];
  const riskOverride = risk ? overrides[risk.id] : undefined;

  // Lokale Zustände für Audit-Anpassungen
  const [implStatus, setImplStatus] = useState<ImplementationStatus>(
    riskOverride?.implementationStatus || 'NOT_STARTED'
  );
  const [customCoverage, setCustomCoverage] = useState<CoverageStatus>(
    userOverride?.customCoverage || 'GAP'
  );
  const [userNotes, setUserNotes] = useState<string>(
    userOverride?.userNotes || riskOverride?.userNotes || ''
  );

  if (!isOpen || !risk) return null;

  const activeFw = allFrameworks.find(f => f.id === activeFwId) || allFrameworks[0];
  const crosswalkEntry = CROSSWALK_DATA.find(c => c.riskId === risk.id);
  const mapping = crosswalkEntry?.mappings[activeFw.id];

  const handleSave = () => {
    // Speichere Status auf Risiko-Ebene
    onSaveOverride(risk.id, {
      ...riskOverride,
      implementationStatus: implStatus,
      userNotes
    });

    // Speichere Override auf Zell-Ebene
    onSaveOverride(overrideKey, {
      ...userOverride,
      customCoverage,
      userNotes
    });

    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const sBadge = getSeverityBadgeDetails(risk.severity);
  const cBadge = getCoverageBadgeDetails(customCoverage);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div 
        id="control-detail-modal"
        className="relative w-full max-w-4xl bg-white border border-slate-200 rounded-2xl shadow-2xl my-8 overflow-hidden text-slate-900"
      >
        
        {/* Modal-Kopfzeile */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded font-mono font-bold text-xs bg-slate-900 text-white">
                {risk.code}
              </span>
              <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${sBadge.bg} ${sBadge.text} ${sBadge.border}`}>
                {sBadge.label}
              </span>
              <span className="text-xs text-slate-500 font-medium px-2 py-0.5 bg-white rounded border border-slate-200">
                {risk.category}
              </span>
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              {risk.title}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal-Inhalt */}
        <div className="p-6 space-y-6 max-h-[calc(85vh-140px)] overflow-y-auto">
          
          {/* Risiko-Kurzbeschreibung & Abwehr */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <p className="text-xs text-slate-700 leading-relaxed">
              {risk.shortDescription}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-200">
              <div>
                <span className="font-bold text-slate-900 block mb-0.5">Technischer Mechanismus:</span>
                <span className="text-slate-600">{risk.technicalMechanism}</span>
              </div>
              <div>
                <span className="font-bold text-slate-900 block mb-0.5">Angriffsszenario:</span>
                <span className="text-slate-600">{risk.attackScenario}</span>
              </div>
            </div>
          </div>

          {/* Standard-Umschalter */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Compliance-Standard wählen:
              </span>
              <a
                href={activeFw.officialUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-slate-600 hover:text-slate-900 flex items-center gap-1"
              >
                <span>{activeFw.name} öffnen</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {allFrameworks.map(fw => {
                const isSelected = fw.id === activeFwId;
                const m = crosswalkEntry?.mappings[fw.id];
                const cov = overrides[`${risk.id}_${fw.id}`]?.customCoverage || m?.coverage || 'GAP';
                const b = getCoverageBadgeDetails(cov);

                return (
                  <button
                    key={fw.id}
                    onClick={() => setActiveFwId(fw.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>{fw.shortName}</span>
                    <span className={`w-2 h-2 rounded-full ${b.dot}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mapping-Details für den gewählten Standard */}
          {mapping ? (
            <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs space-y-4">
              
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500">Zugeordnete Kontroll-Klauseln:</span>
                  {mapping.controlIds.map((cid, i) => (
                    <span key={i} className="px-2 py-0.5 rounded font-mono font-bold text-xs bg-slate-100 text-slate-900 border border-slate-300">
                      {cid}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">Abdeckungsgrad:</span>
                  <span className={`px-2.5 py-0.5 rounded text-xs font-bold border ${cBadge.bg} ${cBadge.border} ${cBadge.text}`}>
                    {cBadge.label}
                  </span>
                </div>
              </div>

              {/* Klauseltitel */}
              <div className="text-xs font-semibold text-slate-800">
                {mapping.controlTitles.join(' • ')}
              </div>

              {/* Anforderung */}
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700 leading-relaxed">
                <span className="font-bold text-slate-900 block mb-0.5">Konkrete Anforderung:</span>
                {mapping.requirementSummary}
              </div>

              {/* Audit Prüffrage */}
              <div className="p-3 bg-blue-50/50 rounded-lg border border-blue-200 text-xs text-slate-800 flex items-start gap-2">
                <HelpCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-blue-950 block mb-0.5">Audit-Prüffrage:</span>
                  {mapping.auditQuestion}
                </div>
              </div>

              {/* Sanierungsmaßnahme */}
              <div className="p-3 bg-emerald-50/50 rounded-lg border border-emerald-200 text-xs text-slate-800 flex items-start gap-2">
                <Wrench className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-emerald-950 block mb-0.5">Empfohlene technische Maßnahme:</span>
                  {mapping.recommendedMitigation}
                </div>
              </div>

              {/* Lückenbegründung (falls vorhanden) */}
              {mapping.gapExplanation && (
                <div className="p-3 bg-rose-50 rounded-lg border border-rose-200 text-xs text-rose-900">
                  <span className="font-bold block mb-0.5">Standard-Defizit / Compliance Gap:</span>
                  {mapping.gapExplanation}
                </div>
              )}

            </div>
          ) : (
            <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
              In {activeFw.shortName} ist keine explizite Kontrollklausel für dieses Risiko definiert.
            </div>
          )}

          {/* Audit-Bewertung & Eigene Notizen */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Audit-Dokumentation & Nachweisführung anpassen
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {/* Interner Umsetzungsstatus */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Umsetzungsstatus im Unternehmen:
                </label>
                <select
                  value={implStatus}
                  onChange={(e) => setImplStatus(e.target.value as ImplementationStatus)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-medium text-slate-800 focus:ring-2 focus:ring-slate-900"
                >
                  <option value="NOT_STARTED">Nicht begonnen</option>
                  <option value="IN_PROGRESS">In Bearbeitung</option>
                  <option value="IMPLEMENTED">Vollständig implementiert</option>
                  <option value="RISK_ACCEPTED">Risiko formal akzeptiert</option>
                </select>
              </div>

              {/* Eigene Einstufung der Abdeckung */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Eigene Einstufung (Override für {activeFw.shortName}):
                </label>
                <select
                  value={customCoverage}
                  onChange={(e) => setCustomCoverage(e.target.value as CoverageStatus)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-medium text-slate-800 focus:ring-2 focus:ring-slate-900"
                >
                  <option value="FULL">Vollständig abgedeckt</option>
                  <option value="PARTIAL">Teilweise abgedeckt</option>
                  <option value="COMPENSATING">Kompensierende Kontrolle vorhanden</option>
                  <option value="GAP">Sicherheitslücke / Nicht erfüllt</option>
                </select>
              </div>
            </div>

            {/* Notizen / Nachweise */}
            <div className="text-xs">
              <label className="font-bold text-slate-700 block mb-1">
                Audit-Notizen, Nachweisdokumente & Begründung:
              </label>
              <textarea
                value={userNotes}
                onChange={(e) => setUserNotes(e.target.value)}
                placeholder="Tragen Sie hier interne Richtlinien-Links, Ticket-Referenzen oder Kompensationsbegründungen für Auditoren ein..."
                rows={3}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
              />
            </div>
          </div>

        </div>

        {/* Modal-Fußzeile */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <button
            onClick={() => {
              if (mapping) onOpenAiAnalysis(risk, activeFw, mapping);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 shadow-2xs transition-all cursor-pointer"
          >
            <Compass className="w-4 h-4 text-slate-700" />
            <span>Sanierungsleitfaden (Offline)</span>
          </button>

          <div className="flex items-center gap-2">
            {savedToast && (
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                <Check className="w-3.5 h-3.5" />
                Gespeichert!
              </span>
            )}
            
            <button
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-100 transition-all cursor-pointer"
            >
              Schließen
            </button>

            <button
              id="modal-save-changes-btn"
              onClick={handleSave}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 shadow-xs transition-all cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Änderungen speichern</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

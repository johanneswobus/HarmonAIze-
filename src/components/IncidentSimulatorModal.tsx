import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  AlertOctagon, 
  ShieldAlert, 
  Clock, 
  FileText, 
  Download, 
  CheckCircle2, 
  AlertTriangle, 
  Zap, 
  Send, 
  Play, 
  CheckSquare, 
  Square,
  Building,
  ArrowRight,
  Sparkles,
  RefreshCw,
  Cpu,
  Layers,
  Lock,
  Printer,
  Edit3
} from 'lucide-react';
import { AiIncidentScenario, IncidentNotificationReport, AIProjectManifest } from '../types';
import { INCIDENT_DRILL_SCENARIOS } from '../data/incidentScenarios';

interface IncidentSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProject: AIProjectManifest | null;
}

export const IncidentSimulatorModal: React.FC<IncidentSimulatorModalProps> = ({
  isOpen,
  onClose,
  currentProject
}) => {
  const [scenarios] = useState<AiIncidentScenario[]>(INCIDENT_DRILL_SCENARIOS);
  
  // Choose default scenario matching the current project
  const initialScenario = useMemo(() => {
    if (!currentProject) return scenarios[0];
    if (currentProject.category === 'BIOMETRIC_VISION' || currentProject.id === 'proj-dnid-rppg') {
      return scenarios.find(s => s.id === 'inc_dnid_rppg_spectral_spoof') || scenarios[0];
    }
    if (currentProject.category === 'CUSTOMER_SUPPORT_AGENT' || currentProject.technicalSpecs.usesMcpServers) {
      return scenarios.find(s => s.id === 'inc_agent_tool_injection') || scenarios[0];
    }
    if (currentProject.category === 'CREDIT_RISK_EVALUATION' || currentProject.id === 'proj-finscore-credit') {
      return scenarios.find(s => s.id === 'inc_decision_drift_credit') || scenarios[0];
    }
    if (currentProject.category === 'INTERNAL_KNOWLEDGE_ASSISTANT' || currentProject.technicalSpecs.usesVectorDatabase) {
      return scenarios.find(s => s.id === 'inc_rag_pii_leakage') || scenarios[0];
    }
    if (currentProject.category === 'SYNTHETIC_MEDIA_DETECTOR') {
      return scenarios.find(s => s.id === 'inc_deepfake_zero_day_bypass') || scenarios[0];
    }
    if (currentProject.category === 'MEDICAL_DEVICE_AI') {
      return scenarios.find(s => s.id === 'inc_mediscan_false_negative_drift') || scenarios[0];
    }
    return scenarios[0];
  }, [currentProject, scenarios]);

  const [selectedScenario, setSelectedScenario] = useState<AiIncidentScenario>(initialScenario);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [isSimulatingDrill, setIsSimulatingDrill] = useState(false);
  const [activeContainmentState, setActiveContainmentState] = useState<Record<string, boolean>>({
    killswitch: false,
    wormFreeze: false,
    egressQuarantine: false,
    hitlForced: false
  });
  const [generatedReport, setGeneratedReport] = useState<IncidentNotificationReport | null>(null);

  // Editable form fields
  const [customAuthority, setCustomAuthority] = useState('Bundesnetzagentur / EU AI Office (Art. 73 EU AI Act)');
  const [customAffectedCount, setCustomAffectedCount] = useState('Geschätzt ~1.400 betroffene Nutzer / Verifikationsvorgänge');
  const [customRightsImpact, setCustomRightsImpact] = useState('Beeinträchtigung von Datenschutz (Art. 8 Charta), informationeller Selbstbestimmung und Diskriminierungsfreiheit (Art. 21).');

  // Update selected scenario when current project changes
  useEffect(() => {
    if (initialScenario) {
      setSelectedScenario(initialScenario);
    }
  }, [initialScenario]);

  if (!isOpen) return null;

  const toggleCheck = (idx: number) => {
    const key = `${selectedScenario.id}_${idx}`;
    setCheckedSteps(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleContainmentAction = (actionKey: string) => {
    setActiveContainmentState(prev => ({ ...prev, [actionKey]: !prev[actionKey] }));
  };

  const handleRunSimulation = () => {
    setIsSimulatingDrill(true);
    setCheckedSteps({});
    setTimeout(() => {
      setIsSimulatingDrill(false);
      const projName = currentProject?.name || currentProject?.projectName || 'DNID - Remote Photoplethysmographie (rPPG) Biometrische Liveness- & Anti-Deepfake-Verifikation';
      
      const report: IncidentNotificationReport = {
        reportId: `INC-EUAI-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        incidentTimestamp: new Date().toISOString(),
        reportingDate: new Date().toLocaleDateString('de-DE'),
        systemName: projName,
        systemProvider: 'AI System Operator GmbH / European Biometrics Lab',
        notifiedAuthority: customAuthority,
        incidentDescription: selectedScenario.scenarioDescription,
        affectedPersonsCount: customAffectedCount,
        fundamentalRightsImpact: customRightsImpact,
        correctiveActionsTaken: selectedScenario.containmentChecklist,
        status: 'DRAFT'
      };
      setGeneratedReport(report);
      // Mark all containment steps checked in drill
      const allChecked: Record<string, boolean> = {};
      selectedScenario.containmentChecklist.forEach((_, idx) => {
        allChecked[`${selectedScenario.id}_${idx}`] = true;
      });
      setCheckedSteps(allChecked);
      setActiveContainmentState({
        killswitch: true,
        wormFreeze: true,
        egressQuarantine: true,
        hitlForced: true
      });
    }, 650);
  };

  const handleExportReportMd = () => {
    const projName = currentProject?.name || currentProject?.projectName || 'DNID - Remote Photoplethysmographie (rPPG) Biometrische Liveness- & Anti-Deepfake-Verifikation';
    const reportId = generatedReport?.reportId || `INC-EUAI-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const repDate = generatedReport?.reportingDate || new Date().toLocaleDateString('de-DE');

    let md = `# 🚨 FORMULAR ZUR MELDUNG SCHWERER VORFÄLLE (EU AI ACT ART. 73)\n\n`;
    md += `**Meldungs-ID:** ${reportId}\n`;
    md += `**Datum der Meldung:** ${repDate}\n`;
    md += `**Betroffenes KI-System:** ${projName}\n`;
    md += `**Zuständige Aufsichtsbehörde:** ${customAuthority}\n`;
    md += `**Gesetzliche Meldefrist:** Binnen ${selectedScenario.mandatoryReportingDeadlineHours} Stunden\n\n`;
    md += `## 1. Vorfallsbeschreibung\n${selectedScenario.scenarioDescription}\n\n`;
    md += `## 2. Ursachenanalyse (Root Cause)\n${selectedScenario.rootCause}\n\n`;
    md += `## 3. Auswirkungen & Betroffene Grundrechte\n${customRightsImpact}\n\n`;
    md += `## 4. Unmittelbar eingeleitete Sofortmaßnahmen (Containment)\n`;
    selectedScenario.containmentChecklist.forEach(a => {
      md += `- [x] ${a}\n`;
    });
    md += `\n## 5. Nachhaltige Sanierungsmaßnahme\n${selectedScenario.remediationAction}\n\n`;
    md += `*Erstellt über Harmonize AI Incident Response Simulator (ISO/IEC 42001 / EU AI Act)*\n`;

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Behoerdenmeldung_${reportId}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const projName = currentProject?.name || currentProject?.projectName || 'DNID - Remote Photoplethysmographie (rPPG)';
    const reportId = generatedReport?.reportId || `INC-EUAI-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const payload = {
      schema: 'https://ec.europa.eu/ai-act/schemas/incident-notification-v1.json',
      incidentId: reportId,
      timestamp: new Date().toISOString(),
      system: {
        id: currentProject?.id || 'sys-default',
        name: projName,
        version: currentProject?.version || '1.0.0',
        category: currentProject?.category || 'BIOMETRIC_VISION',
        architecture: currentProject?.technicalSpecs.modelArchitecture || '3D Spatial-Temporal Transformer'
      },
      authority: customAuthority,
      deadlineHours: selectedScenario.mandatoryReportingDeadlineHours,
      scenario: {
        title: selectedScenario.title,
        category: selectedScenario.category,
        severity: selectedScenario.severity,
        description: selectedScenario.scenarioDescription,
        rootCause: selectedScenario.rootCause,
        affectedClauses: selectedScenario.affectedClauses
      },
      impact: {
        affectedPersons: customAffectedCount,
        fundamentalRights: customRightsImpact
      },
      containment: {
        executedActions: selectedScenario.containmentChecklist,
        containmentState: activeContainmentState
      },
      longTermRemediation: selectedScenario.remediationAction
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Incident_Payload_${reportId}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-6xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        
        {/* Header */}
        <div className="p-5 sm:p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
              <AlertOctagon className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-black tracking-tight">Incident-Response & Drift-Simulator</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-red-500/20 text-red-300 border border-red-500/30">
                  EU AI Act Art. 73 & ISO/IEC 42001 A.8.4
                </span>
                {currentProject && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1">
                    <Cpu className="w-3 h-3" />
                    <span>Aktiv: {currentProject.name.split('(')[0].trim()}</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Strukturierte Krisenübungen, Schwachstellen-Szenarien, WORM-Containment und behördliche 72-Stunden-Meldungen.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportReportMd}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-red-400" />
              <span>Art. 73 (.md)</span>
            </button>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* System & Architecture Banner */}
        {currentProject && (
          <div className="bg-slate-850 px-6 py-2.5 border-b border-slate-750 flex items-center justify-between text-xs text-slate-300 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-400">Verankertes System:</span>
              <span className="font-extrabold text-white">{currentProject.name}</span>
              <span className="px-2 py-0.5 rounded bg-slate-700 text-[10px] font-mono text-slate-300">
                v{currentProject.version}
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-400">
              <span>Architektur: <strong className="text-slate-200">{currentProject.technicalSpecs.modelArchitecture.split('+')[0].trim()}</strong></span>
              <span>•</span>
              <span>Bereitstellung: <strong className="text-slate-200">{currentProject.deploymentModel}</strong></span>
            </div>
          </div>
        )}

        {/* Content: 2 Columns */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 bg-slate-50/50">
          
          {/* Left Column: Scenario Selector */}
          <div className="lg:col-span-5 p-4 sm:p-5 space-y-3 overflow-y-auto max-h-[60vh] lg:max-h-[66vh]">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-black text-slate-500 uppercase tracking-wider">
                Vorfalls- & Drift-Szenarien ({scenarios.length})
              </span>
              <span className="text-[11px] font-bold text-slate-400">Wähle Schablone</span>
            </div>

            {scenarios.map(s => {
              const isSelected = selectedScenario.id === s.id;
              const isSystemMatch = currentProject && (
                (currentProject.category === 'BIOMETRIC_VISION' && s.id === 'inc_dnid_rppg_spectral_spoof') ||
                (currentProject.category === 'CUSTOMER_SUPPORT_AGENT' && s.id === 'inc_agent_tool_injection') ||
                (currentProject.category === 'CREDIT_RISK_EVALUATION' && s.id === 'inc_decision_drift_credit') ||
                (currentProject.category === 'INTERNAL_KNOWLEDGE_ASSISTANT' && s.id === 'inc_rag_pii_leakage') ||
                (currentProject.category === 'SYNTHETIC_MEDIA_DETECTOR' && s.id === 'inc_deepfake_zero_day_bypass') ||
                (currentProject.category === 'MEDICAL_DEVICE_AI' && s.id === 'inc_mediscan_false_negative_drift')
              );

              return (
                <div
                  key={s.id}
                  onClick={() => {
                    setSelectedScenario(s);
                    setGeneratedReport(null);
                  }}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-red-50/90 border-red-400 shadow-sm ring-1 ring-red-400'
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      {isSystemMatch && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-black uppercase bg-blue-100 text-blue-800 border border-blue-200 mb-1">
                          <Cpu className="w-2.5 h-2.5" />
                          System-Passend
                        </span>
                      )}
                      <h4 className="font-black text-xs text-slate-900 leading-snug">
                        {s.title}
                      </h4>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-black bg-red-100 text-red-800 border border-red-200 shrink-0">
                      {s.mandatoryReportingDeadlineHours}h Frist
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                    {s.scenarioDescription}
                  </p>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-100">
                    <span className="font-bold text-red-700">Kategorie: {s.category}</span>
                    <span>{s.affectedClauses.length} Klauseln / Normen</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Active Scenario Simulation & Reporting */}
          <div className="lg:col-span-7 p-5 sm:p-6 overflow-y-auto max-h-[60vh] lg:max-h-[66vh] bg-white space-y-6">
            
            {/* Scenario Header */}
            <div className="space-y-2 pb-4 border-b border-slate-200">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-red-100 text-red-800 border border-red-200">
                    Schweregrad: {selectedScenario.severity}
                  </span>
                  <span className="text-xs font-bold text-slate-500">
                    Gesetzliche Meldefrist: <strong className="text-red-700">{selectedScenario.mandatoryReportingDeadlineHours} Stunden</strong>
                  </span>
                </div>
                <button
                  onClick={handleRunSimulation}
                  disabled={isSimulatingDrill}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                  <span>{isSimulatingDrill ? 'Drill läuft...' : '🚨 Krisenübung starten'}</span>
                </button>
              </div>

              <h3 className="text-base font-black text-slate-900 leading-snug">
                {selectedScenario.title}
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed font-medium bg-slate-50 p-3 rounded-xl border border-slate-200">
                {selectedScenario.scenarioDescription}
              </p>
            </div>

            {/* Root Cause & Affected Clauses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Ursachenanalyse (Root Cause)</span>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {selectedScenario.rootCause}
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Verletzte Normen & Artikel</span>
                <ul className="text-xs text-slate-700 space-y-1">
                  {selectedScenario.affectedClauses.map((c, idx) => (
                    <li key={idx} className="flex items-center gap-1.5 font-bold text-red-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0"></span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Live Emergency Containment Switches */}
            <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-black uppercase tracking-wider">
                    Echtzeit-Notfall-Schutzschalter (Active Containment)
                  </span>
                </div>
                <span className="text-[10px] text-slate-400">Direkt schaltbar</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  onClick={() => toggleContainmentAction('killswitch')}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    activeContainmentState.killswitch
                      ? 'bg-red-950/80 border-red-500 text-red-200'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="text-[10px] font-black uppercase">Emergency Killswitch</div>
                  <div className="text-[11px] font-bold mt-0.5">
                    {activeContainmentState.killswitch ? '🔴 AKTIV (Tool gesperrt)' : '⚪ Inaktiv'}
                  </div>
                </button>

                <button
                  onClick={() => toggleContainmentAction('wormFreeze')}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    activeContainmentState.wormFreeze
                      ? 'bg-blue-950/80 border-blue-500 text-blue-200'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="text-[10px] font-black uppercase">WORM-Log Freeze</div>
                  <div className="text-[11px] font-bold mt-0.5">
                    {activeContainmentState.wormFreeze ? '🔒 48h Logs versiegelt' : '⚪ Offen'}
                  </div>
                </button>

                <button
                  onClick={() => toggleContainmentAction('egressQuarantine')}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    activeContainmentState.egressQuarantine
                      ? 'bg-amber-950/80 border-amber-500 text-amber-200'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="text-[10px] font-black uppercase">Egress Firewall</div>
                  <div className="text-[11px] font-bold mt-0.5">
                    {activeContainmentState.egressQuarantine ? '🛡️ Quarantäne Whitelist' : '⚪ Standard'}
                  </div>
                </button>

                <button
                  onClick={() => toggleContainmentAction('hitlForced')}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    activeContainmentState.hitlForced
                      ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="text-[10px] font-black uppercase">100% HITL Fallback</div>
                  <div className="text-[11px] font-bold mt-0.5">
                    {activeContainmentState.hitlForced ? '👥 4-Augen-Zwang' : '⚪ Auto-Modus'}
                  </div>
                </button>
              </div>
            </div>

            {/* Interactive Containment Checklist */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-900">
                  Sofortige Containment-Checkliste (Schadenseindämmung):
                </span>
                <span className="text-[11px] font-bold text-emerald-600">
                  {selectedScenario.containmentChecklist.filter((_, idx) => checkedSteps[`${selectedScenario.id}_${idx}`]).length} von {selectedScenario.containmentChecklist.length} ausgeführt
                </span>
              </div>

              <div className="space-y-2">
                {selectedScenario.containmentChecklist.map((step, idx) => {
                  const isChecked = !!checkedSteps[`${selectedScenario.id}_${idx}`];
                  return (
                    <div
                      key={idx}
                      onClick={() => toggleCheck(idx)}
                      className={`p-3 rounded-xl border flex items-start gap-3 transition-all cursor-pointer ${
                        isChecked 
                          ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950' 
                          : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                      }`}
                    >
                      {isChecked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <span className={`text-xs font-semibold leading-relaxed ${isChecked ? 'line-through text-emerald-800' : ''}`}>
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sustainable Remediation Box */}
            <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl space-y-1.5">
              <span className="text-[10px] font-black text-emerald-900 uppercase tracking-wider block">
                Nachhaltige Sanierungsmaßnahme (Long-term Remediation)
              </span>
              <p className="text-xs text-emerald-950 font-medium leading-relaxed">
                {selectedScenario.remediationAction}
              </p>
            </div>

            {/* Official Notification Form Live Form */}
            <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-red-400" />
                  <span className="font-black text-xs">Offizielle Behördenmeldung (Art. 73 EU AI Act Formular)</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  {generatedReport?.reportId || 'ENTWURF-V1'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Zuständige Aufsichtsbehörde:</label>
                  <input
                    type="text"
                    value={customAuthority}
                    onChange={e => setCustomAuthority(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-white font-medium focus:outline-none focus:border-red-400 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Betroffene Personen / Datensätze:</label>
                  <input
                    type="text"
                    value={customAffectedCount}
                    onChange={e => setCustomAffectedCount(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-white font-medium focus:outline-none focus:border-red-400 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <label className="text-[10px] font-bold text-slate-400 uppercase block">Auswirkungen auf Grundrechte & Schutzgüter:</label>
                <textarea
                  value={customRightsImpact}
                  onChange={e => setCustomRightsImpact(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-white font-medium focus:outline-none focus:border-red-400 text-xs"
                />
              </div>

              <div className="pt-2 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleExportReportMd}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Meldung exportieren (.md)</span>
                  </button>

                  <button
                    onClick={handleExportJson}
                    className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-blue-400" />
                    <span>JSON-Payload</span>
                  </button>
                </div>

                <span className="text-[10px] text-slate-400 font-mono">
                  Binnen {selectedScenario.mandatoryReportingDeadlineHours}h an Bundesnetzagentur / EU AI Office
                </span>
              </div>
            </div>

          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Regulatorische Notfall-Protokolle nach EU AI Act (Art. 73) & ISO/IEC 42001 A.8.4
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            Schließen
          </button>
        </div>

      </div>
    </div>
  );
};


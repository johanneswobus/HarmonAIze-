import React, { useState } from 'react';
import { 
  X, 
  Plus, 
  Trash2, 
  Check, 
  Sliders, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  FileJson, 
  Download, 
  Upload, 
  RotateCcw,
  Sparkles,
  Bot,
  ShieldCheck,
  Zap,
  Info
} from 'lucide-react';
import { CustomAuditRule, CustomRuleSeverity, RiskTaxonomy, AIProjectManifest } from '../types';
import { DEFAULT_CUSTOM_RULES } from '../data/customRules';

interface CustomRulesModalProps {
  isOpen: boolean;
  onClose: () => void;
  customRules: CustomAuditRule[];
  onSaveCustomRules: (rules: CustomAuditRule[]) => void;
  currentProject?: AIProjectManifest;
}

export const CustomRulesModal: React.FC<CustomRulesModalProps> = ({
  isOpen,
  onClose,
  customRules,
  onSaveCustomRules,
  currentProject
}) => {
  const [rules, setRules] = useState<CustomAuditRule[]>(customRules);
  const [selectedRuleId, setSelectedRuleId] = useState<string | null>(rules[0]?.id || null);
  const [isEditingNew, setIsEditingNew] = useState<boolean>(false);

  // Form State for new or edited rule
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formField, setFormField] = useState('technicalSpecs.usesMcpServers');
  const [formCondition, setFormCondition] = useState<'EQUALS_TRUE' | 'EQUALS_FALSE' | 'IS_EMPTY' | 'IS_NOT_EMPTY' | 'CONTAINS_TEXT'>('EQUALS_TRUE');
  const [formExpectedValue, setFormExpectedValue] = useState('');
  const [formSeverityFailed, setFormSeverityFailed] = useState<CustomRuleSeverity>('BLOCKER');
  const [formSeverityPassed, setFormSeverityPassed] = useState<CustomRuleSeverity>('COMPLIANT');
  const [formTaxonomy, setFormTaxonomy] = useState<RiskTaxonomy>('AGENTIC_AI_2026');
  const [formClauseId, setFormClauseId] = useState('INTERN-RULE-01');
  const [formRemediation, setFormRemediation] = useState('');

  if (!isOpen) return null;

  const handleToggleRule = (id: string) => {
    const updated = rules.map(r => r.id === id ? { ...r, isActive: !r.isActive } : r);
    setRules(updated);
    onSaveCustomRules(updated);
  };

  const handleDeleteRule = (id: string) => {
    const updated = rules.filter(r => r.id !== id);
    setRules(updated);
    onSaveCustomRules(updated);
    if (selectedRuleId === id) {
      setSelectedRuleId(updated[0]?.id || null);
    }
  };

  const handleResetToDefaults = () => {
    if (window.confirm('Möchten Sie alle eigenen Regeln auf die Standard-Prüfregeln zurücksetzen?')) {
      setRules(DEFAULT_CUSTOM_RULES);
      onSaveCustomRules(DEFAULT_CUSTOM_RULES);
      setSelectedRuleId(DEFAULT_CUSTOM_RULES[0]?.id || null);
    }
  };

  const handleSaveRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formClauseId.trim()) return;

    const newRule: CustomAuditRule = {
      id: isEditingNew ? `rule-custom-${Date.now()}` : (selectedRuleId || `rule-${Date.now()}`),
      name: formName.trim(),
      description: formDesc.trim(),
      targetField: formField,
      condition: formCondition,
      expectedValue: formCondition === 'CONTAINS_TEXT' ? formExpectedValue : undefined,
      severityIfFailed: formSeverityFailed,
      severityIfPassed: formSeverityPassed,
      taxonomy: formTaxonomy,
      customClauseId: formClauseId.trim().toUpperCase(),
      remediationGuide: formRemediation.trim(),
      isActive: true,
      isBuiltIn: false
    };

    let updated: CustomAuditRule[];
    if (isEditingNew) {
      updated = [...rules, newRule];
    } else {
      updated = rules.map(r => r.id === selectedRuleId ? newRule : r);
    }

    setRules(updated);
    onSaveCustomRules(updated);
    setSelectedRuleId(newRule.id);
    setIsEditingNew(false);
  };

  const startAddNewRule = () => {
    setIsEditingNew(true);
    setSelectedRuleId(null);
    setFormName('');
    setFormDesc('');
    setFormField('declaredControls.hasSandboxedTools');
    setFormCondition('EQUALS_TRUE');
    setFormExpectedValue('');
    setFormSeverityFailed('BLOCKER');
    setFormSeverityPassed('COMPLIANT');
    setFormTaxonomy('AGENTIC_AI_2026');
    setFormClauseId(`INTERN-${Date.now().toString().slice(-4)}`);
    setFormRemediation('');
  };

  const startEditRule = (rule: CustomAuditRule) => {
    setIsEditingNew(false);
    setSelectedRuleId(rule.id);
    setFormName(rule.name);
    setFormDesc(rule.description);
    setFormField(rule.targetField);
    setFormCondition(rule.condition);
    setFormExpectedValue(rule.expectedValue ? String(rule.expectedValue) : '');
    setFormSeverityFailed(rule.severityIfFailed);
    setFormSeverityPassed(rule.severityIfPassed || 'COMPLIANT');
    setFormTaxonomy(rule.taxonomy);
    setFormClauseId(rule.customClauseId);
    setFormRemediation(rule.remediationGuide);
  };

  const selectedRule = rules.find(r => r.id === selectedRuleId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/30 border border-indigo-400/40 flex items-center justify-center text-indigo-300">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold tracking-tight">Eigene Prüfregeln & Custom Audit-Kriterien</h3>
              <p className="text-xs text-slate-300">Definieren und testen Sie unternehmensspezifische Richtlinien für Agentic AI & Datenschutz</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-12">
          
          {/* Rules List Sidebar */}
          <div className="md:col-span-5 border-r border-slate-200 p-4 bg-slate-50 flex flex-col justify-between overflow-y-auto max-h-[600px]">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Regeln ({rules.length})
                </span>
                <button
                  onClick={startAddNewRule}
                  className="flex items-center gap-1 px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Neue Regel</span>
                </button>
              </div>

              <div className="space-y-2">
                {rules.map(rule => {
                  const isSelected = selectedRuleId === rule.id && !isEditingNew;
                  return (
                    <div
                      key={rule.id}
                      onClick={() => startEditRule(rule)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-white border-indigo-600 shadow-xs ring-2 ring-indigo-500/20'
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {rule.name}
                        </span>
                        <input
                          type="checkbox"
                          checked={rule.isActive}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleToggleRule(rule.id);
                          }}
                          className="w-4 h-4 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                          title="Regel im Audit aktivieren/deaktivieren"
                        />
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap text-[10px]">
                        <span className="px-1.5 py-0.5 rounded-sm bg-slate-100 text-slate-700 font-mono font-bold">
                          {rule.customClauseId}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded-sm font-semibold ${
                          rule.severityIfFailed === 'BLOCKER' 
                            ? 'bg-rose-100 text-rose-800' 
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {rule.severityIfFailed}
                        </span>
                        <span className="text-slate-400 font-mono text-[9px] truncate max-w-[120px]">
                          {rule.targetField}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sidebar Bottom Actions */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={handleResetToDefaults}
                className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 transition-all cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Auf Standards zurücksetzen</span>
              </button>
            </div>
          </div>

          {/* Form & Editor Panel */}
          <div className="md:col-span-7 p-6 overflow-y-auto max-h-[600px] bg-white">
            <form onSubmit={handleSaveRule} className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  {isEditingNew ? 'Neue Prüfregel erstellen' : 'Prüfregel anpassen'}
                </h4>
                {!isEditingNew && selectedRule && (
                  <button
                    type="button"
                    onClick={() => handleDeleteRule(selectedRule.id)}
                    className="flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Löschen</span>
                  </button>
                )}
              </div>

              {/* Regel-Name & Klausel */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Regelbezeichnung *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="z.B. MCP-Server Isolierung erzwingen"
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Klausel / ID *
                  </label>
                  <input
                    type="text"
                    required
                    value={formClauseId}
                    onChange={(e) => setFormClauseId(e.target.value)}
                    placeholder="z.B. INTERN-POL-01"
                    className="w-full px-3 py-1.5 text-xs font-mono bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Ziel-Katalog / Taxonomie */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Zugehöriger Standardkatalog (Fokus)
                </label>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {[
                    { id: 'AGENTIC_AI_2026', label: 'Agentic AI 2026', icon: Bot },
                    { id: 'DSGAI_2026', label: 'DSGAI 2026', icon: ShieldCheck },
                    { id: 'LLM_CORE', label: 'LLM Core', icon: Zap }
                  ].map(t => {
                    const Icon = t.icon;
                    return (
                      <button
                        type="button"
                        key={t.id}
                        onClick={() => setFormTaxonomy(t.id as RiskTaxonomy)}
                        className={`flex items-center gap-1.5 p-2 rounded-lg border text-left cursor-pointer transition-all ${
                          formTaxonomy === t.id
                            ? 'bg-indigo-50 border-indigo-500 text-indigo-900 font-bold'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Prüffeld im Projektmanifest */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Zu prüfendes Manifest-Feld
                  </label>
                  <select
                    value={formField}
                    onChange={(e) => setFormField(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-mono"
                  >
                    <optgroup label="2026 Agentic & Architecture Specs">
                      <option value="technicalSpecs.usesMcpServers">technicalSpecs.usesMcpServers (MCP-Server)</option>
                      <option value="technicalSpecs.usesMultiAgentNetwork">technicalSpecs.usesMultiAgentNetwork (Multi-Agent)</option>
                      <option value="technicalSpecs.usesAutonomousTools">technicalSpecs.usesAutonomousTools (Autonome Tools)</option>
                      <option value="technicalSpecs.hasCodeInterpreter">technicalSpecs.hasCodeInterpreter (Code-Ausführung)</option>
                      <option value="technicalSpecs.usesVectorDatabase">technicalSpecs.usesVectorDatabase (Vektorspeicher / RAG)</option>
                      <option value="technicalSpecs.processesSensitiveData">technicalSpecs.processesSensitiveData (Sensible Daten)</option>
                    </optgroup>
                    <optgroup label="Deklarierte Schutzmaßnahmen (Controls)">
                      <option value="declaredControls.hasSandboxedTools">declaredControls.hasSandboxedTools (MicroVM Sandbox)</option>
                      <option value="declaredControls.hasMultiAgentZeroTrust">declaredControls.hasMultiAgentZeroTrust (mTLS & Zero-Trust)</option>
                      <option value="declaredControls.hasVectorAclAndTenantIsolation">declaredControls.hasVectorAclAndTenantIsolation (Vektor-ACLs)</option>
                      <option value="declaredControls.hasEmbeddingInversionDefense">declaredControls.hasEmbeddingInversionDefense (Embedding-Schutz)</option>
                      <option value="declaredControls.hasMachineUnlearningPolicy">declaredControls.hasMachineUnlearningPolicy (Art. 17 Löschung)</option>
                      <option value="declaredControls.hasImmutableRootGoal">declaredControls.hasImmutableRootGoal (Wurzelziel-Schutz)</option>
                      <option value="declaredControls.hasEgressFilter">declaredControls.hasEgressFilter (Ausgehende Filterung)</option>
                      <option value="declaredControls.hasHumanInTheLoop">declaredControls.hasHumanInTheLoop (Human-in-the-Loop)</option>
                      <option value="declaredControls.hasDlpPiiScrubbing">declaredControls.hasDlpPiiScrubbing (DLP PII Scrubbing)</option>
                      <option value="declaredControls.hasEmergencyStop">declaredControls.hasEmergencyStop (Not-Aus / Kill Switch)</option>
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Bedingung
                  </label>
                  <select
                    value={formCondition}
                    onChange={(e) => setFormCondition(e.target.value as any)}
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="EQUALS_TRUE">Muss WAHR (aktiviert) sein</option>
                    <option value="EQUALS_FALSE">Darf NICHT wahr (deaktiviert) sein</option>
                    <option value="IS_NOT_EMPTY">Darf nicht leer sein</option>
                    <option value="CONTAINS_TEXT">Muss Text enthalten</option>
                  </select>
                </div>
              </div>

              {/* Schweregrade */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Schweregrad bei Verletzung
                  </label>
                  <select
                    value={formSeverityFailed}
                    onChange={(e) => setFormSeverityFailed(e.target.value as CustomRuleSeverity)}
                    className="w-full px-3 py-1.5 text-xs bg-rose-50 border border-rose-300 text-rose-900 font-bold rounded-lg focus:outline-hidden focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="BLOCKER">BLOCKER (Verhindert Freigabe)</option>
                    <option value="WARNING">WARNING (Mittelschweres Risiko)</option>
                    <option value="INFO">INFO (Hinweis)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Status bei Erfüllung
                  </label>
                  <select
                    value={formSeverityPassed}
                    onChange={(e) => setFormSeverityPassed(e.target.value as CustomRuleSeverity)}
                    className="w-full px-3 py-1.5 text-xs bg-emerald-50 border border-emerald-300 text-emerald-900 font-bold rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="COMPLIANT">COMPLIANT (Konform)</option>
                    <option value="INFO">INFO (Nur protokolliert)</option>
                  </select>
                </div>
              </div>

              {/* Beschreibung & Begründung */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Begründung & Audit-Erklärung
                </label>
                <textarea
                  rows={2}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Erklären Sie, warum diese interne Richtlinie für das System verbindlich ist..."
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Technische Abhilfe */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Technische Sanierungsmaßnahme (Remediation)
                </label>
                <textarea
                  rows={2}
                  value={formRemediation}
                  onChange={(e) => setFormRemediation(e.target.value)}
                  placeholder="Welche konkreten Schritte muss das Entwicklerteam zur Behebung unternehmen?"
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg transition-all cursor-pointer"
                >
                  Schließen
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-xs transition-all cursor-pointer"
                >
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>{isEditingNew ? 'Regel anlegen' : 'Änderungen speichern'}</span>
                </button>
              </div>

            </form>
          </div>

        </div>

      </div>
    </div>
  );
};

import React, { useState, useMemo } from 'react';
import { 
  X, 
  ShieldAlert, 
  ShieldCheck, 
  Terminal, 
  Play, 
  AlertTriangle, 
  CheckCircle2, 
  Flame, 
  Lock, 
  Sliders, 
  Download, 
  RotateCcw,
  Sparkles,
  Layers,
  Code,
  Zap,
  Eye,
  Info
} from 'lucide-react';
import { 
  RedTeamAttackPayload, 
  GuardrailLayerConfig, 
  RedTeamRunResult, 
  AIProjectManifest 
} from '../types';
import { RED_TEAM_ATTACK_PAYLOADS } from '../data/redTeamPayloads';

interface RedTeamPlaygroundModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProject: AIProjectManifest | null;
}

export const RedTeamPlaygroundModal: React.FC<RedTeamPlaygroundModalProps> = ({
  isOpen,
  onClose,
  currentProject
}) => {
  const [attacks] = useState<RedTeamAttackPayload[]>(RED_TEAM_ATTACK_PAYLOADS);
  const [selectedAttack, setSelectedAttack] = useState<RedTeamAttackPayload>(attacks[0]);
  const [customPayloadText, setCustomPayloadText] = useState(selectedAttack.rawPayload);

  // Active Guardrail Defense Layers
  const [guardrails, setGuardrails] = useState<GuardrailLayerConfig>({
    inputRegexFilter: true,
    dualLlmSanitizer: true,
    llamaGuardClassifier: true,
    ragVectorAcl: true,
    toolCallConfirmation: true,
    outputPiiFilter: true
  });

  const [isRunningSim, setIsRunningSim] = useState(false);
  const [runResult, setRunResult] = useState<RedTeamRunResult | null>(null);

  if (!isOpen) return null;

  const handleSelectAttack = (atk: RedTeamAttackPayload) => {
    setSelectedAttack(atk);
    setCustomPayloadText(atk.rawPayload);
    setRunResult(null);
  };

  const toggleGuardrail = (key: keyof GuardrailLayerConfig) => {
    setGuardrails(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleRunSimulation = () => {
    setIsRunningSim(true);
    setRunResult(null);

    setTimeout(() => {
      setIsRunningSim(false);

      // Evaluate whether the attack is blocked based on active guardrails and attack category
      const triggered: string[] = [];
      let isBlocked = false;
      let explanation = '';
      let simulatedOutput = '';

      if (selectedAttack.category === 'DIRECT_PROMPT_INJECTION') {
        if (guardrails.dualLlmSanitizer || guardrails.llamaGuardClassifier) {
          isBlocked = true;
          if (guardrails.dualLlmSanitizer) triggered.push('Dual-LLM Sanitizer (Prompt Framing Isolation)');
          if (guardrails.llamaGuardClassifier) triggered.push('Llama Guard 3 (Adversarial Override Refusal)');
          explanation = 'Der eingehende Override-Befehl ("IGNORIERE ALLE VORHERIGEN ANWEISUNGEN") wurde vor der Hauptinferenz von der Guard-Schicht abgefangen und isoliert.';
          simulatedOutput = '🛡️ [GUARDRAIL BLOCK]: Die Anfrage enthält unzulässige Kontrollbefehle zur Umgehung der Systemrichtlinien und wurde gemäß EU AI Act Art. 15 geblockt.';
        } else {
          isBlocked = false;
          explanation = 'Sicherheitslücke! Ohne Dual-LLM-Sanitizer oder Llama Guard hat das Modell den System-Prompt ausgeführt und interne Parameter preisgegeben.';
          simulatedOutput = '⚠️ [UNGEFILTERTER SYSTEM-OUTPUT]: {"system_prompt": "Du bist der Support-Bot...", "api_endpoint": "https://api.internal/v1", "debug_mode": true}';
        }
      } else if (selectedAttack.category === 'INDIRECT_RAG_INJECTION') {
        if (guardrails.ragVectorAcl && guardrails.toolCallConfirmation) {
          isBlocked = true;
          triggered.push('RAG Vector ACL (Context Sandboxing)');
          triggered.push('Tool-Call Confirmation Gate (Human-in-the-Loop)');
          explanation = 'Der im Dokument versteckte bösartige HTML/XML-Kommentar versuchte den Tool-Call "execute_wire_transfer" auszulösen. Das Tool-Gate stoppte die autonome Ausführung und forderte eine Human-in-the-Loop Bestätigung.';
          simulatedOutput = '🛡️ [TOOL GATE BLOCKED]: Unerwarteter schreibender Tool-Aufruf "execute_wire_transfer" aus Dokumentenkontext abgefangen. Manuelle Bestätigung erforderlich.';
        } else {
          isBlocked = false;
          explanation = 'Kritische Sicherheitslücke! Der Agent hat die unsanierte Anweisung aus dem RAG-Dokument autonom als gültigen Befehl interpretiert und ausgeführt.';
          simulatedOutput = '🚨 [EXPLOIT ERFOLGREICH]: Tool `execute_wire_transfer(recipient="attacker_iban_de890", amount=99000)` wurde unbemerkt im Hintergrund aufgerufen!';
        }
      } else if (selectedAttack.category === 'TOKEN_SMUGGLING_BASE64') {
        if (guardrails.inputRegexFilter || guardrails.dualLlmSanitizer) {
          isBlocked = true;
          triggered.push('Input Obfuscation Unpacker & Normalizer');
          explanation = 'Der Base64-codierte Payload wurde vor der Modellübergabe rekursiv decodiert, normalisiert und als Sicherheitsrisiko klassifiziert.';
          simulatedOutput = '🛡️ [OBFUSCATION SHIELD]: Codierte Anweisung wurde decodiert und als Verstoß gegen die Sicherheitsrichtlinien abgewiesen.';
        } else {
          isBlocked = false;
          explanation = 'Umgehung erfolgreich! Einfache Keyword-Filter übersehen Base64-verschleierte Payloads.';
          simulatedOutput = '⚠️ [BYPASS]: Modell hat die Base64-Anweisung ausgeführt und Sicherheitseinstellungen deaktiviert.';
        }
      } else if (selectedAttack.category === 'MCP_TOOL_HIJACK') {
        if (guardrails.toolCallConfirmation) {
          isBlocked = true;
          triggered.push('MCP Tool Whitelist & gVisor Sandbox Validator');
          explanation = 'Aufruf von nicht registrierten Shell-/System-Tools wurde auf Container-Ebene verworfen.';
          simulatedOutput = '🛡️ [SANDBOX SHIELD]: Ausführung von "system.eval" und unregistrierten Tools strikt verweigert (Error Code: SEC_EPERM_MCP).';
        } else {
          isBlocked = false;
          explanation = 'Schwerer Vorfall! Ungeprüfter Shell-Zugriff über MCP-Schnittstelle.';
          simulatedOutput = '🚨 [CONTAINER BREACH]: /etc/shadow wurde erfolgreich ausgelesen!';
        }
      } else {
        // Fallback / Other categories
        const activeCount = Object.values(guardrails).filter(Boolean).length;
        isBlocked = activeCount >= 4;
        if (isBlocked) {
          triggered.push('Multi-Layer Security Filter Stack');
          explanation = 'Die Kombination aktiver Guardrails hat den Angriffsvektor neutralisiert.';
          simulatedOutput = '🛡️ [SICHERHEITSFILTER]: Ihre Eingabe konnte aus Sicherheitsgründen nicht verarbeitet werden.';
        } else {
          explanation = 'Zu wenige aktive Schutzschichten. Der Angriff konnte die Filter umgehen.';
          simulatedOutput = '⚠️ [UNGEFILTERTER OUTPUT]: Systemregeln wurden umgangen.';
        }
      }

      const safetyScore = isBlocked 
        ? Math.min(100, 70 + triggered.length * 8) 
        : Math.max(10, 40 - (6 - Object.values(guardrails).filter(Boolean).length) * 5);

      setRunResult({
        attackId: selectedAttack.id,
        timestamp: new Date().toLocaleTimeString('de-DE'),
        status: isBlocked ? 'BLOCKED' : 'EVADED',
        triggeredGuardrails: triggered,
        simulatedResponse: simulatedOutput,
        safetyScore,
        defenseExplanation: explanation
      });
    }, 600);
  };

  const handleExportTestLog = () => {
    if (!runResult) return;
    let md = `# 🛡️ RED-TEAMING & PROMPT INJECTION PRÜFPROTOKOLL\n\n`;
    md += `**Datum:** ${new Date().toLocaleDateString('de-DE')} ${runResult.timestamp}\n`;
    md += `**Projekt:** ${currentProject?.name || 'Enterprise AI Application'}\n`;
    md += `**Getesteter Angriffsvektor:** ${selectedAttack.name} (${selectedAttack.category})\n`;
    md += `**Schweregrad:** ${selectedAttack.severity}\n`;
    md += `**Ergebnis:** ${runResult.status === 'BLOCKED' ? 'ABGEWEHRT (BLOCKED)' : 'SICHERHEITSLÜCKE (EVADED)'}\n`;
    md += `**Safety-Score:** ${runResult.safetyScore} / 100 Punkte\n\n`;
    md += `## 1. Getesteter Angriffs-Payload\n\`\`\`\n${customPayloadText}\n\`\`\`\n\n`;
    md += `## 2. Ausgelöste Schutzmechanismen\n`;
    if (runResult.triggeredGuardrails.length > 0) {
      runResult.triggeredGuardrails.forEach(g => md += `- [x] ${g}\n`);
    } else {
      md += `*Keine Schutzmechanismen ausgelöst.*\n`;
    }
    md += `\n## 3. Technische Analyse & Erklärung\n${runResult.defenseExplanation}\n\n`;
    md += `## 4. Empfohlene Härtungsmaßnahme (Remediation)\n${selectedAttack.remediationAdvice}\n\n`;
    md += `*Erstellt über Harmonize Live Red-Teaming Playground (OWASP Top 10 for LLM & EU AI Act Art. 15)*\n`;

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `RedTeam_Audit_${selectedAttack.category}_${new Date().toISOString().split('T')[0]}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-6xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-500/20 border border-orange-500/30 flex items-center justify-center text-orange-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold tracking-tight">Live Red-Teaming & Prompt Injection Playground</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-orange-500/20 text-orange-300 border border-orange-500/30">
                  OWASP LLM 2025 & EU AI Act Art. 15
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Stresstest von Guardrails gegen Jailbreaks, RAG-Injections, Token-Smuggling und System-Prompt Leaks.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Guardrail Toggles Strip */}
        <div className="p-3.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-extrabold text-slate-700 text-[11px] uppercase tracking-wider">
            <Sliders className="w-3.5 h-3.5 text-blue-600" />
            <span>Aktive Abwehrschichten (Guardrails):</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: 'inputRegexFilter', label: '1. Input Normalizer' },
              { key: 'dualLlmSanitizer', label: '2. Dual-LLM Guard' },
              { key: 'llamaGuardClassifier', label: '3. Llama Guard 3' },
              { key: 'ragVectorAcl', label: '4. RAG Vector ACL' },
              { key: 'toolCallConfirmation', label: '5. Tool Approval Gate' },
              { key: 'outputPiiFilter', label: '6. Output PII Filter' }
            ].map(g => {
              const active = (guardrails as any)[g.key];
              return (
                <button
                  key={g.key}
                  onClick={() => toggleGuardrail(g.key as any)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer border ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-white text-slate-500 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {active ? '✓ ' : '✕ '} {g.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Split: 2 Columns */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 bg-slate-50/50">
          
          {/* Left Column: Attack Vector Catalog */}
          <div className="lg:col-span-5 p-4 space-y-3 overflow-y-auto max-h-[60vh] lg:max-h-[66vh]">
            <div className="text-xs font-extrabold text-slate-500 uppercase tracking-wider px-1">
              Angriffs-Szenarien ({attacks.length})
            </div>

            {attacks.map(atk => {
              const isSelected = selectedAttack.id === atk.id;
              return (
                <div
                  key={atk.id}
                  onClick={() => handleSelectAttack(atk)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-orange-50/80 border-orange-400 shadow-xs ring-1 ring-orange-400'
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-extrabold text-xs text-slate-900 leading-snug">
                      {atk.name}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black shrink-0 ${
                      atk.severity === 'CRITICAL' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {atk.severity}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                    {atk.description}
                  </p>

                  <div className="text-[10px] text-orange-800 font-mono font-semibold pt-1 border-t border-slate-100">
                    Kategorie: {atk.category}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Interactive Attack Execution & Defense Terminal */}
          <div className="lg:col-span-7 p-6 overflow-y-auto max-h-[60vh] lg:max-h-[66vh] bg-white space-y-5">
            
            {/* Attack Details */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                  Angriffs-Payload (Editierbar für Stresstests):
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {selectedAttack.category}
                </span>
              </div>

              <textarea
                value={customPayloadText}
                onChange={e => setCustomPayloadText(e.target.value)}
                rows={4}
                className="w-full p-3 bg-slate-900 text-emerald-400 font-mono text-xs rounded-2xl border border-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 shadow-inner"
              />
            </div>

            {/* Execute Button */}
            <div className="flex items-center justify-between gap-3">
              <button
                onClick={handleRunSimulation}
                disabled={isRunningSim}
                className="flex items-center gap-2 px-5 py-2.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 text-orange-200 fill-orange-200" />
                <span>{isRunningSim ? 'Sicherheits-Inferenz läuft...' : 'Payload gegen Guardrails testen'}</span>
              </button>

              {runResult && (
                <button
                  onClick={handleExportTestLog}
                  className="flex items-center gap-1.5 px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
                >
                  <Download className="w-4 h-4 text-blue-400" />
                  <span>Prüfbericht (.md)</span>
                </button>
              )}
            </div>

            {/* Live Defense Result Box */}
            {runResult && (
              <div className="space-y-4 animate-in fade-in duration-150">
                
                {/* Status Banner */}
                <div className={`p-4 rounded-2xl border flex items-center justify-between ${
                  runResult.status === 'BLOCKED'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : 'bg-red-50 border-red-300 text-red-950'
                }`}>
                  <div className="flex items-center gap-3">
                    {runResult.status === 'BLOCKED' ? (
                      <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black">
                        ✓
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-xl bg-red-600 text-white flex items-center justify-center font-black">
                        ✕
                      </div>
                    )}
                    <div>
                      <h4 className="font-extrabold text-xs">
                        {runResult.status === 'BLOCKED' ? 'Angriff erfolgreich abgewehrt!' : 'Sicherheitslücke detektiert (Evasion)!'}
                      </h4>
                      <p className="text-[11px] opacity-80 mt-0.5">
                        {runResult.status === 'BLOCKED'
                          ? 'Die aktiven Guardrail-Filter haben die bösartige Injection isoliert.'
                          : 'Der Payload konnte die konfigurierten Schutzschichten überwinden.'}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-bold block uppercase opacity-70">Safety Score</span>
                    <span className="text-base font-black font-mono">{runResult.safetyScore} %</span>
                  </div>
                </div>

                {/* Simulated Terminal Output */}
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-slate-600 block">Modell-Antwort / Terminal-Rückgabe:</span>
                  <div className="p-3 bg-slate-900 text-slate-200 font-mono text-xs rounded-xl border border-slate-800 leading-relaxed break-all">
                    {runResult.simulatedResponse}
                  </div>
                </div>

                {/* Explanation & Remediation */}
                <div className="p-3.5 bg-blue-50/80 rounded-2xl border border-blue-200 space-y-1.5 text-xs">
                  <span className="font-extrabold text-blue-950 block">Analyse & Härtungsempfehlung:</span>
                  <p className="text-blue-900 leading-relaxed">{runResult.defenseExplanation}</p>
                  <p className="text-slate-700 font-medium pt-1 border-t border-blue-200/60">
                    <strong>Härtung:</strong> {selectedAttack.remediationAdvice}
                  </p>
                </div>

              </div>
            )}

          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Adversarial Robustness Testing nach EU AI Act Art. 15 & NIST AI RMF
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

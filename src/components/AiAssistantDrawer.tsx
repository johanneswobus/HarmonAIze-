import React, { useState, useEffect } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  RotateCcw, 
  ShieldCheck, 
  Loader2, 
  Send,
  Compass,
  FileCheck2,
  Server,
  Code2,
  HelpCircle,
  Cpu
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Framework, GenAIRisk } from '../types';

interface AiAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  contextRisk: GenAIRisk | null;
  contextFramework: Framework | null;
  contextMapping: any | null;
  customThreatModelPrompt: string;
}

export const AiAssistantDrawer: React.FC<AiAssistantDrawerProps> = ({
  isOpen,
  onClose,
  contextRisk,
  contextFramework,
  contextMapping,
  customThreatModelPrompt
}) => {
  const [loading, setLoading] = useState(false);
  const [outputContent, setOutputContent] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [useLocalLlm, setUseLocalLlm] = useState(false);
  const [systemContext, setSystemContext] = useState(
    'Unternehmensweite Multi-Agenten- & RAG-Architektur mit Tool-Calling und Vektordatenbank'
  );

  useEffect(() => {
    if (isOpen) {
      if (customThreatModelPrompt) {
        generateThreatModel(customThreatModelPrompt);
      } else if (contextRisk && contextFramework) {
        generateGapRemediation(contextRisk, contextFramework, contextMapping);
      } else {
        setOutputContent(`### Sanierungs- & Compliance-Leitfaden (100% Offline)

Wählen Sie in der Tabelle oder im Explorer eine Risikozelle aus, um automatisiert konkrete technische Gegenmaßnahmen und Nachweisführungen nach den offiziellen Crosswalk-Katalogen zu erhalten:

- **Lückenbehebung (Remediation)**: Wie Prompt Injections (LLM01), Goal Hijacking oder RAG-Data-Leakage wirksam verhindert werden.
- **Normen-Mapping**: Technische Umsetzung der Anforderungen aus **EU AI Act** (Art. 15, 10, 14), **NIST AI RMF 1.0** und **ISO/IEC 42001**.
- **Audit-Nachweise**: Welche Dokumente, Tests und Logs Auditoren vorzulegen sind.

*Alle Daten werden rein lokal verarbeitet. Es erfolgt keinerlei Übertragung an externe Cloud-Anbieter.*`);
      }
    }
  }, [isOpen, contextRisk, contextFramework, customThreatModelPrompt]);

  const generateGapRemediation = async (risk: GenAIRisk, fw: Framework, mapping: any) => {
    setLoading(true);
    try {
      const response = await fetch('/api/ai/analyze-gap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          riskTitle: risk.title,
          riskCode: risk.code,
          frameworkName: fw.name,
          currentCoverage: mapping?.coverage || 'GAP',
          gapExplanation: mapping?.gapExplanation || mapping?.requirementSummary || '',
          architectureContext: systemContext
        })
      });
      const data = await response.json();
      setOutputContent(data.analysis || 'Keine Sanierungsmaßnahmen generiert.');
    } catch (err: any) {
      setOutputContent(`**Fehler beim Abrufen der Sanierungsdaten**: ${err.message || 'Lokaler Fehler'}`);
    } finally {
      setLoading(false);
    }
  };

  const generateThreatModel = async (description: string) => {
    setLoading(true);
    try {
      const response = await fetch('/api/ai/threat-model', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ architectureDescription: description })
      });
      const data = await response.json();
      setOutputContent(data.threatModel || 'Keine Bedrohungsanalyse generiert.');
    } catch (err: any) {
      setOutputContent(`**Fehler bei der Bedrohungsanalyse**: ${err.message || 'Lokaler Fehler'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/ai/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userQuery: customInput,
          contextRiskCode: contextRisk?.code,
          contextFramework: contextFramework?.name
        })
      });
      const data = await response.json();
      setOutputContent(data.answer || 'Keine Antwort erhalten.');
      setCustomInput('');
    } catch (err: any) {
      setOutputContent(`**Fehler bei der Abfrage**: ${err.message || 'Lokaler Fehler'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(outputContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-2xl bg-white border-l border-slate-200 shadow-2xl flex flex-col">
      
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-slate-900 text-white rounded-lg">
            <Compass className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-slate-900">
                Compliance & Sanierungsberater
              </h3>
              <span className="flex items-center gap-1 text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-full">
                <ShieldCheck className="w-3 h-3" />
                100% Offline
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Lokale Wissensbasis auf Basis des OWASP AI Security Project & ISO 42001
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleCopy}
            disabled={!outputContent || loading}
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            title="Inhalt kopieren"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-600" />}
          </button>
          <button
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Kontext-Anzeige falls ausgewählt */}
      {contextRisk && contextFramework && (
        <div className="px-4 py-2 bg-blue-50 border-b border-blue-200 flex items-center justify-between text-xs text-blue-900">
          <div className="flex items-center gap-2 font-medium truncate">
            <span className="font-bold font-mono bg-blue-200/80 px-1.5 py-0.5 rounded text-blue-950">
              {contextRisk.code}
            </span>
            <span className="truncate">{contextRisk.title}</span>
            <span className="text-blue-500">•</span>
            <span className="font-bold text-blue-950">{contextFramework.shortName}</span>
          </div>

          <button
            onClick={() => generateGapRemediation(contextRisk, contextFramework, contextMapping)}
            disabled={loading}
            className="text-[11px] font-semibold text-blue-700 hover:text-blue-950 flex items-center gap-1 cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Neu laden</span>
          </button>
        </div>
      )}

      {/* Haupt-Inhaltsbereich (Markdown) */}
      <div className="flex-1 p-6 overflow-y-auto bg-white text-slate-800 text-xs leading-relaxed">
        {loading ? (
          <div className="h-full flex flex-col items-center justify-center gap-3 text-slate-400 py-12">
            <Loader2 className="w-8 h-8 animate-spin text-slate-600" />
            <span className="font-medium text-slate-600 text-sm">
              Analysiere Kontrollanforderungen & erstelle Sanierungsplan...
            </span>
          </div>
        ) : (
          <div className="prose prose-sm max-w-none text-slate-800">
            <div className="markdown-body space-y-3">
              <ReactMarkdown>{outputContent}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>

      {/* Frageeingabe */}
      <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-2">
        <form onSubmit={handleCustomSubmit} className="relative">
          <input
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            disabled={loading}
            placeholder="Frage zu Audit-Nachweisen, NeMo Guardrails, EU AI Act stellen..."
            className="w-full pl-3 pr-10 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
          />
          <button
            type="submit"
            disabled={!customInput.trim() || loading}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 rounded-md transition-all cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span className="flex items-center gap-1">
            <Server className="w-3 h-3 text-emerald-600" />
            Lokale Ausführung aktiv (Keine Telemetrie)
          </span>
          <span className="text-slate-400">
            Optionale Anbindung für Ollama/LM Studio vorbereitet
          </span>
        </div>
      </div>

    </div>
  );
};

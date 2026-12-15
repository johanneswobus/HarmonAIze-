import React, { useState } from 'react';
import { 
  FileJson, 
  Upload, 
  Check, 
  X, 
  AlertTriangle, 
  Sparkles, 
  ShieldCheck, 
  BookOpen, 
  Code2,
  FileUp,
  Info
} from 'lucide-react';
import { SecurityPlugin } from '../types';

interface ImportStandardPluginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: (plugin: SecurityPlugin) => void;
}

const SAMPLE_TEMPLATES: Record<string, any> = {
  bsi: {
    id: "bsi-ki-grundschutz",
    name: "BSI IT-Grundschutz: KI-Systeme (Baustein INF.12)",
    shortName: "BSI KI",
    type: "FRAMEWORK",
    category: "Regulatory",
    version: "2025 Edition",
    organization: "Bundesamt für Sicherheit in der Informationstechnik (BSI)",
    author: "BSI Referat Cyber-Sicherheit für KI",
    description: "Spezifische deutsche Sicherheitsanforderungen für den vertrauenswürdigen Betrieb generativer KI-Modelle, Inferenz-Pipelines und RAG-Infrastrukturen.",
    badgeColor: "blue",
    totalControlsCount: 28,
    officialUrl: "https://www.bsi.bund.de/",
    reviewStatus: "UNREVIEWED",
    reviewNotes: "Neu importierter Standard-Entwurf. Zwingend durch Lead Auditor zu prüfen.",
    isActive: true,
    mappings: {
      "risk-prompt-injection": {
        coverage: "FULL",
        controlIds: ["INF.12.A1", "INF.12.A5"],
        controlTitles: ["Filterung schädlicher Eingaben", "Robustheitsprüfungen gegen Prompt Injection"],
        requirementSummary: "Eingabedaten für KI-Modelle müssen vor der Verarbeitung durch vorgeschaltete Validierungsstufen auf manipulierte Steuerbefehle geprüft werden.",
        auditQuestion: "Werden Prompt-Injections systematisch protokolliert und durch deterministische Guardrails abgefangen?",
        recommendedMitigation: "Implementierung einer gehärteten Eingabe-Quarantäne und Whitelisting von Systeminstruktionen."
      },
      "risk-sensitive-data-leak": {
        coverage: "FULL",
        controlIds: ["INF.12.A8", "CON.2"],
        controlTitles: ["Datenschutz und Anonymisierung in KI-Pipelines"],
        requirementSummary: "Verhinderung des Abflusses personenbezogener oder vertraulicher Daten über Modellantworten.",
        auditQuestion: "Gibt es automatisierte DLP-Filter vor der Rückgabe generierter Texte an Endanwender?",
        recommendedMitigation: "Regelbasierte und semantische PII-Erkennung (z.B. Microsoft Presidio)."
      },
      "risk-supply-chain": {
        coverage: "PARTIAL",
        controlIds: ["INF.12.A3"],
        controlTitles: ["Prüfung von Drittanbieter-Modellen und Gewichten"],
        requirementSummary: "Modellgewichte und Open-Source-Checkpoints müssen kryptografisch signiert und auf eingebettete Backdoors geprüft werden.",
        auditQuestion: "Werden Checkpoints vor dem Laden in einer isolierten Umgebung auf Pickle/SafeTensors-Payloads gescannt?",
        recommendedMitigation: "Ausschließliche Verwendung des SafeTensors-Formats und Sperrung unsicherer Pickle-Deserialisierung."
      }
    }
  },
  custom: {
    id: "internal-sec-baseline",
    name: "Interne Unternehmens-KI-Richtlinie (SecBaseline v2)",
    shortName: "SecBaseline",
    type: "FRAMEWORK",
    category: "Audit Standard",
    version: "2.0.0",
    organization: "Corporate Information Security Office",
    author: "Information Security Committee",
    description: "Verbindliche Mindestanforderungen für alle intern entwickelten oder beschafften KI-Tools und LLM-Agenten.",
    badgeColor: "emerald",
    totalControlsCount: 15,
    officialUrl: "https://intranet.corp/security/ai-baseline",
    reviewStatus: "UNREVIEWED",
    reviewNotes: "Interne Baseline. Erfordert Audit-Freigabe.",
    isActive: true,
    mappings: {
      "risk-excessive-agency": {
        coverage: "FULL",
        controlIds: ["SEC-AI-04", "SEC-AI-05"],
        controlTitles: ["Human-in-the-Loop bei kritischen Aktionen", "Rechte-Limitierung autonomer Agenten"],
        requirementSummary: "Kein autonomer Agent darf Schreib-, Lösch- oder Überweisungsaktionen ohne explizite Benutzerbestätigung ausführen.",
        auditQuestion: "Sind destruktive Tool-Calls durch Zwei-Faktor-Freigaben abgesichert?",
        recommendedMitigation: "Implementierung von Approval-Gates vor jedem API-Call mit Schreibrechten."
      }
    }
  }
};

export const ImportStandardPluginModal: React.FC<ImportStandardPluginModalProps> = ({
  isOpen,
  onClose,
  onImportSuccess,
}) => {
  const [jsonText, setJsonText] = useState(() => JSON.stringify(SAMPLE_TEMPLATES.bsi, null, 2));
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target?.result as string;
        // Validate JSON
        JSON.parse(text);
        setJsonText(text);
        setError(null);
      } catch (err: any) {
        setError(`Fehler beim Lesen der JSON-Datei: ${err.message}`);
      }
    };
    reader.readAsText(file);
  };

  const handleApplyTemplate = (key: string) => {
    if (SAMPLE_TEMPLATES[key]) {
      setJsonText(JSON.stringify(SAMPLE_TEMPLATES[key], null, 2));
      setError(null);
    }
  };

  const handleSubmit = async () => {
    setError(null);
    let parsed: any;
    try {
      parsed = JSON.parse(jsonText);
    } catch (err: any) {
      setError(`Ungültiges JSON-Format: ${err.message}`);
      return;
    }

    // Required fields check
    if (!parsed.name || !parsed.shortName) {
      setError('Das Plugin benötigt mindestens "name" und "shortName" (z.B. "BSI IT-Grundschutz KI").');
      return;
    }

    // Ensure it is typed as FRAMEWORK
    parsed.type = 'FRAMEWORK';
    if (!parsed.id) {
      parsed.id = `fw-${parsed.shortName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    }
    // Strict compliance rule: Starts as UNREVIEWED
    parsed.reviewStatus = 'UNREVIEWED';
    parsed.reviewNotes = parsed.reviewNotes || 'Neu importierter Standard. Vor Audit-Nutzung Prüfung und Freigabe durch Lead Auditor erforderlich.';
    parsed.importedAt = new Date().toISOString();
    parsed.isActive = true;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/plugins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed)
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Serverfehler beim Speichern des Plugins');
      }

      const result = await res.json();
      onImportSuccess(result.plugin || parsed);
      onClose();
    } catch (err: any) {
      setError(`Fehler beim Speichern: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-3xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden text-slate-900 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-600 text-white rounded-lg shadow-xs">
              <FileJson className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">
                Standard-Plugin importieren (JSON)
              </h3>
              <p className="text-xs text-slate-500">
                Fügt einen neuen Compliance-Standard (z.B. BSI, ISO-Erweiterung) als Spalte zur Matrix hinzu
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          
          {/* Compliance & Audit Hinweis */}
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5 text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold block">Audit-Regel: Automatischer Status „UNREVIEWED“</span>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                Jeder neu importierte Standard wird direkt in <code>data/plugins/</code> abgelegt und erhält zwingend den Status <strong>Ungeprüft (Unreviewed)</strong>. 
                Er erscheint sofort auf der X-Achse der Matrix, muss jedoch von einem Auditor formal abgesegnet werden.
              </p>
            </div>
          </div>

          {/* Schnell-Vorlagen & Upload */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-700">Vorlagen laden:</span>
              <button
                type="button"
                onClick={() => handleApplyTemplate('bsi')}
                className="px-2.5 py-1 bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 rounded-md font-semibold cursor-pointer transition-colors"
              >
                BSI IT-Grundschutz KI
              </button>
              <button
                type="button"
                onClick={() => handleApplyTemplate('custom')}
                className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-md font-semibold cursor-pointer transition-colors"
              >
                Interne SecBaseline
              </button>
            </div>

            <label className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-semibold cursor-pointer shadow-xs transition-colors">
              <FileUp className="w-3.5 h-3.5" />
              <span>.JSON-Datei hochladen</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* JSON Editor */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-700 flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-slate-500" />
                <span>Plugin-Definition (JSON):</span>
              </label>
              <span className="text-[11px] text-slate-500">
                Enthält Standard-Metadaten & optionale Klausel-Mappings
              </span>
            </div>
            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              rows={12}
              className="w-full p-3 font-mono text-xs text-slate-900 bg-slate-900/5 border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500 leading-relaxed"
              placeholder='{ "id": "meine-norm", "name": "...", "shortName": "...", "mappings": { ... } }'
            />
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="font-medium">{error}</span>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg text-xs font-semibold cursor-pointer"
          >
            Abbrechen
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-xs"
          >
            <Check className="w-4 h-4" />
            <span>Standard importieren & zur X-Achse hinzufügen</span>
          </button>
        </div>

      </div>
    </div>
  );
};

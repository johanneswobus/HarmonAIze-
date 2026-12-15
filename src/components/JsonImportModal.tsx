import React, { useState } from 'react';
import { 
  X, 
  Upload, 
  FileCode, 
  Check, 
  AlertTriangle, 
  FileText,
  RotateCcw
} from 'lucide-react';
import { UserOverridesMap } from '../types';

interface JsonImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportOverrides: (newOverrides: UserOverridesMap) => void;
}

export const JsonImportModal: React.FC<JsonImportModalProps> = ({
  isOpen,
  onClose,
  onImportOverrides
}) => {
  if (!isOpen) return null;

  const [rawJson, setRawJson] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successCount, setSuccessCount] = useState<number | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      const content = event.target?.result as string;
      setRawJson(content);
      setErrorMsg(null);
    };
    reader.readAsText(file);
  };

  const handleProcessImport = () => {
    try {
      setErrorMsg(null);
      if (!rawJson.trim()) {
        setErrorMsg('Bitte fügen Sie JSON-Daten ein oder laden Sie eine Datei hoch.');
        return;
      }

      const parsed = JSON.parse(rawJson);
      const newOverrides: UserOverridesMap = {};
      let count = 0;

      // Unterstützt standardmäßiges Crosswalk-Export-Format oder direkte Overrides
      if (parsed.crosswalk && Array.isArray(parsed.crosswalk)) {
        parsed.crosswalk.forEach((entry: any) => {
          if (entry.riskId && entry.userImplementationStatus) {
            newOverrides[entry.riskId] = {
              implementationStatus: entry.userImplementationStatus,
              userNotes: entry.userNotes || ''
            };
            count++;
          }
          if (entry.mappings) {
            Object.entries(entry.mappings).forEach(([fId, mapData]: [string, any]) => {
              if (mapData.userOverride) {
                newOverrides[`${entry.riskId}_${fId}`] = mapData.userOverride;
                count++;
              }
            });
          }
        });
      } else if (typeof parsed === 'object') {
        Object.entries(parsed).forEach(([k, v]) => {
          newOverrides[k] = v as any;
          count++;
        });
      }

      if (count === 0) {
        setErrorMsg('Keine gültigen Audit-Bewertungen oder Overrides in der JSON-Datei gefunden.');
        return;
      }

      onImportOverrides(newOverrides);
      setSuccessCount(count);
      setTimeout(() => {
        onClose();
      }, 1500);

    } catch (err: any) {
      setErrorMsg(`Ungültiges JSON-Format: ${err.message}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div 
        id="json-import-modal"
        className="relative w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden text-slate-900"
      >
        {/* Kopfzeile */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-slate-900 text-white rounded-lg">
              <Upload className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">
                Audit-Daten importieren (.JSON)
              </h3>
              <p className="text-xs text-slate-500">
                Laden Sie bestehende Einstufungen, Notizen und Umsetzungsstati in den Crosswalk
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal-Inhalt */}
        <div className="p-6 space-y-4">
          
          {/* Datei-Upload */}
          <div className="p-4 border-2 border-dashed border-slate-300 hover:border-slate-400 rounded-xl bg-slate-50/70 text-center transition-colors">
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleFileUpload}
              className="hidden"
              id="json-file-input"
            />
            <label
              htmlFor="json-file-input"
              className="flex flex-col items-center justify-center gap-2 cursor-pointer"
            >
              <FileCode className="w-8 h-8 text-slate-500" />
              <span className="text-xs font-bold text-slate-700">
                Klicken zum Hochladen einer .json Datei
              </span>
              <span className="text-[11px] text-slate-400">
                Oder JSON-Inhalt direkt unten in das Textfeld einfügen
              </span>
            </label>
          </div>

          {/* JSON-Textfeld */}
          <div className="space-y-1 text-xs">
            <label className="font-bold text-slate-700 block">
              JSON-Inhalt:
            </label>
            <textarea
              value={rawJson}
              onChange={(e) => setRawJson(e.target.value)}
              placeholder="Fügen Sie hier Ihren exportierten JSON-Code ein..."
              rows={6}
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-slate-900 focus:bg-white"
            />
          </div>

          {/* Fehlermeldung */}
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Erfolgsmeldung */}
          {successCount !== null && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Erfolgreich {successCount} Audit-Einträge importiert!</span>
            </div>
          )}

        </div>

        {/* Fußzeile */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            onClick={() => setRawJson('')}
            className="text-xs text-slate-500 hover:text-slate-700 font-medium cursor-pointer"
          >
            Leeren
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-all cursor-pointer"
            >
              Abbrechen
            </button>
            <button
              onClick={handleProcessImport}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold shadow-xs transition-all cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Importieren</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

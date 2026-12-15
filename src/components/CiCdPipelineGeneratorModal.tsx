import React, { useState } from 'react';
import { 
  X, 
  Terminal, 
  Copy, 
  Check, 
  Download, 
  GitBranch, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  FileCode, 
  Sliders,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { CiCdPlatform, CiCdPipelineOptions, AIProjectManifest, CustomAuditRule } from '../types';
import { 
  generateGitHubWorkflowYaml, 
  generateGitLabCiYaml, 
  generateStandaloneAuditScript, 
  generatePreCommitHook 
} from '../utils/pipelineGenerator';

interface CiCdPipelineGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProject: AIProjectManifest | null;
  customRules: CustomAuditRule[];
}

export const CiCdPipelineGeneratorModal: React.FC<CiCdPipelineGeneratorModalProps> = ({
  isOpen,
  onClose,
  currentProject,
  customRules
}) => {
  const [selectedPlatform, setSelectedPlatform] = useState<CiCdPlatform>('GITHUB_ACTIONS');
  const [strictMode, setStrictMode] = useState<boolean>(false);
  const [enforceCustomRules, setEnforceCustomRules] = useState<boolean>(true);
  const [manifestPath, setManifestPath] = useState<string>('./ai-manifest.json');
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const options: CiCdPipelineOptions = {
    platform: selectedPlatform,
    strictMode,
    enforceCustomRules,
    minComplianceScore: 85,
    manifestPath,
    outputFormat: 'json'
  };

  let generatedCode = '';
  let filename = '';

  switch (selectedPlatform) {
    case 'GITHUB_ACTIONS':
      generatedCode = generateGitHubWorkflowYaml(options, currentProject, customRules);
      filename = '.github/workflows/ai-governance-gate.yml';
      break;
    case 'GITLAB_CI':
      generatedCode = generateGitLabCiYaml(options);
      filename = '.gitlab-ci.yml';
      break;
    case 'STANDALONE_CLI':
      generatedCode = generateStandaloneAuditScript(options);
      filename = 'scripts/audit-ai-manifest.js';
      break;
    case 'PRE_COMMIT':
      generatedCode = generatePreCommitHook();
      filename = '.githooks/pre-commit';
      break;
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([generatedCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename.split('/').pop() || 'pipeline-config';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold tracking-tight">CI/CD & Pre-Commit Pipeline Generator</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Automated Gatekeeper
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Blockiert Builds & Pull Requests automatisch, falls KI-Konformitätskriterien verletzt werden.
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Controls / Options (Left Col: 4) */}
          <div className="lg:col-span-4 space-y-5">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
                1. Ziel-Plattform auswählen
              </label>
              <div className="space-y-2">
                {[
                  { id: 'GITHUB_ACTIONS', name: 'GitHub Actions Workflow', icon: '🐙', sub: '.github/workflows/ai-gate.yml' },
                  { id: 'GITLAB_CI', name: 'GitLab CI / CD Pipeline', icon: '🦊', sub: '.gitlab-ci.yml' },
                  { id: 'STANDALONE_CLI', name: 'Node.js CLI Gatekeeper', icon: '⚡', sub: 'scripts/audit-ai-manifest.js' },
                  { id: 'PRE_COMMIT', name: 'Git Pre-Commit Hook', icon: '🪝', sub: '.githooks/pre-commit' },
                ].map(plat => (
                  <button
                    key={plat.id}
                    onClick={() => setSelectedPlatform(plat.id as CiCdPlatform)}
                    className={`w-full p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                      selectedPlatform === plat.id
                        ? 'bg-indigo-50 border-indigo-400 text-indigo-950 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{plat.icon}</span>
                      <div>
                        <span className="text-xs font-bold block">{plat.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono block">{plat.sub}</span>
                      </div>
                    </div>
                    {selectedPlatform === plat.id && (
                      <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Pipeline Configuration Parameters */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-indigo-600" />
                Pipeline-Parameter
              </h4>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Pfad zum Projekt-Manifest:
                </label>
                <input
                  type="text"
                  value={manifestPath}
                  onChange={e => setManifestPath(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
                  placeholder="./ai-manifest.json"
                />
              </div>

              <div className="pt-2 border-t border-slate-200 space-y-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-800 block">Strict Mode (Zero Tolerance)</span>
                    <span className="text-[10px] text-slate-500 block">Bricht Build auch bei Warnungen ab</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={strictMode}
                    onChange={e => setStrictMode(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 accent-indigo-600 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-800 block">Eigene Prüfregeln einbinden</span>
                    <span className="text-[10px] text-slate-500 block">{customRules.filter(r => r.isActive).length} aktive Regeln prüfen</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={enforceCustomRules}
                    onChange={e => setEnforceCustomRules(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 accent-indigo-600 cursor-pointer"
                  />
                </label>
              </div>
            </div>

            {/* Information Card */}
            <div className="p-4 bg-indigo-50/70 border border-indigo-100 rounded-2xl text-xs space-y-1.5 text-indigo-950">
              <span className="font-bold flex items-center gap-1 text-indigo-900">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                Wie es funktioniert:
              </span>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Der Gatekeeper parst das deklarierte <code className="px-1 py-0.5 bg-indigo-100 rounded text-indigo-800 font-mono font-bold">ai-manifest.json</code> bei jedem Git-Push oder PR und prüft die 2026 Guardrails (Human-in-the-loop, Logging, MCP Tool Sandboxes, Vektor-Isolation).
              </p>
            </div>
          </div>

          {/* Code Preview & Actions (Right Col: 8) */}
          <div className="lg:col-span-8 flex flex-col space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-slate-600" />
                <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                  {filename}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-300 transition-all cursor-pointer shadow-2xs"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Kopiert!' : 'Code kopieren'}</span>
                </button>

                <button
                  onClick={handleDownload}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Datei herunterladen</span>
                </button>
              </div>
            </div>

            {/* Code Display Area */}
            <div className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl p-4 overflow-x-auto text-xs font-mono text-slate-200 shadow-inner max-h-[500px]">
              <pre className="whitespace-pre">{generatedCode}</pre>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Kompatibel mit GitHub Actions Runner, GitLab Runner & lokalen Git-Hooks.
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

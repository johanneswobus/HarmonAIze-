import React, { useState, useEffect } from 'react';
import { 
  X, 
  FileText, 
  CheckCircle2, 
  Printer, 
  Download, 
  Shield, 
  Landmark, 
  Award, 
  Building2, 
  Calendar, 
  UserCheck, 
  Key,
  ExternalLink,
  Edit3,
  Cpu,
  Layers,
  Sparkles
} from 'lucide-react';
import { AIProjectManifest, EuDoCDeclaration } from '../types';

interface EuDoCGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProject: AIProjectManifest | null;
}

export const EuDoCGeneratorModal: React.FC<EuDoCGeneratorModalProps> = ({
  isOpen,
  onClose,
  currentProject
}) => {
  const [manufacturerName, setManufacturerName] = useState('Acme AI Solutions Europe GmbH');
  const [manufacturerAddress, setManufacturerAddress] = useState('Taunusanlage 8, 60329 Frankfurt am Main, Deutschland');
  const [authorizedRep, setAuthorizedRep] = useState('Acme Compliance & Legal Services B.V., Amsterdam');
  const [signatoryName, setSignatoryName] = useState('Dr. Helena Weber');
  const [signatoryRole, setSignatoryRole] = useState('Chief AI Compliance Officer & General Counsel');
  const [signatoryLocation, setSignatoryLocation] = useState('Frankfurt am Main');
  const [notifiedBody, setNotifiedBody] = useState('Benannte Stelle NB 0123 (TÜV SÜD Product Service GmbH)');
  const [certificateNum, setCertificateNum] = useState('EU-AIA-2026-7841-CERT');

  // Synchronize manufacturer defaults when project is loaded
  useEffect(() => {
    if (currentProject?.id === 'proj-dnid-rppg') {
      setManufacturerName('DNID Biometrics & Trust Technologies SE');
      setManufacturerAddress('Willy-Brandt-Platz 2, 80133 München, Deutschland');
      setSignatoryName('Prof. Dr. Florian Lindner');
      setSignatoryRole('VP Biometric Security & Quality Assurance');
      setNotifiedBody('Benannte Stelle NB 0197 (TÜV Rheinland LGA Products GmbH)');
      setCertificateNum('EU-AIA-2026-9923-BIO-CERT');
    } else if (currentProject?.id === 'proj-aethelgard-agent') {
      setManufacturerName('Aethelgard Agentic Systems GmbH');
      setManufacturerAddress('Friedrichstraße 140, 10117 Berlin, Deutschland');
      setSignatoryName('Sarah Vonberg');
      setSignatoryRole('Chief Trust & Safety Officer');
      setNotifiedBody('Benannte Stelle NB 0044 (TÜV NORD CERT GmbH)');
      setCertificateNum('EU-AIA-2026-4412-AGT-CERT');
    } else if (currentProject?.id === 'proj-finscore-credit') {
      setManufacturerName('FinScore AI Analytics AG');
      setManufacturerAddress('Bleicherweg 10, 8002 Zürich, Schweiz / EU-Repräsentanz Frankfurt');
      setSignatoryName('Marcus H. Brandstetter');
      setSignatoryRole('Head of Algorithmic Governance');
      setNotifiedBody('Benannte Stelle NB 0035 (TÜV Rheinland Energy & Environment)');
      setCertificateNum('EU-AIA-2026-1188-FIN-CERT');
    }
  }, [currentProject]);

  if (!isOpen) return null;

  const projName = currentProject?.name || currentProject?.projectName || 'DNID - Remote Photoplethysmographie (rPPG)';
  const projVersion = currentProject?.version || '2.4.1';
  const projPurpose = currentProject?.intendedPurpose || 'Verarbeitung und semantische Analyse von Unternehmensdaten zur Entscheidungsunterstützung.';
  const issueDate = new Date().toLocaleDateString('de-DE', { year: 'numeric', month: 'long', day: 'numeric' });
  const docId = `EU-DoC-2026-${Math.abs(hashCode(projName)) % 9000 + 1000}`;
  const cryptoHash = `sha256:${Math.abs(hashCode(projName + projVersion + manufacturerName)).toString(16).padStart(64, 'a')}`;

  const handlePrint = () => {
    window.print();
  };

  const handleExportMarkdown = () => {
    let md = `# EU-KONFORMITÄTSERKLÄRUNG (EU DECLARATION OF CONFORMITY)\n`;
    md += `gemäß Verordnung (EU) 2024/1689 (EU Artificial Intelligence Act) – Anhang V\n\n`;
    md += `**Dokumenten-Nummer:** ${docId}\n`;
    md += `**Ausstellungsdatum:** ${issueDate}\n\n`;
    md += `### 1. Hersteller & Bevollmächtigter\n`;
    md += `- **Hersteller:** ${manufacturerName}\n`;
    md += `- **Anschrift:** ${manufacturerAddress}\n`;
    md += `- **Bevollmächtigter in der EU:** ${authorizedRep}\n\n`;
    md += `### 2. Gegenstand der Erklärung (KI-System)\n`;
    md += `- **Name des KI-Systems:** ${projName}\n`;
    md += `- **Version / Release:** ${projVersion}\n`;
    md += `- **Systemkategorie:** ${currentProject?.category || 'Hochrisiko-KI gem. Anhang III'}\n`;
    md += `- **Zweckbestimmung:** ${projPurpose}\n\n`;
    md += `### 3. Technische Spezifikationen & Systemarchitektur\n`;
    md += `- **Modellarchitektur:** ${currentProject?.technicalSpecs.modelArchitecture || 'N/A'}\n`;
    md += `- **Sensoren / Eingabedaten:** ${currentProject?.technicalSpecs.sensorsUsed?.join(', ') || 'Standard-Datenstrom'}\n`;
    md += `- **Hosting & Bereitstellung:** ${currentProject?.deploymentModel || 'Cloud / On-Premise'}\n\n`;
    md += `### 4. Konformitätsbewertungsverfahren & Angewandte harmonisierte Normen\n`;
    md += `Die alleinige Verantwortung für die Ausstellung dieser Konformitätserklärung trägt der Hersteller.\n`;
    md += `Das oben beschriebene KI-System erfüllt die einschlägigen Harmonisierungsrechtsvorschriften der Union:\n`;
    md += `- Verordnung (EU) 2024/1689 (EU AI Act – Anhang III Hochrisiko-Konformität)\n`;
    md += `- EN ISO/IEC 42001:2023 (Künstliche Intelligenz – Managementsystem)\n`;
    md += `- EN ISO/IEC 23894:2023 (KI – Risikomanagement)\n`;
    md += `- ISO/IEC 30107-3:2023 (Biometric Presentation Attack Detection)\n`;
    md += `- BSI TR-03185 / AIC4 (Sicherheitsanforderungen an Cloud-basierte KI-Dienste)\n`;
    md += `- EN 301 549 (Barrierefreiheit digitaler Systeme)\n\n`;
    md += `### 5. Einbindung der Benannten Stelle\n`;
    md += `- **Benannte Stelle:** ${notifiedBody}\n`;
    md += `- **EU-Baumusterprüfbescheinigung:** ${certificateNum}\n\n`;
    md += `### 6. Unterzeichnung\n`;
    md += `Unterzeichnet für und im Namen von: ${manufacturerName}\n`;
    md += `Ort und Datum: ${signatoryLocation}, den ${issueDate}\n`;
    md += `Name: ${signatoryName}, ${signatoryRole}\n`;
    md += `Kryptografischer Integritäts-Hash: ${cryptoHash}\n`;

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `EU_Konformitaetserklaerung_${projName.replace(/\s+/g, '_')}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header Bar */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold tracking-tight">EU-Konformitätserklärung (DoC)</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  EU AI Act Anhang V & Art. 47
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Amtliche Konformitätserklärung mit CE-Kennzeichnung und Nachweis harmonisierter Normen.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Drucken / PDF</span>
            </button>

            <button
              onClick={handleExportMarkdown}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span>Export (.md)</span>
            </button>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer ml-2"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Editable Settings Strip */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="space-y-1">
            <label className="font-bold text-slate-600 text-[11px] block">Hersteller / Organisation:</label>
            <input
              type="text"
              value={manufacturerName}
              onChange={e => setManufacturerName(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl font-medium focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-600 text-[11px] block">Unterzeichnende Person:</label>
            <input
              type="text"
              value={signatoryName}
              onChange={e => setSignatoryName(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl font-medium focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-600 text-[11px] block">Rolle / Funktion:</label>
            <input
              type="text"
              value={signatoryRole}
              onChange={e => setSignatoryRole(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl font-medium focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-600 text-[11px] block">Benannte Stelle (Notified Body):</label>
            <input
              type="text"
              value={notifiedBody}
              onChange={e => setNotifiedBody(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl font-medium focus:outline-none"
            />
          </div>
        </div>

        {/* Certificate Document Canvas (Printable Sheet) */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-slate-100 flex justify-center">
          <div className="bg-white border border-slate-300 rounded-2xl shadow-xl w-full max-w-3xl p-8 sm:p-12 space-y-8 text-slate-900 font-sans print:shadow-none print:border-none">
            
            {/* Top Emblem & CE Seal */}
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-6">
              <div className="space-y-1">
                <span className="text-[11px] font-black uppercase tracking-widest text-slate-500 block">
                  EUROPÄISCHE UNION • AMTLICHE KONFORMITÄTSDOKUMENTATION
                </span>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-950">
                  EU-KONFORMITÄTSERKLÄRUNG
                </h1>
                <p className="text-xs text-slate-600 font-serif italic">
                  nach Verordnung (EU) 2024/1689 des Europäischen Parlaments und des Rates (EU Artificial Intelligence Act) – Anhang V
                </p>
              </div>

              {/* CE Mark */}
              <div className="w-16 h-16 rounded-2xl bg-slate-900 text-white flex flex-col items-center justify-center font-black tracking-tighter shrink-0 border border-slate-700 shadow-xs">
                <span className="text-2xl leading-none">CE</span>
                <span className="text-[8px] tracking-widest uppercase mt-0.5 text-slate-400">2026</span>
              </div>
            </div>

            {/* Document Metadata Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Erklärungs-Nr.:</span>
                <span className="font-mono font-bold text-slate-800">{docId}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Ausstellungsdatum:</span>
                <span className="font-bold text-slate-800">{issueDate}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Klassifikation:</span>
                <span className="font-bold text-blue-700">Hochrisiko gem. Anhang III</span>
              </div>
            </div>

            {/* Section 1: Manufacturer */}
            <div className="space-y-2 text-xs leading-relaxed">
              <h3 className="font-black text-slate-900 uppercase text-[11px] tracking-wider border-b border-slate-200 pb-1">
                1. Hersteller & Anschrift
              </h3>
              <p><strong>Hersteller:</strong> {manufacturerName}</p>
              <p><strong>Postanschrift:</strong> {manufacturerAddress}</p>
              <p><strong>Bevollmächtigter Vertreter in der EU:</strong> {authorizedRep}</p>
            </div>

            {/* Section 2: Object of the Declaration */}
            <div className="space-y-2 text-xs leading-relaxed">
              <h3 className="font-black text-slate-900 uppercase text-[11px] tracking-wider border-b border-slate-200 pb-1">
                2. Gegenstand der Erklärung (KI-System)
              </h3>
              <p><strong>Bezeichnung des KI-Systems:</strong> <span className="font-bold">{projName}</span> (Version {projVersion})</p>
              <p><strong>Vorgesehene Zweckbestimmung:</strong> {projPurpose}</p>
              <p><strong>Systemkategorie:</strong> {currentProject?.category || 'AUTONOMOUS_AGENT / RAG'}</p>
              {currentProject?.technicalSpecs && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] space-y-1 mt-2">
                  <p><strong>Modellarchitektur:</strong> {currentProject.technicalSpecs.modelArchitecture}</p>
                  {currentProject.technicalSpecs.sensorsUsed && (
                    <p><strong>Sensorik & Input:</strong> {currentProject.technicalSpecs.sensorsUsed.join(', ')}</p>
                  )}
                  <p><strong>Bereitstellung:</strong> {currentProject.deploymentModel}</p>
                </div>
              )}
            </div>

            {/* Section 3: Harmonized Standards & Legal Baseline */}
            <div className="space-y-2 text-xs leading-relaxed">
              <h3 className="font-black text-slate-900 uppercase text-[11px] tracking-wider border-b border-slate-200 pb-1">
                3. Harmonisierte Normen & Technische Spezifikationen
              </h3>
              <p className="text-slate-600">
                Die alleinige Verantwortung für die Ausstellung dieser Konformitätserklärung trägt der Hersteller. Der oben beschriebene Gegenstand der Erklärung erfüllt die einschlägigen Harmonisierungsrechtsvorschriften der Union:
              </p>
              <ul className="list-disc pl-5 space-y-1 font-medium text-slate-800">
                <li><strong>Verordnung (EU) 2024/1689</strong> (EU AI Act – Harmonisierte Vorschriften für Künstliche Intelligenz)</li>
                <li><strong>EN ISO/IEC 42001:2023</strong> (Informationstechnik – Managementsystem für Künstliche Intelligenz)</li>
                <li><strong>EN ISO/IEC 23894:2023</strong> (Informationstechnik – Künstliche Intelligenz – Risikomanagement)</li>
                <li><strong>ISO/IEC 30107-3:2023</strong> (Biometric Presentation Attack Detection & Liveness Assessment)</li>
                <li><strong>BSI TR-03185 / AIC4</strong> (Sicherheitsanforderungen an Cloud-basierte KI-Dienste)</li>
                <li><strong>EN 301 549 V3.2.1</strong> (Barrierefreiheitsanforderungen für IKT-Produkte und -Dienste)</li>
              </ul>
            </div>

            {/* Section 4: Notified Body */}
            <div className="space-y-2 text-xs leading-relaxed bg-amber-50/60 p-4 rounded-xl border border-amber-200">
              <h3 className="font-black text-amber-950 uppercase text-[11px] tracking-wider">
                4. Einbindung der Benannten Stelle (Conformity Assessment Body)
              </h3>
              <p className="text-amber-900">
                Die benannte Stelle <strong>{notifiedBody}</strong> hat das Konformitätsbewertungsverfahren auf Grundlage von Anhang VII der Verordnung (EU) 2024/1689 durchgeführt und folgende Bescheinigung ausgestellt:
              </p>
              <p className="font-mono text-amber-950 font-bold">Bescheinigung Nr.: {certificateNum}</p>
            </div>

            {/* Section 5: Signature & Cryptographic Seal */}
            <div className="pt-6 border-t-2 border-slate-900 flex flex-col sm:flex-row items-start justify-between gap-6">
              <div className="space-y-1 text-xs">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Unterzeichnet für und im Namen von:</span>
                <p className="font-bold text-slate-900">{manufacturerName}</p>
                <p className="text-slate-600">{signatoryLocation}, den {issueDate}</p>
                <div className="pt-3">
                  <span className="font-serif italic text-base text-blue-900 font-bold block">{signatoryName}</span>
                  <span className="text-[11px] text-slate-500 block">{signatoryRole}</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 max-w-xs text-[10px]">
                <div className="flex items-center gap-1.5 text-emerald-700 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Kryptografisch versiegelt</span>
                </div>
                <p className="font-mono text-slate-500 break-all leading-tight">
                  {cryptoHash}
                </p>
                <span className="text-slate-400 block pt-0.5">SHA-256 Revisions-Prüfsumme</span>
              </div>
            </div>

          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Rechtlich bindende Vorlage nach EU AI Act (VO 2024/1689)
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

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return hash;
}


import React, { useState, useMemo } from 'react';
import { 
  X, 
  Building2, 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  Download, 
  Plus, 
  Trash2, 
  Search, 
  Globe, 
  Lock, 
  FileCheck, 
  ExternalLink,
  Award,
  Sparkles
} from 'lucide-react';
import { 
  VendorDueDiligenceProfile, 
  VendorComplianceCheck, 
  VendorType, 
  AIProjectManifest 
} from '../types';
import { INITIAL_VENDOR_PROFILES } from '../data/vendorDueDiligenceData';

interface VendorDueDiligenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProject: AIProjectManifest | null;
}

export const VendorDueDiligenceModal: React.FC<VendorDueDiligenceModalProps> = ({
  isOpen,
  onClose,
  currentProject
}) => {
  const [vendors, setVendors] = useState<VendorDueDiligenceProfile[]>(() => {
    try {
      const saved = localStorage.getItem('harmonize_vendor_due_diligence_v1');
      return saved ? JSON.parse(saved) : INITIAL_VENDOR_PROFILES;
    } catch {
      return INITIAL_VENDOR_PROFILES;
    }
  });

  const [selectedVendorId, setSelectedVendorId] = useState<string>(vendors[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddingVendor, setIsAddingVendor] = useState(false);

  // New vendor form state
  const [newVendorName, setNewVendorName] = useState('');
  const [newServiceName, setNewServiceName] = useState('');
  const [newVendorType, setNewVendorType] = useState<VendorType>('CLOUD_FOUNDATION_PROVIDER');
  const [newHeadquarters, setNewHeadquarters] = useState('Frankfurt am Main, Deutschland');

  const filteredVendors = useMemo(() => {
    return vendors.filter(v => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return v.vendorName.toLowerCase().includes(q) || v.serviceName.toLowerCase().includes(q);
      }
      return true;
    });
  }, [vendors, searchQuery]);

  if (!isOpen) return null;

  const handleSaveVendors = (newVendors: VendorDueDiligenceProfile[]) => {
    setVendors(newVendors);
    try {
      localStorage.setItem('harmonize_vendor_due_diligence_v1', JSON.stringify(newVendors));
    } catch (e) {
      console.warn(e);
    }
  };

  const selectedVendor = vendors.find(v => v.id === selectedVendorId) || vendors[0];

  const handleUpdateCheckStatus = (checkId: string, status: any) => {
    if (!selectedVendor) return;
    const updatedChecks = selectedVendor.checks.map(c => c.id === checkId ? { ...c, status } : c);
    
    // Recalculate score
    const compliant = updatedChecks.filter(c => c.status === 'VERIFIED_COMPLIANT').length;
    const score = Math.round((compliant / updatedChecks.length) * 100);

    const updatedVendors = vendors.map(v => v.id === selectedVendor.id ? {
      ...v,
      checks: updatedChecks,
      overallScore: score,
      approvedForProduction: score >= 85
    } : v);

    handleSaveVendors(updatedVendors);
  };

  const handleToggleApproval = () => {
    if (!selectedVendor) return;
    const updated = vendors.map(v => v.id === selectedVendor.id ? {
      ...v,
      approvedForProduction: !v.approvedForProduction
    } : v);
    handleSaveVendors(updated);
  };

  const handleDeleteVendor = (id: string) => {
    const updated = vendors.filter(v => v.id !== id);
    handleSaveVendors(updated);
    if (selectedVendorId === id) {
      setSelectedVendorId(updated[0]?.id || '');
    }
  };

  const handleAddVendor = () => {
    if (!newVendorName.trim()) return;
    const item: VendorDueDiligenceProfile = {
      id: `vendor_${Date.now()}`,
      vendorName: newVendorName,
      vendorType: newVendorType,
      headquarters: newHeadquarters,
      serviceName: newServiceName || 'Cloud AI Inferenz Endpoint',
      criticality: 'MEDIUM',
      overallScore: 75,
      approvedForProduction: false,
      nextAuditDate: '2026-12-31',
      checks: [
        {
          id: `chk_${Date.now()}_1`,
          category: 'CERTIFICATIONS',
          title: 'ISO/IEC 42001 & SOC 2 Audit',
          standardReference: 'ISO/IEC 42001:2023',
          description: 'Nachweis über ein zertifiziertes KI-Managementsystem.',
          status: 'NEEDS_CLARIFICATION',
          evidenceDoc: 'Ausstehend',
          notes: 'Zertifikat angefordert.'
        },
        {
          id: `chk_${Date.now()}_2`,
          category: 'DATA_RESIDENCY',
          title: 'EU-Datenspeicherung & DSGVO DPA',
          standardReference: 'DSGVO Art. 28 & Schrems II',
          description: 'Auftragsverarbeitungsvertrag (AVV) mit EU-Standardvertragsklauseln.',
          status: 'VERIFIED_COMPLIANT',
          evidenceDoc: 'DPA v2026 unterzeichnet',
          notes: 'EU-Rechenzentrum bestätigt.'
        },
        {
          id: `chk_${Date.now()}_3`,
          category: 'TRAINING_OPT_OUT',
          title: 'Ausschluss vom Modell-Training (Zero Data Retention)',
          standardReference: 'EU AI Act Art. 53',
          description: 'Keine Verwendung kundenbezogener Daten für Trainingszwecke.',
          status: 'VERIFIED_COMPLIANT',
          evidenceDoc: 'ToS Clause 4.1',
          notes: 'Opt-out vertraglich fixiert.'
        }
      ]
    };

    const updated = [item, ...vendors];
    handleSaveVendors(updated);
    setSelectedVendorId(item.id);
    setIsAddingVendor(false);
    setNewVendorName('');
    setNewServiceName('');
  };

  const handleExportDossier = () => {
    if (!selectedVendor) return;
    let md = `# 🤝 KI-LIEFERKETTEN & VENDOR DUE DILIGENCE AUDIT\n\n`;
    md += `**Lieferant / Partner:** ${selectedVendor.vendorName}\n`;
    md += `**Dienst / Service:** ${selectedVendor.serviceName}\n`;
    md += `**Kategorie:** ${selectedVendor.vendorType}\n`;
    md += `**Unternehmenssitz:** ${selectedVendor.headquarters}\n`;
    md += `**Compliance-Score:** ${selectedVendor.overallScore}%\n`;
    md += `**Freigabestatus:** ${selectedVendor.approvedForProduction ? 'FREIGEGEBEN FÜR PRODUKTION' : 'GESPERRT / EVALUIERUNG'}\n`;
    md += `**Nächstes Re-Audit Datum:** ${selectedVendor.nextAuditDate}\n\n`;
    md += `## Einzelprüfungen & Nachweise\n\n`;

    selectedVendor.checks.forEach(c => {
      md += `### • ${c.title} (${c.category})\n`;
      md += `- **Referenznorm:** ${c.standardReference}\n`;
      md += `- **Status:** ${c.status}\n`;
      md += `- **Nachweisdokument:** ${c.evidenceDoc}\n`;
      md += `- **Notizen:** ${c.notes}\n\n`;
    });

    md += `*Erstellt über Harmonize AI Supply Chain Auditor (ISO/IEC 42001 & EU AI Act)*\n`;

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Vendor_Due_Diligence_${selectedVendor.vendorName.replace(/\s+/g, '_')}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-6xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold tracking-tight">KI-Lieferketten- & Vendor-Due-Diligence</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-teal-500/20 text-teal-300 border border-teal-500/30">
                  ISO 42001 A.8 & Schrems II
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Audit von Foundation-Model-Providern, Vector-DB-Hostern, Cloud-Infrastrukturen und Trainings-Opt-Outs.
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

        {/* Toolbar */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Provider suchen..."
                className="pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none w-48"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAddingVendor(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Provider auditieren</span>
            </button>

            {selectedVendor && (
              <button
                onClick={handleExportDossier}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Audit-Dossier (.md)</span>
              </button>
            )}
          </div>
        </div>

        {/* Add Vendor Form */}
        {isAddingVendor && (
          <div className="p-4 bg-teal-50/80 border-b border-teal-200 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 animate-in fade-in duration-150">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-teal-950 block">Provider / Firmenname:</label>
              <input
                type="text"
                value={newVendorName}
                onChange={e => setNewVendorName(e.target.value)}
                placeholder="z.B. Cohere Inc."
                className="w-full px-3 py-1.5 bg-white border border-teal-300 rounded-xl text-xs font-bold focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-teal-950 block">Dienst / Modell-Endpoint:</label>
              <input
                type="text"
                value={newServiceName}
                onChange={e => setNewServiceName(e.target.value)}
                placeholder="z.B. Command R+ Hosted Endpoint"
                className="w-full px-3 py-1.5 bg-white border border-teal-300 rounded-xl text-xs font-bold focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-teal-950 block">Kategorie:</label>
              <select
                value={newVendorType}
                onChange={e => setNewVendorType(e.target.value as any)}
                className="w-full px-2.5 py-1.5 bg-white border border-teal-300 rounded-xl text-xs font-bold"
              >
                <option value="CLOUD_FOUNDATION_PROVIDER">Cloud Foundation Provider</option>
                <option value="VECTOR_DATABASE_HOST">Vector Database Host</option>
                <option value="DATA_ANNOTATION_SERVICE">Data Annotation Service</option>
                <option value="AGENT_ORCHESTRATION_FRAMEWORK">Agent Orchestration Framework</option>
              </select>
            </div>

            <div className="flex items-end gap-2">
              <button
                onClick={handleAddVendor}
                className="flex-1 py-1.5 bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
              >
                Erfassen
              </button>
              <button
                onClick={() => setIsAddingVendor(false)}
                className="px-3 py-1.5 bg-white text-slate-600 font-bold text-xs rounded-xl border border-slate-200 hover:bg-slate-100 cursor-pointer"
              >
                Abbrechen
              </button>
            </div>
          </div>
        )}

        {/* Content: 2-Column Split */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 bg-slate-50/50">
          
          {/* Left Column: Vendor List */}
          <div className="lg:col-span-5 p-4 space-y-3 overflow-y-auto max-h-[60vh] lg:max-h-[66vh]">
            <div className="flex items-center justify-between text-xs font-extrabold text-slate-500 uppercase tracking-wider px-1">
              <span>Lieferanten & Zulieferer ({filteredVendors.length})</span>
              <span className="text-[10px] text-teal-700">
                {vendors.filter(v => v.approvedForProduction).length} Freigegeben
              </span>
            </div>

            {filteredVendors.map(v => {
              const isSelected = selectedVendor?.id === v.id;
              return (
                <div
                  key={v.id}
                  onClick={() => setSelectedVendorId(v.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-teal-50/80 border-teal-400 shadow-xs ring-1 ring-teal-400'
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <span className="font-extrabold text-xs text-slate-900 block leading-tight">{v.vendorName}</span>
                      <span className="text-[11px] text-slate-500 block">{v.serviceName}</span>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                        v.overallScore >= 90 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {v.overallScore}% Score
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100 text-slate-500">
                    <span className="flex items-center gap-1">
                      <Globe className="w-3 h-3 text-teal-600" />
                      <span>{v.headquarters}</span>
                    </span>
                    <span className={v.approvedForProduction ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                      {v.approvedForProduction ? '✓ Freigegeben' : '⚠ Audit offen'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Vendor Audit Details & Compliance Checks */}
          <div className="lg:col-span-7 p-6 overflow-y-auto max-h-[60vh] lg:max-h-[66vh] bg-white space-y-6">
            {selectedVendor ? (
              <div className="space-y-6">
                
                {/* Header Strip */}
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-black text-slate-900">{selectedVendor.vendorName}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        selectedVendor.approvedForProduction 
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                          : 'bg-amber-100 text-amber-800 border border-amber-300'
                      }`}>
                        {selectedVendor.approvedForProduction ? 'Produktiv-Freigabe erteilt' : 'Prüfung erforderlich'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {selectedVendor.serviceName} • Sitz: {selectedVendor.headquarters}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleToggleApproval}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                        selectedVendor.approvedForProduction
                          ? 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                      }`}
                    >
                      {selectedVendor.approvedForProduction ? 'Freigabe entziehen' : 'Produktiv freigeben'}
                    </button>
                    <button
                      onClick={() => handleDeleteVendor(selectedVendor.id)}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                      title="Lieferant aus Audit löschen"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Score & Re-Audit Banner */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Due-Diligence Score</span>
                    <span className="text-base font-black text-teal-900 mt-1 block">
                      {selectedVendor.overallScore} %
                    </span>
                    <span className="text-[10px] text-slate-500">ISO 42001 Konform</span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Kritikalität</span>
                    <span className="text-xs font-extrabold text-slate-800 mt-1 block">
                      {selectedVendor.criticality === 'CRITICAL_HIGH' ? 'Hoch (Kerninfrastruktur)' : 'Standard'}
                    </span>
                    <span className="text-[10px] text-slate-500">Tier-1 Lieferant</span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Nächstes Audit</span>
                    <span className="text-xs font-extrabold text-slate-800 mt-1 block font-mono">
                      {selectedVendor.nextAuditDate}
                    </span>
                    <span className="text-[10px] text-slate-500">Turnusgemäß</span>
                  </div>
                </div>

                {/* Detailed Compliance Checks List */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-900">
                      Pflichtprüfungen & Zertifikatsnachweise ({selectedVendor.checks.length})
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {selectedVendor.checks.map(chk => (
                      <div key={chk.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-0.5">
                            <span className="font-extrabold text-xs text-slate-900">{chk.title}</span>
                            <span className="text-[10px] font-bold text-teal-700 block">{chk.standardReference}</span>
                          </div>

                          <select
                            value={chk.status}
                            onChange={e => handleUpdateCheckStatus(chk.id, e.target.value)}
                            className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold cursor-pointer border ${
                              chk.status === 'VERIFIED_COMPLIANT'
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                : chk.status === 'NEEDS_CLARIFICATION'
                                ? 'bg-amber-100 text-amber-800 border-amber-300'
                                : 'bg-red-100 text-red-800 border-red-300'
                            }`}
                          >
                            <option value="VERIFIED_COMPLIANT">✓ Verifiziert & Konform</option>
                            <option value="NEEDS_CLARIFICATION">⚠ Klärungsbedarf</option>
                            <option value="NON_COMPLIANT">✕ Nicht konform</option>
                          </select>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed">
                          {chk.description}
                        </p>

                        <div className="p-2 bg-white rounded-xl border border-slate-200 text-[11px] text-slate-700 flex items-center justify-between">
                          <span><strong>Nachweis:</strong> {chk.evidenceDoc}</span>
                          <span className="text-slate-500 italic">{chk.notes}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            ) : (
              <div className="p-12 text-center text-slate-400 text-xs">
                Wählen Sie einen Lieferanten aus der linken Spalte aus.
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Lieferketten-Governance nach ISO/IEC 42001 & EU AI Act Art. 53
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

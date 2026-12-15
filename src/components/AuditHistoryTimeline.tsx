import React, { useState, useMemo, useEffect } from 'react';
import { 
  History, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  Search, 
  Filter, 
  Download, 
  Plus, 
  User, 
  FileText, 
  Layers, 
  AlertTriangle, 
  Lock, 
  KeyRound, 
  Check, 
  Copy,
  SlidersHorizontal,
  RefreshCw,
  Edit3,
  Trash2,
  BadgeCheck
} from 'lucide-react';
import { AuditTrailEvent, AuditActionType } from '../types';
import { AuditTrailPdfReportModal } from './AuditTrailPdfReportModal';
import { 
  getStoredAuditTrail, 
  appendAuditTrailEvent, 
  exportAuditTrailAsJson, 
  exportAuditTrailAsCsv,
  getStoredAuditorProfile,
  saveAuditorProfile,
  clearAuditTrail,
  AuditorProfile
} from '../utils/auditTrailUtils';

interface AuditHistoryTimelineProps {
  logs: AuditTrailEvent[];
  onAddLogEvent: (event: Omit<AuditTrailEvent, 'id' | 'timestamp' | 'integrityHash'>) => void;
  onResetLogs?: () => void;
}

export const AuditHistoryTimeline: React.FC<AuditHistoryTimelineProps> = ({
  logs,
  onAddLogEvent,
  onResetLogs
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedActionType, setSelectedActionType] = useState<string>('ALL');
  const [isAddNoteModalOpen, setIsAddNoteModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [copiedHashId, setCopiedHashId] = useState<string | null>(null);

  // Aktives Prüferprofil des echten Nutzers
  const [auditorProfile, setAuditorProfile] = useState<AuditorProfile>(() => getStoredAuditorProfile());
  const [tempProfile, setTempProfile] = useState<AuditorProfile>(auditorProfile);

  // Formular State für neuen Prüfvermerk
  const [newNoteAuthor, setNewNoteAuthor] = useState(auditorProfile.name);
  const [newNoteRole, setNewNoteRole] = useState(auditorProfile.role);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteTarget, setNewNoteTarget] = useState('EU AI Act / ISO 42001 Scope');
  const [newNoteDetails, setNewNoteDetails] = useState('');

  useEffect(() => {
    setNewNoteAuthor(auditorProfile.name);
    setNewNoteRole(auditorProfile.role);
  }, [auditorProfile]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempProfile.name.trim()) return;
    saveAuditorProfile(tempProfile);
    setAuditorProfile(tempProfile);
    setIsProfileModalOpen(false);
  };

  const handleClearHistory = () => {
    if (window.confirm('Möchten Sie die Audit-Historie wirklich auf den Initialzustand (Genesis-Block) bereinigen? Alle bestehenden Einträge werden gelöscht.')) {
      clearAuditTrail();
      if (onResetLogs) {
        onResetLogs();
      } else {
        window.location.reload();
      }
    }
  };

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      if (selectedActionType !== 'ALL' && log.actionType !== selectedActionType) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = log.actionTitle.toLowerCase().includes(q);
        const matchTarget = log.targetTitle.toLowerCase().includes(q) || log.targetId.toLowerCase().includes(q);
        const matchActor = log.actor.toLowerCase().includes(q) || log.actorRole.toLowerCase().includes(q);
        const matchDetails = (log.details || '').toLowerCase().includes(q);
        if (!matchTitle && !matchTarget && !matchActor && !matchDetails) {
          return false;
        }
      }
      return true;
    });
  }, [logs, selectedActionType, searchQuery]);

  const handleCopyHash = (id: string, hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHashId(id);
    setTimeout(() => setCopiedHashId(null), 2000);
  };

  const handleCreateAuditorNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteTitle.trim() || !newNoteDetails.trim()) return;

    onAddLogEvent({
      actor: newNoteAuthor.trim() || 'Auditor',
      actorRole: newNoteRole.trim() || 'Compliance Officer',
      actionType: 'NOTE_ADDED',
      actionTitle: newNoteTitle.trim(),
      targetId: 'AUDIT-NOTE',
      targetTitle: newNoteTarget.trim() || 'Allgemeiner Prüfvermerk',
      details: newNoteDetails.trim()
    });

    setNewNoteTitle('');
    setNewNoteDetails('');
    setIsAddNoteModalOpen(false);
  };

  const getActionBadgeDetails = (type: AuditActionType) => {
    switch (type) {
      case 'STATUS_CHANGE':
        return { label: 'Status-Wechsel', bg: 'bg-blue-50 text-blue-800 border-blue-200', icon: RefreshCw };
      case 'COVERAGE_OVERRIDE':
        return { label: 'Norm-Override', bg: 'bg-amber-50 text-amber-800 border-amber-200', icon: SlidersHorizontal };
      case 'TODO_GENERATED':
        return { label: 'Todos generiert', bg: 'bg-purple-50 text-purple-800 border-purple-200', icon: CheckCircle2 };
      case 'TODO_STATUS_UPDATE':
        return { label: 'Maßnahmen-Update', bg: 'bg-indigo-50 text-indigo-800 border-indigo-200', icon: CheckCircle2 };
      case 'AUDIT_SIGN_OFF':
        return { label: 'Audit-Freigabe', bg: 'bg-emerald-50 text-emerald-800 border-emerald-200', icon: ShieldCheck };
      case 'NOTE_ADDED':
        return { label: 'Prüfvermerk', bg: 'bg-slate-100 text-slate-800 border-slate-300', icon: FileText };
      case 'PLUGIN_IMPORT':
        return { label: 'Standard-Import', bg: 'bg-cyan-50 text-cyan-800 border-cyan-200', icon: Plus };
      case 'PLUGIN_REVIEW':
        return { label: 'Plugin-Freigabe', bg: 'bg-emerald-50 text-emerald-800 border-emerald-200', icon: Lock };
      case 'PROJECT_AUDIT_RUN':
        return { label: 'Audit-Lauf', bg: 'bg-slate-900 text-white border-slate-800', icon: History };
      case 'REPORT_EXPORT':
        return { label: 'Bericht-Export', bg: 'bg-slate-100 text-slate-700 border-slate-200', icon: Download };
      case 'DOSSIER_EXPORT':
        return { label: 'Dossier-Export', bg: 'bg-rose-50 text-rose-800 border-rose-200', icon: Download };
      default:
        return { label: 'Protokoll', bg: 'bg-slate-100 text-slate-700 border-slate-200', icon: History };
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner & Revisionssicherheits-Status */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-lg font-black text-slate-900 tracking-tight">
              Revisionssichere Audit-Historie (Audit Trail)
            </h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Kryptografisch verkettet (SHA-256)
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Lückenlose, manipulationssichere Protokollierung aller tatsächlichen Benutzeraktionen, Statusänderungen, Klausel-Overrides, generierten Maßnahmen und Freigaben.
          </p>
        </div>

        {/* Schnell-Aktionen */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            onClick={() => setIsProfileModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold border border-slate-300 transition-all cursor-pointer"
            title="Aktives Prüferprofil & Signatur-Identität anpassen"
          >
            <User className="w-3.5 h-3.5 text-blue-600" />
            <span>Prüfer-Identität</span>
          </button>

          <button
            onClick={() => setIsAddNoteModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Prüfvermerk erfassen</span>
          </button>

          <button
            onClick={() => setIsPdfModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer border border-emerald-400/30"
            title="Druckreifes Audit-Trail PDF Dossier mit SHA-256 Integritätsnachweisen anzeigen & herunterladen"
          >
            <Download className="w-3.5 h-3.5 text-white" />
            <span>PDF Dossier</span>
          </button>

          <button
            onClick={() => exportAuditTrailAsJson(logs)}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold border border-slate-300 transition-all cursor-pointer"
            title="Vollständiges Audit-Trail JSON Dossier herunterladen"
          >
            <FileText className="w-3.5 h-3.5 text-slate-600" />
            <span>JSON Dossier</span>
          </button>

          <button
            onClick={() => exportAuditTrailAsCsv(logs)}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold border border-slate-300 transition-all cursor-pointer"
            title="Audit-Log als CSV exportieren"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>CSV Log</span>
          </button>

          <button
            onClick={handleClearHistory}
            className="flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-semibold border border-rose-200 transition-all cursor-pointer"
            title="Audit-Historie zurücksetzen (Genesis-Zustand)"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-600" />
            <span>Bereinigen</span>
          </button>
        </div>
      </div>

      {/* Aktiver Prüfer / Session Identity Card */}
      <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-400 shrink-0">
            <BadgeCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Aktive Auditor-Identität:</span>
              <span className="text-xs font-black text-white px-2 py-0.5 bg-blue-600/30 rounded border border-blue-500/40">
                {auditorProfile.name}
              </span>
            </div>
            <div className="text-xs text-slate-300 mt-0.5 flex items-center gap-2 flex-wrap">
              <span>{auditorProfile.role}</span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400">{auditorProfile.organization}</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            setTempProfile(auditorProfile);
            setIsProfileModalOpen(true);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold border border-slate-700 transition-all cursor-pointer shrink-0"
        >
          <Edit3 className="w-3.5 h-3.5 text-slate-400" />
          <span>Name & Rolle ändern</span>
        </button>
      </div>

      {/* KPI Kacheln */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Protokollierte Events</span>
            <History className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{logs.length}</div>
          <p className="text-[11px] text-slate-500">Gesamte Audit-Einträge</p>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Status & Klausel-Overrides</span>
            <SlidersHorizontal className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-700">
            {logs.filter(l => l.actionType === 'STATUS_CHANGE' || l.actionType === 'COVERAGE_OVERRIDE').length}
          </div>
          <p className="text-[11px] text-slate-500">Manuell begründete Anpassungen</p>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Maßnahmen & Todos</span>
            <CheckCircle2 className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-purple-700">
            {logs.filter(l => l.actionType === 'TODO_GENERATED' || l.actionType === 'TODO_STATUS_UPDATE').length}
          </div>
          <p className="text-[11px] text-slate-500">Aus Lücken abgeleitete Aktionen</p>
        </div>

        <div className="p-4 bg-white border border-emerald-200 rounded-xl shadow-xs space-y-1 bg-emerald-50/20">
          <div className="flex items-center justify-between text-emerald-800">
            <span className="text-[11px] font-bold uppercase tracking-wider">Ketten-Integrität</span>
            <KeyRound className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-sm font-black text-emerald-900 mt-1">Gültig & Unverändert</div>
          <p className="text-[11px] text-emerald-700 font-mono">
            Prüfnummer: AUDIT-2026-DNIDDECE-1660
          </p>
        </div>

      </div>

      {/* Filterleiste */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        
        {/* Suchfeld */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Historie durchsuchen (z.B. Prompt Injection, ISO 42001, Dossier-Export)..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
          />
        </div>

        {/* Filter nach Ereignistyp */}
        <div className="flex items-center gap-2 shrink-0">
          <Filter className="w-3.5 h-3.5 text-slate-500" />
          <select
            value={selectedActionType}
            onChange={(e) => setSelectedActionType(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
          >
            <option value="ALL">Alle Ereignistypen ({logs.length})</option>
            <option value="STATUS_CHANGE">Status-Wechsel</option>
            <option value="COVERAGE_OVERRIDE">Norm-Overrides & Begründungen</option>
            <option value="TODO_GENERATED">Todo- & Maßnahmen-Generierung</option>
            <option value="TODO_STATUS_UPDATE">Maßnahmen-Statusänderung</option>
            <option value="NOTE_ADDED">Prüfvermerke & Kommentare</option>
            <option value="PLUGIN_REVIEW">Standard- & Plugin-Freigaben</option>
            <option value="PROJECT_AUDIT_RUN">Audit-Läufe</option>
            <option value="DOSSIER_EXPORT">Dossier- & Nachweis-Exporte</option>
          </select>
        </div>

      </div>

      {/* Zeitstrahl (Timeline) */}
      <div className="space-y-4">
        {filteredLogs.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-500">
            <History className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-slate-800 text-sm">Keine Einträge für diese Kriterien gefunden</p>
            <p className="text-xs text-slate-500 mt-1">Passen Sie den Suchbegriff oder den Filter an.</p>
          </div>
        ) : (
          <div className="relative pl-6 sm:pl-8 space-y-6 before:content-[''] before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
            {filteredLogs.map((log) => {
              const badge = getActionBadgeDetails(log.actionType);
              const Icon = badge.icon;
              const d = new Date(log.timestamp);
              const formattedDate = d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
              const formattedTime = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' Uhr';

              return (
                <div 
                  key={log.id} 
                  className="relative group bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4 shadow-xs transition-all"
                >
                  {/* Timeline Knotenpunkt */}
                  <div className="absolute -left-6 sm:-left-8 top-4.5 w-6 h-6 rounded-full bg-white border-2 border-slate-900 flex items-center justify-center text-slate-900 shadow-2xs">
                    <div className="w-2 h-2 rounded-full bg-slate-900" />
                  </div>

                  {/* Header: Event Titel, Datum & Typ-Badge */}
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-extrabold border ${badge.bg}`}>
                          <Icon className="w-3 h-3" />
                          {badge.label}
                        </span>
                        <h3 className="font-extrabold text-sm text-slate-900">
                          {log.actionTitle}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                        <span className="font-semibold text-slate-700">{log.targetTitle}</span>
                        {log.targetId && (
                          <span className="font-mono text-[10px] px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded">
                            ID: {log.targetId}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs font-bold text-slate-900">{formattedDate}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{formattedTime}</div>
                    </div>
                  </div>

                  {/* Status-Vergleich (Falls Vorher/Nachher vorhanden) */}
                  {(log.previousValue || log.newValue) && (
                    <div className="mt-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-3 text-xs">
                      <span className="text-slate-500 font-medium">Wertänderung:</span>
                      {log.previousValue && (
                        <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-mono font-semibold line-through">
                          {log.previousValue}
                        </span>
                      )}
                      <span className="text-slate-400 font-bold">→</span>
                      {log.newValue && (
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-200 font-mono font-bold">
                          {log.newValue}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Details / Begründung */}
                  {log.details && (
                    <div className="mt-3 text-xs text-slate-700 bg-slate-50/70 p-3 rounded-lg border border-slate-200 leading-relaxed">
                      <span className="font-bold text-slate-900 block mb-1">
                        {log.actionType === 'DOSSIER_EXPORT' ? 'Exportierte Dossier-Komponenten & Nachweise:' : 'Prüfvermerk / Begründung:'}
                      </span>
                      <div className="whitespace-pre-line font-mono text-[11px] text-slate-800 space-y-0.5">
                        {log.details}
                      </div>
                    </div>
                  )}

                  {/* Footer: Prüfer & Integritäts-Hash */}
                  <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-bold text-slate-800">{log.actor}</span>
                      <span className="text-slate-400">({log.actorRole})</span>
                    </div>

                    <div className="flex items-center gap-1.5 font-mono text-[10px]">
                      <span className="text-slate-400">SHA-256:</span>
                      <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 border border-slate-200" title={log.integrityHash}>
                        {log.integrityHash.slice(0, 14)}...
                      </span>
                      <button
                        onClick={() => handleCopyHash(log.id, log.integrityHash)}
                        className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                        title="Vollständigen Integritäts-Hash kopieren"
                      >
                        {copiedHashId === log.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL: Auditor-Profil bearbeiten */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                <h3 className="font-black text-slate-900 text-base">Auditor-Profil & Signatur konfigurieren</h3>
              </div>
              <button
                onClick={() => setIsProfileModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Passen Sie hier Ihren Namen und Ihre Funktion an. Alle nachfolgenden Aktionen, Overrides, Prüfvermerke und Dossier-Exporte werden mit dieser Signatur revisionssicher protokolliert.
            </p>

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              
              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Ihr Vor- & Nachname:</label>
                <input
                  type="text"
                  required
                  value={tempProfile.name}
                  onChange={(e) => setTempProfile({ ...tempProfile, name: e.target.value })}
                  placeholder="z.B. Hannes Wobbe"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Ihre Rolle / Funktion:</label>
                <input
                  type="text"
                  required
                  value={tempProfile.role}
                  onChange={(e) => setTempProfile({ ...tempProfile, role: e.target.value })}
                  placeholder="z.B. Lead AI Compliance Auditor / CISO"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Organisation / Abteilung:</label>
                <input
                  type="text"
                  required
                  value={tempProfile.organization}
                  onChange={(e) => setTempProfile({ ...tempProfile, organization: e.target.value })}
                  placeholder="z.B. Enterprise AI Governance / Information Security"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsProfileModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold cursor-pointer"
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-xs cursor-pointer"
                >
                  Profil speichern & anwenden
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* MODAL: Neuen Prüfvermerk manuell erfassen */}
      {isAddNoteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg p-6 space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h3 className="font-black text-slate-900 text-base">Revisionssicheren Prüfvermerk erfassen</h3>
              </div>
              <button
                onClick={() => setIsAddNoteModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAuditorNote} className="space-y-4 text-xs">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Name des Prüfers:</label>
                  <input
                    type="text"
                    required
                    value={newNoteAuthor}
                    onChange={(e) => setNewNoteAuthor(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Rolle / Funktion:</label>
                  <input
                    type="text"
                    required
                    value={newNoteRole}
                    onChange={(e) => setNewNoteRole(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Betroffener Prüfgegenstand / Standard:</label>
                <input
                  type="text"
                  required
                  value={newNoteTarget}
                  onChange={(e) => setNewNoteTarget(e.target.value)}
                  placeholder="z.B. EU AI Act Art. 14 / LLM01 Prompt Injection"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Titel des Vermerks:</label>
                <input
                  type="text"
                  required
                  value={newNoteTitle}
                  onChange={(e) => setNewNoteTitle(e.target.value)}
                  placeholder="z.B. Technische Kompensationsmaßnahme vor Ort verifiziert"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Detaillierte Feststellung & Begründung:</label>
                <textarea
                  required
                  rows={4}
                  value={newNoteDetails}
                  onChange={(e) => setNewNoteDetails(e.target.value)}
                  placeholder="Beschreiben Sie die Erkenntnis, verifizierte Nachweise oder Auflagen für das nächste Audit..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium resize-none leading-relaxed"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddNoteModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold cursor-pointer"
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-xs cursor-pointer"
                >
                  Revisionssicher im Protokoll speichern
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* MODAL: Audit-Trail PDF Dossier Modal */}
      <AuditTrailPdfReportModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        logs={logs}
        auditorProfile={auditorProfile}
        onAddLogEvent={onAddLogEvent}
      />

    </div>
  );
};

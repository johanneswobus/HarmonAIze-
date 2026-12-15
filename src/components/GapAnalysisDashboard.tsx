import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  Layers, 
  Wrench, 
  Download,
  Compass,
  CheckCircle,
  XCircle,
  FileSpreadsheet,
  ListTodo,
  Calendar,
  UserCheck,
  Sparkles,
  Plus,
  Check,
  Filter,
  FileText,
  MessageSquare,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';
import { 
  Framework, 
  GenAIRisk, 
  UserOverridesMap, 
  CoverageStatus, 
  ImplementationStatus,
  RemediationTodo,
  TodoStatus,
  TodoPriority,
  AuditTrailEvent
} from '../types';
import { CROSSWALK_DATA } from '../data/crosswalkData';
import { getCoverageBadgeDetails, getSeverityBadgeDetails } from '../utils/crosswalkUtils';
import { getStoredAuditorProfile } from '../utils/auditTrailUtils';

const TODOS_STORAGE_KEY = 'harmonize_gap_remediation_todos_v1';

interface GapAnalysisDashboardProps {
  frameworks: Framework[];
  risks: GenAIRisk[];
  overrides: UserOverridesMap;
  onSelectCell: (riskId: string, frameworkId: string) => void;
  onUpdateImplementationStatus: (riskId: string, status: ImplementationStatus) => void;
  onOpenAiAnalysis: (risk: GenAIRisk, fw: Framework, mapping: any) => void;
  onOpenExport: () => void;
  onAddLogEvent?: (event: Omit<AuditTrailEvent, 'id' | 'timestamp' | 'integrityHash'>) => void;
}

export interface GapItem {
  risk: GenAIRisk;
  framework: Framework;
  coverage: CoverageStatus;
  mapping: any;
  explanation: string;
  mitigation: string;
  isCritical: boolean;
}

export const GapAnalysisDashboard: React.FC<GapAnalysisDashboardProps> = ({
  frameworks,
  risks,
  overrides,
  onSelectCell,
  onUpdateImplementationStatus,
  onOpenAiAnalysis,
  onOpenExport,
  onAddLogEvent
}) => {
  // Lücken-Extraktion
  const allGaps: GapItem[] = useMemo(() => {
    const list: GapItem[] = [];
    risks.forEach(risk => {
      const crosswalkEntry = CROSSWALK_DATA.find(c => c.riskId === risk.id);
      if (!crosswalkEntry) return;

      frameworks.forEach(fw => {
        const mapping = crosswalkEntry.mappings[fw.id];
        if (!mapping) return;

        const override = overrides[`${risk.id}_${fw.id}`];
        const effectiveCoverage = override?.customCoverage || mapping.coverage;

        if (effectiveCoverage === 'GAP' || effectiveCoverage === 'PARTIAL') {
          list.push({
            risk,
            framework: fw,
            coverage: effectiveCoverage,
            mapping,
            explanation: mapping.gapExplanation || mapping.requirementSummary,
            mitigation: mapping.recommendedMitigation,
            isCritical: risk.severity === 'CRITICAL' || risk.severity === 'HIGH'
          });
        }
      });
    });

    // Sortiere kritische Lücken nach oben
    list.sort((a, b) => {
      if (a.isCritical && !b.isCritical) return -1;
      if (!a.isCritical && b.isCritical) return 1;
      if (a.coverage === 'GAP' && b.coverage !== 'GAP') return -1;
      if (a.coverage !== 'GAP' && b.coverage === 'GAP') return 1;
      return a.risk.code.localeCompare(b.risk.code);
    });

    return list;
  }, [risks, frameworks, overrides]);

  let implementedCount = 0;
  let inProgressCount = 0;
  let notStartedCount = 0;
  let acceptedCount = 0;

  risks.forEach(risk => {
    const impl = overrides[risk.id]?.implementationStatus || 'NOT_STARTED';
    if (impl === 'IMPLEMENTED') implementedCount++;
    else if (impl === 'IN_PROGRESS') inProgressCount++;
    else if (impl === 'RISK_ACCEPTED') acceptedCount++;
    else notStartedCount++;
  });

  // State für automatisch generierte Todos / Maßnahmen
  const [todos, setTodos] = useState<RemediationTodo[]>(() => {
    try {
      const saved = localStorage.getItem(TODOS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(TODOS_STORAGE_KEY, JSON.stringify(todos));
    } catch (e) {
      console.error('Failed to save remediation todos to localStorage', e);
    }
  }, [todos]);

  // Tab Zustand: 'all-gaps' | 'critical-only' | 'todos'
  const [activeTab, setActiveTab] = useState<'all-gaps' | 'critical-only' | 'todos'>('all-gaps');
  const [selectedFwFilter, setSelectedFwFilter] = useState<string>('all');
  const [todoStatusFilter, setTodoStatusFilter] = useState<string>('ALL');
  const [todoPriorityFilter, setTodoPriorityFilter] = useState<string>('ALL');
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  const triggerNotification = (msg: string) => {
    setNotificationMsg(msg);
    setTimeout(() => setNotificationMsg(null), 3500);
  };

  // Hilfsfunktion: Berechne Fälligkeitsdatum anhand von Priorität
  const calculateDueDate = (priority: TodoPriority): string => {
    const now = new Date();
    let daysToAdd = 30;
    if (priority === 'CRITICAL') daysToAdd = 14;
    else if (priority === 'HIGH') daysToAdd = 30;
    else if (priority === 'MEDIUM') daysToAdd = 60;
    else if (priority === 'LOW') daysToAdd = 90;

    const target = new Date(now.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
    return target.toISOString().split('T')[0];
  };

  // Hilfsfunktion: Standard-Verantwortlichkeit anhand Risikokategorie (funktionsbasiert ohne Dummy-Personen)
  const getDefaultRoleForRisk = (risk: GenAIRisk): { role: string; person: string } => {
    switch (risk.category) {
      case 'Input Manipulation & Injection':
        return { role: 'AppSec / LLM Defense Lead', person: 'Application Security' };
      case 'Data Privacy & Leakage':
        return { role: 'Data Privacy & Compliance Officer', person: 'Datenschutz & DPO' };
      case 'Agentic & Autonomous Execution':
        return { role: 'Principal AI Architect & Agent Lead', person: 'AI Systems Engineering' };
      case 'Supply Chain & Model Integrity':
        return { role: 'MLOps & Model Governance Engineer', person: 'MLOps & SecOps' };
      case 'System Availability & Resource DoS':
        return { role: 'Cloud Infrastructure & SRE Lead', person: 'Cloud Platform & SRE' };
      case 'Output Safety & Downstream Integrity':
        return { role: 'AI Safety & Quality Officer', person: 'AI Safety Review' };
      default:
        return { role: 'Information Security Officer', person: 'CISO Office' };
    }
  };

  // Generator: Erzeuge Todos aus ALL Lücken (oder fehlenden Lücken)
  const handleGenerateAllTodos = () => {
    const existingKeys = new Set(todos.map(t => t.sourceGapKey));
    const newTodos: RemediationTodo[] = [];
    const nowStr = new Date().toISOString();

    allGaps.forEach(gap => {
      const gapKey = `${gap.risk.id}_${gap.framework.id}`;
      if (!existingKeys.has(gapKey)) {
        const priority: TodoPriority = (gap.risk.severity as TodoPriority) || 'HIGH';
        const { role, person } = getDefaultRoleForRisk(gap.risk);
        const dueDate = calculateDueDate(priority);

        newTodos.push({
          id: `TODO-${gap.risk.code}-${gap.framework.shortName.replace(/[^a-zA-Z0-9]/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`,
          riskId: gap.risk.id,
          riskCode: gap.risk.code,
          riskTitle: gap.risk.title,
          frameworkId: gap.framework.id,
          frameworkName: gap.framework.name,
          controlIds: gap.mapping.controlIds || [],
          title: `Schutzmaßnahme für ${gap.risk.code} gemäß ${gap.framework.shortName}`,
          remediationAction: gap.mitigation,
          gapExplanation: gap.explanation,
          priority,
          status: 'OPEN',
          assignedRole: role,
          assignedPerson: person,
          dueDate,
          createdAt: nowStr,
          sourceGapKey: gapKey
        });
      }
    });

    if (newTodos.length === 0) {
      triggerNotification('Alle identifizierten Lücken sind bereits als Todos im Maßnahmenplan erfasst.');
      setActiveTab('todos');
      return;
    }

    const updated = [...newTodos, ...todos];
    setTodos(updated);
    setActiveTab('todos');
    triggerNotification(`${newTodos.length} konkrete Maßnahmen mit Fälligkeitsdaten & Verantwortlichen generiert.`);

    if (onAddLogEvent) {
      const auditor = getStoredAuditorProfile();
      onAddLogEvent({
        actor: auditor.name,
        actorRole: auditor.role,
        actionType: 'TODO_GENERATED',
        actionTitle: `${newTodos.length} Sanierungs-Todos automatisch generiert`,
        targetId: 'GAP-REMEDIATION-PLAN',
        targetTitle: 'Maßnahmenplan aus Lückenanalyse',
        newValue: `${updated.length} Todos gesamt`,
        details: `Aus ${allGaps.length} Lücken wurden ${newTodos.length} neue Maßnahmen mit Fälligkeitsfristen (14 bis 90 Tage) und Rollenzuweisungen angelegt.`
      });
    }
  };

  // Generator: Einzelnes Todo aus spezifischer Lücke erzeugen
  const handleGenerateSingleTodo = (gap: GapItem) => {
    const gapKey = `${gap.risk.id}_${gap.framework.id}`;
    const existing = todos.find(t => t.sourceGapKey === gapKey);
    if (existing) {
      triggerNotification(`Todo für ${gap.risk.code} (${gap.framework.shortName}) existiert bereits im Maßnahmenplan.`);
      setActiveTab('todos');
      return;
    }

    const priority: TodoPriority = (gap.risk.severity as TodoPriority) || 'HIGH';
    const { role, person } = getDefaultRoleForRisk(gap.risk);
    const dueDate = calculateDueDate(priority);
    const nowStr = new Date().toISOString();

    const newTodo: RemediationTodo = {
      id: `TODO-${gap.risk.code}-${gap.framework.shortName.replace(/[^a-zA-Z0-9]/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`,
      riskId: gap.risk.id,
      riskCode: gap.risk.code,
      riskTitle: gap.risk.title,
      frameworkId: gap.framework.id,
      frameworkName: gap.framework.name,
      controlIds: gap.mapping.controlIds || [],
      title: `Schutzmaßnahme für ${gap.risk.code} gemäß ${gap.framework.shortName}`,
      remediationAction: gap.mitigation,
      gapExplanation: gap.explanation,
      priority,
      status: 'OPEN',
      assignedRole: role,
      assignedPerson: person,
      dueDate,
      createdAt: nowStr,
      sourceGapKey: gapKey
    };

    setTodos(prev => [newTodo, ...prev]);
    triggerNotification(`Maßnahme für ${gap.risk.code} (${gap.framework.shortName}) angelegt.`);

    if (onAddLogEvent) {
      const auditor = getStoredAuditorProfile();
      onAddLogEvent({
        actor: auditor.name,
        actorRole: auditor.role,
        actionType: 'TODO_GENERATED',
        actionTitle: `Einzelmaßnahme für ${gap.risk.code} generiert`,
        targetId: newTodo.id,
        targetTitle: `${gap.risk.code} • ${gap.framework.shortName}`,
        newValue: `Fällig: ${dueDate} (${role})`,
        details: gap.mitigation
      });
    }
  };

  // Todo Status ändern
  const handleUpdateTodoStatus = (todoId: string, newStatus: TodoStatus) => {
    const target = todos.find(t => t.id === todoId);
    setTodos(prev => prev.map(t => t.id === todoId ? { ...t, status: newStatus, updatedAt: new Date().toISOString() } : t));
    
    if (target && onAddLogEvent) {
      const auditor = getStoredAuditorProfile();
      onAddLogEvent({
        actor: auditor.name,
        actorRole: auditor.role,
        actionType: 'TODO_STATUS_UPDATE',
        actionTitle: `Todo-Status geändert auf ${newStatus}`,
        targetId: target.id,
        targetTitle: `${target.riskCode} • ${target.title}`,
        previousValue: target.status,
        newValue: newStatus,
        details: `Verantwortlich: ${target.assignedPerson || target.assignedRole}`
      });
    }
  };

  // Todo Verantwortlichen / Fälligkeit ändern
  const handleUpdateTodoDetails = (todoId: string, updates: Partial<RemediationTodo>) => {
    setTodos(prev => prev.map(t => t.id === todoId ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t));
  };

  // Todo löschen
  const handleDeleteTodo = (todoId: string) => {
    setTodos(prev => prev.filter(t => t.id !== todoId));
    triggerNotification('Maßnahme aus dem Plan entfernt.');
  };

  // Export Todos als CSV
  const handleExportTodosCsv = () => {
    const headers = ['Todo-ID', 'Risikocode', 'Risikotitel', 'Standard', 'Betroffene Klauseln', 'Titel', 'Sanierungsmaßnahme', 'Priorität', 'Status', 'Verantwortliche Rolle', 'Zugewiesene Person', 'Fälligkeitsdatum', 'Erstellt am'];
    const rows = todos.map(t => [
      `"${t.id}"`,
      `"${t.riskCode}"`,
      `"${t.riskTitle.replace(/"/g, '""')}"`,
      `"${t.frameworkName.replace(/"/g, '""')}"`,
      `"${t.controlIds.join(', ')}"`,
      `"${t.title.replace(/"/g, '""')}"`,
      `"${t.remediationAction.replace(/"/g, '""')}"`,
      `"${t.priority}"`,
      `"${t.status}"`,
      `"${t.assignedRole}"`,
      `"${(t.assignedPerson || '').replace(/"/g, '""')}"`,
      `"${t.dueDate}"`,
      `"${t.createdAt}"`
    ]);

    const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ki-massnahmenplan-todos-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const displayedGaps = allGaps.filter(g => {
    if (activeTab === 'critical-only' && !g.isCritical) return false;
    if (selectedFwFilter !== 'all' && g.framework.id !== selectedFwFilter) return false;
    return true;
  });

  const filteredTodos = useMemo(() => {
    return todos.filter(t => {
      if (todoStatusFilter !== 'ALL' && t.status !== todoStatusFilter) return false;
      if (todoPriorityFilter !== 'ALL' && t.priority !== todoPriorityFilter) return false;
      return true;
    });
  }, [todos, todoStatusFilter, todoPriorityFilter]);

  const criticalGapCount = allGaps.filter(g => g.isCritical && g.coverage === 'GAP').length;
  const openTodosCount = todos.filter(t => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length;
  const completedTodosCount = todos.filter(t => t.status === 'COMPLETED' || t.status === 'VERIFIED').length;

  return (
    <div className="space-y-6">
      
      {/* Toast Feedback */}
      {notificationMsg && (
        <div className="p-3 bg-slate-900 text-white rounded-xl shadow-lg flex items-center justify-between text-xs font-semibold animate-fade-in border border-slate-700">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>{notificationMsg}</span>
          </div>
          <button onClick={() => setNotificationMsg(null)} className="text-slate-400 hover:text-white ml-3">✕</button>
        </div>
      )}

      {/* KPI-Karten */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Identifizierte Lücken gesamt */}
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Identifizierte Lücken</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {allGaps.length}
          </div>
          <p className="text-[11px] text-slate-500">
            In {frameworks.length} ausgewählten Standards
          </p>
        </div>

        {/* KPI 2: Kritische Lücken */}
        <div className="p-4 bg-white border border-rose-200 rounded-xl shadow-xs space-y-1 bg-rose-50/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-700 uppercase tracking-wider">Kritische Lücken</span>
            <ShieldAlert className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-extrabold text-rose-700">
            {criticalGapCount}
          </div>
          <p className="text-[11px] text-rose-600 font-medium">
            Höchste Priorität (Critical / High)
          </p>
        </div>

        {/* KPI 3: Maßnahmen & Todos */}
        <div className="p-4 bg-white border border-purple-200 rounded-xl shadow-xs space-y-1 bg-purple-50/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-purple-800 uppercase tracking-wider">Generierte Todos</span>
            <ListTodo className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-extrabold text-purple-900">
            {todos.length} <span className="text-xs text-slate-500 font-normal">({openTodosCount} offen)</span>
          </div>
          <p className="text-[11px] text-purple-700 font-medium">
            {completedTodosCount} von {todos.length} erledigt / verifiziert
          </p>
        </div>

        {/* KPI 4: Automatische Maßnahmen-Generierung */}
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Sanierungs-Workflow</span>
            <div className="text-sm font-bold text-slate-900 mt-0.5">Automatischer Todo-Plan</div>
          </div>
          <button
            onClick={handleGenerateAllTodos}
            className="mt-2 flex items-center justify-center gap-1.5 w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all cursor-pointer"
            title="Generiert aus allen identifizierten Lücken konkrete Maßnahmen mit Fristen und Rollen"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-200" />
            <span>Todos aus Lücken generieren</span>
          </button>
        </div>

      </div>

      {/* Filter- & Tab-Leiste */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 bg-white border border-slate-200 rounded-xl shadow-xs">
        
        {/* Ansichts-Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg flex-wrap">
          <button
            onClick={() => setActiveTab('all-gaps')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'all-gaps' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Lücken-Übersicht ({allGaps.length})
          </button>

          <button
            onClick={() => setActiveTab('critical-only')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'critical-only' ? 'bg-white text-rose-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
            <span>Kritisch ({allGaps.filter(g => g.isCritical).length})</span>
          </button>

          <button
            onClick={() => setActiveTab('todos')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'todos' ? 'bg-purple-600 text-white shadow-xs' : 'text-purple-700 hover:bg-purple-50'
            }`}
          >
            <ListTodo className="w-3.5 h-3.5" />
            <span>Maßnahmen & Todos ({todos.length})</span>
          </button>
        </div>

        {/* Tab-spezifische Filter / Aktionen */}
        {activeTab !== 'todos' ? (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Nach Standard filtern:</span>
            <select
              value={selectedFwFilter}
              onChange={(e) => setSelectedFwFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
            >
              <option value="all">Alle Standards</option>
              {frameworks.map(f => (
                <option key={f.id} value={f.id}>{f.shortName}</option>
              ))}
            </select>
          </div>
        ) : (
          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={todoStatusFilter}
              onChange={(e) => setTodoStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:outline-hidden"
            >
              <option value="ALL">Alle Status ({todos.length})</option>
              <option value="OPEN">Offen ({todos.filter(t => t.status === 'OPEN').length})</option>
              <option value="IN_PROGRESS">In Bearbeitung ({todos.filter(t => t.status === 'IN_PROGRESS').length})</option>
              <option value="COMPLETED">Erledigt ({todos.filter(t => t.status === 'COMPLETED').length})</option>
              <option value="VERIFIED">Verifiziert ({todos.filter(t => t.status === 'VERIFIED').length})</option>
            </select>

            <select
              value={todoPriorityFilter}
              onChange={(e) => setTodoPriorityFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:outline-hidden"
            >
              <option value="ALL">Alle Prioritäten</option>
              <option value="CRITICAL">Kritisch (14 Tage Frist)</option>
              <option value="HIGH">Hoch (30 Tage Frist)</option>
              <option value="MEDIUM">Mittel (60 Tage Frist)</option>
              <option value="LOW">Niedrig (90 Tage Frist)</option>
            </select>

            <button
              onClick={handleExportTodosCsv}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 cursor-pointer"
              title="Maßnahmenplan als CSV herunterladen"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV Plan</span>
            </button>
          </div>
        )}

      </div>

      {/* HAUPT-INHALT: Entweder Todos-Board ODER Lücken-Liste */}
      {activeTab === 'todos' ? (
        
        /* 1. REVISIONSSICHERE TODO- & MASSNAHMEN-LISTE */
        <div className="space-y-4">
          
          <div className="p-4 bg-purple-50/50 border border-purple-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div>
              <strong className="text-purple-950 font-bold block text-sm">Automatisierter Sanierungs- & Maßnahmenplan</strong>
              <p className="text-purple-800 mt-0.5">
                Konkrete Handlungsempfehlungen aus der Gap-Analyse mit verbindlichen Fristen, Verantwortlichen und Audit-Sign-Off.
              </p>
            </div>
            <button
              onClick={handleGenerateAllTodos}
              className="px-3 py-1.5 bg-purple-700 hover:bg-purple-800 text-white rounded-lg font-bold shadow-xs transition-colors shrink-0 cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Fehlende Todos synchronisieren</span>
            </button>
          </div>

          {filteredTodos.length === 0 ? (
            <div className="p-12 text-center bg-white border border-slate-200 rounded-xl text-slate-500 space-y-3">
              <ListTodo className="w-10 h-10 text-slate-300 mx-auto" />
              <div>
                <p className="font-bold text-slate-800 text-sm">Noch keine Todos für diese Filter vorhanden</p>
                <p className="text-xs text-slate-500 mt-1">
                  Klicken Sie auf „Todos aus Lücken generieren“, um automatisch alle {allGaps.length} identifizierten Lücken in Aufgaben zu überführen.
                </p>
              </div>
              <button
                onClick={handleGenerateAllTodos}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Jetzt Todos automatisch generieren
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTodos.map((todo) => {
                const priorityBadge = 
                  todo.priority === 'CRITICAL' ? 'bg-rose-100 text-rose-900 border-rose-300' :
                  todo.priority === 'HIGH' ? 'bg-amber-100 text-amber-900 border-amber-300' :
                  todo.priority === 'MEDIUM' ? 'bg-blue-100 text-blue-900 border-blue-300' :
                  'bg-slate-100 text-slate-800 border-slate-300';

                const isDone = todo.status === 'COMPLETED' || todo.status === 'VERIFIED';

                return (
                  <div
                    key={todo.id}
                    className={`p-4 bg-white border rounded-xl shadow-xs space-y-3 transition-all ${
                      isDone ? 'border-emerald-200 bg-emerald-50/10' : 'border-slate-200 hover:border-purple-300'
                    }`}
                  >
                    {/* Obere Zeile: Code, Titel, Priorität & Status */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded font-mono font-bold text-xs bg-slate-900 text-white">
                          {todo.riskCode}
                        </span>
                        <span className="font-bold text-sm text-slate-900">
                          {todo.title}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${priorityBadge}`}>
                          Priorität: {todo.priority}
                        </span>
                        <span className="text-xs text-slate-500 font-medium">
                          ({todo.frameworkName})
                        </span>
                      </div>

                      {/* Status-Umschalter */}
                      <div className="flex items-center gap-2">
                        <select
                          value={todo.status}
                          onChange={(e) => handleUpdateTodoStatus(todo.id, e.target.value as TodoStatus)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                            todo.status === 'VERIFIED' ? 'bg-emerald-600 text-white border-emerald-700' :
                            todo.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-900 border-emerald-300' :
                            todo.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-900 border-blue-300' :
                            'bg-slate-100 text-slate-700 border-slate-300'
                          }`}
                        >
                          <option value="OPEN">Offen (Nicht begonnen)</option>
                          <option value="IN_PROGRESS">In Umsetzung (In Progress)</option>
                          <option value="COMPLETED">Erledigt (Audit-Nachweis bereit)</option>
                          <option value="VERIFIED">Verifiziert (Auditor Sign-Off)</option>
                        </select>
                      </div>
                    </div>

                    {/* Technische Sanierungsmaßnahme & Klauseln */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                        <span className="font-bold text-slate-900 block flex items-center gap-1">
                          <Wrench className="w-3.5 h-3.5 text-blue-600" />
                          Konkrete Sanierungsmaßnahme (Action Item):
                        </span>
                        <p className="text-slate-700 leading-relaxed font-medium">{todo.remediationAction}</p>
                        <div className="pt-1 text-[11px] text-slate-500 font-mono">
                          Relevante Klauseln: {todo.controlIds.join(', ')}
                        </div>
                      </div>

                      <div className="p-3 bg-purple-50/40 rounded-lg border border-purple-200 space-y-1">
                        <span className="font-bold text-purple-950 block">Ursprüngliche Normlücke:</span>
                        <p className="text-slate-600 leading-relaxed">{todo.gapExplanation}</p>
                      </div>
                    </div>

                    {/* Zuweisung, Fälligkeitsdatum & Notizen */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs border-t border-slate-100">
                      
                      {/* Verantwortliche Rolle & Person */}
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                          <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                          Verantwortliche Zuweisung:
                        </span>
                        <input
                          type="text"
                          value={todo.assignedPerson || todo.assignedRole}
                          onChange={(e) => handleUpdateTodoDetails(todo.id, { assignedPerson: e.target.value })}
                          className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-slate-900 font-semibold"
                          placeholder="Name / Team eingeben..."
                        />
                        <span className="text-[10px] text-slate-400 block">Rolle: {todo.assignedRole}</span>
                      </div>

                      {/* Fälligkeitsdatum */}
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          Fälligkeitsdatum (Deadline):
                        </span>
                        <input
                          type="date"
                          value={todo.dueDate}
                          onChange={(e) => handleUpdateTodoDetails(todo.id, { dueDate: e.target.value })}
                          className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-slate-900 font-semibold"
                        />
                        <span className="text-[10px] text-slate-400 block font-mono">ID: {todo.id}</span>
                      </div>

                      {/* Auditor-Kommentar / Freigabe-Notiz */}
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                          <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                          Prüfvermerk / Auditor Sign-Off:
                        </span>
                        <input
                          type="text"
                          value={todo.auditorComments || ''}
                          onChange={(e) => handleUpdateTodoDetails(todo.id, { auditorComments: e.target.value })}
                          className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-slate-900"
                          placeholder="z.B. Nachweis im Pentest-Bericht geprüft..."
                        />
                        <button
                          onClick={() => handleDeleteTodo(todo.id)}
                          className="text-[10px] text-rose-600 hover:text-rose-800 underline font-medium cursor-pointer"
                        >
                          Todo löschen
                        </button>
                      </div>

                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </div>

      ) : (

        /* 2. NORMALE LÜCKEN-LISTE */
        <div className="space-y-3">
          {displayedGaps.length === 0 ? (
            <div className="p-12 text-center text-slate-500 bg-white rounded-xl border border-slate-200">
              Keine Lücken für die gewählte Filterkombination gefunden.
            </div>
          ) : (
            displayedGaps.map((item, idx) => {
              const sev = getSeverityBadgeDetails(item.risk.severity);
              const covBadge = getCoverageBadgeDetails(item.coverage);
              const userImplStatus = overrides[item.risk.id]?.implementationStatus || 'NOT_STARTED';
              const hasExistingTodo = todos.some(t => t.sourceGapKey === `${item.risk.id}_${item.framework.id}`);

              return (
                <div
                  key={`${item.risk.id}-${item.framework.id}-${idx}`}
                  className={`p-4 bg-white border rounded-xl shadow-xs space-y-3 transition-all ${
                    item.coverage === 'GAP' ? 'border-rose-200 hover:border-rose-300' : 'border-amber-200 hover:border-amber-300'
                  }`}
                >
                  {/* Oberer Streifen: Risiko & Standard */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded font-mono font-bold text-xs bg-slate-900 text-white">
                        {item.risk.code}
                      </span>
                      <span className="font-bold text-sm text-slate-900">
                        {item.risk.title}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${sev.bg} ${sev.text} ${sev.border}`}>
                        {sev.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                        Standard: {item.framework.shortName}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-xs font-bold border ${covBadge.bg} ${covBadge.border} ${covBadge.text}`}>
                        {covBadge.label}
                      </span>
                    </div>
                  </div>

                  {/* Kontrollen & Lückenerklärung */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                      <span className="font-bold text-slate-900 block">Identifizierte Lücke / Defizit:</span>
                      <p className="text-slate-700 leading-relaxed">{item.explanation}</p>
                      <div className="pt-1 text-[11px] text-slate-500 font-mono">
                        Betroffene Klauseln: {item.mapping.controlIds.join(', ')}
                      </div>
                    </div>

                    <div className="p-3 bg-emerald-50/50 rounded-lg border border-emerald-200 space-y-1">
                      <span className="font-bold text-emerald-950 block flex items-center gap-1">
                        <Wrench className="w-3.5 h-3.5 text-emerald-700" />
                        Empfohlene Gegenmaßnahme (Remediation):
                      </span>
                      <p className="text-slate-700 leading-relaxed">{item.mitigation}</p>
                    </div>
                  </div>

                  {/* Unterer Steuerungsbereich: Umsetzungsstatus & Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
                    
                    {/* Status Umschalter */}
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 font-medium">Interner Status:</span>
                      <select
                        value={userImplStatus}
                        onChange={(e) => onUpdateImplementationStatus(item.risk.id, e.target.value as ImplementationStatus)}
                        className="px-2 py-1 bg-white border border-slate-300 rounded-md font-medium text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-slate-900"
                      >
                        <option value="NOT_STARTED">Nicht begonnen</option>
                        <option value="IN_PROGRESS">In Bearbeitung</option>
                        <option value="IMPLEMENTED">Implementiert</option>
                        <option value="RISK_ACCEPTED">Risiko akzeptiert</option>
                      </select>
                    </div>

                    {/* Aktionen */}
                    <div className="flex items-center gap-2 flex-wrap">
                      
                      {/* Einzel-Todo erstellen */}
                      <button
                        onClick={() => handleGenerateSingleTodo(item)}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded font-semibold transition-all cursor-pointer ${
                          hasExistingTodo 
                            ? 'bg-purple-100 text-purple-800 border border-purple-300' 
                            : 'bg-purple-600 hover:bg-purple-700 text-white shadow-xs'
                        }`}
                        title="Diesen Gap in den Aufgaben- & Maßnahmenplan übernehmen"
                      >
                        {hasExistingTodo ? <Check className="w-3.5 h-3.5 text-purple-700" /> : <Plus className="w-3.5 h-3.5" />}
                        <span>{hasExistingTodo ? 'Im Maßnahmenplan' : 'Als Todo erfassen'}</span>
                      </button>

                      <button
                        onClick={() => onSelectCell(item.risk.id, item.framework.id)}
                        className="text-slate-700 hover:text-slate-900 px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 font-medium transition-all cursor-pointer"
                      >
                        Klausel-Details ansehen
                      </button>

                      <button
                        onClick={() => onOpenAiAnalysis(item.risk, item.framework, item.mapping)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white font-semibold shadow-xs transition-all cursor-pointer"
                      >
                        <Compass className="w-3.5 h-3.5 text-cyan-300" />
                        <span>Sanierungsplan (Offline)</span>
                      </button>
                    </div>

                  </div>

                </div>
              );
            })
          )}
        </div>
      )}

    </div>
  );
};

import React, { useState, useMemo } from 'react';
import { 
  X, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Plus, 
  Trash2, 
  Filter, 
  Download, 
  FileText, 
  UserCheck, 
  Tag, 
  Calendar, 
  ExternalLink,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Search,
  Check
} from 'lucide-react';
import { RemediationTodo, TodoStatus, TodoPriority, AIProjectManifest, StandardAuditFinding } from '../types';

interface RemediationKanbanModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProject: AIProjectManifest | null;
  findings: StandardAuditFinding[];
  todos: RemediationTodo[];
  onSaveTodos: (todos: RemediationTodo[]) => void;
}

const ROLES = [
  'AI Security Officer',
  'Lead AI Engineer / Tech Lead',
  'Data Protection Officer (DPO)',
  'Compliance & Governance Lead',
  'DevOps & Infrastructure Lead',
  'External AI Auditor'
];

export const RemediationKanbanModal: React.FC<RemediationKanbanModalProps> = ({
  isOpen,
  onClose,
  currentProject,
  findings,
  todos,
  onSaveTodos
}) => {
  const [activeTodos, setActiveTodos] = useState<RemediationTodo[]>(todos);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('ALL');
  const [filterPriority, setFilterPriority] = useState('ALL');
  
  // Modal for new task
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskAction, setNewTaskAction] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<TodoPriority>('HIGH');
  const [newTaskRole, setNewTaskRole] = useState(ROLES[0]);
  const [newTaskDueDate, setNewTaskDueDate] = useState('2026-10-31');

  const filteredTodos = useMemo(() => {
    return activeTodos.filter(t => {
      if (filterRole !== 'ALL' && t.assignedRole !== filterRole) return false;
      if (filterPriority !== 'ALL' && t.priority !== filterPriority) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          t.remediationAction.toLowerCase().includes(q) ||
          t.frameworkName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activeTodos, filterRole, filterPriority, searchQuery]);

  if (!isOpen) return null;

  // Auto-generate missing todos from findings if none exist yet
  const handlePopulateFromFindings = () => {
    const existingKeys = new Set(activeTodos.map(t => `${t.riskCode}_${t.frameworkId}`));
    const newItems: RemediationTodo[] = [];

    findings.forEach((f, idx) => {
      const key = `${f.clauseId}_${f.frameworkId}`;
      if (!existingKeys.has(key) && (f.severity === 'BLOCKER' || f.severity === 'WARNING')) {
        newItems.push({
          id: `todo_${Date.now()}_${idx}`,
          riskId: f.clauseId,
          riskCode: f.clauseId,
          riskTitle: f.title,
          frameworkId: f.frameworkId,
          frameworkName: f.frameworkName,
          controlIds: [f.clauseId],
          title: `[${f.frameworkName}] ${f.title}`,
          remediationAction: f.technicalRemediation || f.plainLanguageExplanation,
          gapExplanation: f.plainLanguageExplanation,
          priority: f.severity === 'BLOCKER' ? 'CRITICAL' : 'HIGH',
          status: 'OPEN',
          assignedRole: f.severity === 'BLOCKER' ? 'AI Security Officer' : 'Lead AI Engineer / Tech Lead',
          dueDate: '2026-10-15',
          createdAt: new Date().toISOString().split('T')[0],
          sourceGapKey: key
        });
      }
    });

    const updated = [...activeTodos, ...newItems];
    setActiveTodos(updated);
    onSaveTodos(updated);
  };

  const handleUpdateStatus = (id: string, newStatus: TodoStatus) => {
    const updated = activeTodos.map(t => 
      t.id === id ? { ...t, status: newStatus, updatedAt: new Date().toISOString().split('T')[0] } : t
    );
    setActiveTodos(updated);
    onSaveTodos(updated);
  };

  const handleDeleteTask = (id: string) => {
    const updated = activeTodos.filter(t => t.id !== id);
    setActiveTodos(updated);
    onSaveTodos(updated);
  };

  const handleAddTask = () => {
    if (!newTaskTitle.trim()) return;
    const item: RemediationTodo = {
      id: `task_${Date.now()}`,
      riskId: 'CUSTOM',
      riskCode: 'CUSTOM',
      riskTitle: newTaskTitle,
      frameworkId: 'internal',
      frameworkName: 'Internes Audit',
      controlIds: ['CUSTOM'],
      title: newTaskTitle,
      remediationAction: newTaskAction || newTaskTitle,
      gapExplanation: 'Benutzerdefinierte Sanierungsmaßnahme',
      priority: newTaskPriority,
      status: 'OPEN',
      assignedRole: newTaskRole,
      dueDate: newTaskDueDate,
      createdAt: new Date().toISOString().split('T')[0],
      sourceGapKey: `custom_${Date.now()}`
    };

    const updated = [item, ...activeTodos];
    setActiveTodos(updated);
    onSaveTodos(updated);
    setNewTaskTitle('');
    setNewTaskAction('');
    setIsAddingTask(false);
  };

  const handleExportMarkdown = () => {
    const projName = currentProject?.name || currentProject?.projectName || 'KI-System';
    let md = `# 📋 Sanierungs- & Maßnahmenplan (CAPA Roadmap)\n`;
    md += `**Projekt:** ${projName} | **Erstellt:** ${new Date().toLocaleDateString('de-DE')}\n\n`;
    md += `| Status | Priorität | Klausel / Norm | Maßnahme | Verantwortlich | Fälligkeit |\n`;
    md += `|---|---|---|---|---|---|\n`;

    activeTodos.forEach(t => {
      md += `| ${t.status} | ${t.priority} | ${t.frameworkName} (${t.riskCode}) | ${t.title.replace(/\|/g, '-')} | ${t.assignedRole} | ${t.dueDate} |\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Massnahmenplan_${projName}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const openTasks = filteredTodos.filter(t => t.status === 'OPEN');
  const inProgressTasks = filteredTodos.filter(t => t.status === 'IN_PROGRESS');
  const doneTasks = filteredTodos.filter(t => t.status === 'COMPLETED' || t.status === 'VERIFIED');

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-6xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold tracking-tight">Remediation-Kanban & Maßnahmen-Tracker</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  CAPA Roadmap
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Workflow zur Behebung von Audit-Blockern & Warnungen für {currentProject?.name || currentProject?.projectName || 'das KI-Projekt'}.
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

        {/* Toolbar & Filters */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Maßnahme filtern..."
                className="pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-slate-400 w-48"
              />
            </div>

            {/* Role Filter */}
            <select
              value={filterRole}
              onChange={e => setFilterRole(e.target.value)}
              className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
            >
              <option value="ALL">Alle Rollen</option>
              {ROLES.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>

            {/* Priority Filter */}
            <select
              value={filterPriority}
              onChange={e => setFilterPriority(e.target.value)}
              className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
            >
              <option value="ALL">Alle Prioritäten</option>
              <option value="CRITICAL">🔴 Kritisch (Blocker)</option>
              <option value="HIGH">🟠 Hoch</option>
              <option value="MEDIUM">🟡 Mittel</option>
              <option value="LOW">🟢 Niedrig</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            {/* Synchronize / Populate from Audit Findings */}
            <button
              onClick={handlePopulateFromFindings}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
              title="Aktuelle Audit-Blocker & Warnungen automatisch als Aufgaben übernehmen"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Befunde importieren</span>
            </button>

            {/* Add Task */}
            <button
              onClick={() => setIsAddingTask(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Neue Aufgabe</span>
            </button>

            {/* Export Markdown */}
            <button
              onClick={handleExportMarkdown}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export (.md)</span>
            </button>
          </div>
        </div>

        {/* Modal: New Custom Task */}
        {isAddingTask && (
          <div className="p-4 bg-emerald-50/80 border-b border-emerald-200 flex flex-col md:flex-row items-end gap-3 animate-in fade-in duration-150">
            <div className="flex-1 space-y-1 w-full">
              <label className="text-[11px] font-bold text-emerald-950 block">Titel der Maßnahme:</label>
              <input
                type="text"
                value={newTaskTitle}
                onChange={e => setNewTaskTitle(e.target.value)}
                placeholder="z.B. MCP Tool Sandbox auf gVisor Container umstellen"
                className="w-full px-3 py-1.5 bg-white border border-emerald-300 rounded-xl text-xs font-bold focus:outline-none"
              />
            </div>

            <div className="w-full md:w-48 space-y-1">
              <label className="text-[11px] font-bold text-emerald-950 block">Zuständige Rolle:</label>
              <select
                value={newTaskRole}
                onChange={e => setNewTaskRole(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-emerald-300 rounded-xl text-xs font-bold"
              >
                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            <div className="w-full md:w-36 space-y-1">
              <label className="text-[11px] font-bold text-emerald-950 block">Priorität:</label>
              <select
                value={newTaskPriority}
                onChange={e => setNewTaskPriority(e.target.value as any)}
                className="w-full px-2.5 py-1.5 bg-white border border-emerald-300 rounded-xl text-xs font-bold"
              >
                <option value="CRITICAL">🔴 Kritisch</option>
                <option value="HIGH">🟠 Hoch</option>
                <option value="MEDIUM">🟡 Mittel</option>
                <option value="LOW">🟢 Niedrig</option>
              </select>
            </div>

            <div className="w-full md:w-36 space-y-1">
              <label className="text-[11px] font-bold text-emerald-950 block">Fälligkeit:</label>
              <input
                type="date"
                value={newTaskDueDate}
                onChange={e => setNewTaskDueDate(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-emerald-300 rounded-xl text-xs font-bold"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleAddTask}
                className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
              >
                Hinzufügen
              </button>
              <button
                onClick={() => setIsAddingTask(false)}
                className="px-3 py-1.5 bg-white text-slate-600 font-bold text-xs rounded-xl border border-slate-200 hover:bg-slate-100 cursor-pointer"
              >
                Abbrechen
              </button>
            </div>
          </div>
        )}

        {/* Kanban Board Columns (3 Columns) */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-100/70">
          
          {/* Column 1: OFFEN / BLOCKER */}
          <div className="flex flex-col space-y-3">
            <div className="flex items-center justify-between p-3 bg-red-50/80 border border-red-200 rounded-2xl">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
                <span className="font-extrabold text-xs text-red-950 uppercase tracking-wider">
                  Zu Beheben (Offen)
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-xs font-black bg-red-200/80 text-red-900">
                {openTasks.length}
              </span>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto max-h-[58vh] pr-1">
              {openTasks.length === 0 ? (
                <div className="p-8 text-center bg-white/70 border border-dashed border-slate-300 rounded-2xl text-xs text-slate-400">
                  Keine offenen Blocker oder Aufgaben.
                </div>
              ) : (
                openTasks.map(task => (
                  <KanbanCard 
                    key={task.id} 
                    task={task} 
                    onUpdateStatus={handleUpdateStatus} 
                    onDelete={handleDeleteTask} 
                  />
                ))
              )}
            </div>
          </div>

          {/* Column 2: IN UMSETZUNG */}
          <div className="flex flex-col space-y-3">
            <div className="flex items-center justify-between p-3 bg-amber-50/80 border border-amber-200 rounded-2xl">
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                <span className="font-extrabold text-xs text-amber-950 uppercase tracking-wider">
                  In Umsetzung
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-xs font-black bg-amber-200/80 text-amber-900">
                {inProgressTasks.length}
              </span>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto max-h-[58vh] pr-1">
              {inProgressTasks.length === 0 ? (
                <div className="p-8 text-center bg-white/70 border border-dashed border-slate-300 rounded-2xl text-xs text-slate-400">
                  Keine Maßnahmen in aktiver Bearbeitung.
                </div>
              ) : (
                inProgressTasks.map(task => (
                  <KanbanCard 
                    key={task.id} 
                    task={task} 
                    onUpdateStatus={handleUpdateStatus} 
                    onDelete={handleDeleteTask} 
                  />
                ))
              )}
            </div>
          </div>

          {/* Column 3: VERIFIZIERT / ERLEDIGT */}
          <div className="flex flex-col space-y-3">
            <div className="flex items-center justify-between p-3 bg-emerald-50/80 border border-emerald-200 rounded-2xl">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span className="font-extrabold text-xs text-emerald-950 uppercase tracking-wider">
                  Verifiziert & Erledigt
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-xs font-black bg-emerald-200/80 text-emerald-900">
                {doneTasks.length}
              </span>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto max-h-[58vh] pr-1">
              {doneTasks.length === 0 ? (
                <div className="p-8 text-center bg-white/70 border border-dashed border-slate-300 rounded-2xl text-xs text-slate-400">
                  Noch keine Maßnahmen abgeschlossen.
                </div>
              ) : (
                doneTasks.map(task => (
                  <KanbanCard 
                    key={task.id} 
                    task={task} 
                    onUpdateStatus={handleUpdateStatus} 
                    onDelete={handleDeleteTask} 
                  />
                ))
              )}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-slate-600">
            <span className="font-bold">Gesamtfortschritt:</span>
            <div className="w-32 h-2.5 bg-slate-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ 
                  width: `${activeTodos.length ? Math.round((doneTasks.length / activeTodos.length) * 100) : 0}%` 
                }}
              />
            </div>
            <span className="font-extrabold text-slate-800">
              {activeTodos.length ? Math.round((doneTasks.length / activeTodos.length) * 100) : 0}% gelöst ({doneTasks.length}/{activeTodos.length})
            </span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            Fertig & Schließen
          </button>
        </div>

      </div>
    </div>
  );
};

interface KanbanCardProps {
  task: RemediationTodo;
  onUpdateStatus: (id: string, status: TodoStatus) => void;
  onDelete: (id: string) => void;
}

const KanbanCard: React.FC<KanbanCardProps> = ({ task, onUpdateStatus, onDelete }) => {
  const priorityBadge = {
    CRITICAL: 'bg-red-100 text-red-800 border-red-200',
    HIGH: 'bg-orange-100 text-orange-800 border-orange-200',
    MEDIUM: 'bg-amber-100 text-amber-800 border-amber-200',
    LOW: 'bg-slate-100 text-slate-700 border-slate-200',
  }[task.priority];

  return (
    <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs hover:shadow-xs transition-all space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`px-2 py-0.5 rounded text-[10px] font-black border ${priorityBadge}`}>
            {task.priority === 'CRITICAL' ? '🔴 BLOCKER' : task.priority}
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
            {task.frameworkName}
          </span>
        </div>

        <button
          onClick={() => onDelete(task.id)}
          className="text-slate-400 hover:text-red-500 transition-colors cursor-pointer p-1"
          title="Maßnahme löschen"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-1">
        <h4 className="font-extrabold text-xs text-slate-900 leading-snug">
          {task.title}
        </h4>
        <p className="text-[11px] text-slate-600 line-clamp-3 leading-relaxed">
          {task.remediationAction}
        </p>
      </div>

      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <div className="flex items-center gap-1 font-semibold text-slate-700">
          <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
          <span className="truncate max-w-[120px]">{task.assignedRole}</span>
        </div>

        <div className="flex items-center gap-1 font-mono text-[10px]">
          <Calendar className="w-3 h-3 text-slate-400" />
          <span>{task.dueDate}</span>
        </div>
      </div>

      {/* Status Transition Action Buttons */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1.5">
        {task.status !== 'OPEN' && (
          <button
            onClick={() => onUpdateStatus(task.id, 'OPEN')}
            className="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            ← Offen
          </button>
        )}

        {task.status !== 'IN_PROGRESS' && (
          <button
            onClick={() => onUpdateStatus(task.id, 'IN_PROGRESS')}
            className="px-2 py-1 rounded-lg text-[10px] font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 cursor-pointer"
          >
            In Umsetzung
          </button>
        )}

        {task.status !== 'COMPLETED' && (
          <button
            onClick={() => onUpdateStatus(task.id, 'COMPLETED')}
            className="px-2 py-1 rounded-lg text-[10px] font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-pointer flex items-center gap-1"
          >
            <Check className="w-3 h-3" />
            <span>Erledigt</span>
          </button>
        )}
      </div>
    </div>
  );
};

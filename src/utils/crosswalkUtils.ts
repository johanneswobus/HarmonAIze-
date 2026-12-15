import { FRAMEWORKS } from '../data/frameworks';
import { GENAI_RISKS } from '../data/risks';
import { CROSSWALK_DATA } from '../data/crosswalkData';
import { CoverageStatus, FilterState, Framework, GenAIRisk, RiskCrosswalkEntry, UserOverridesMap } from '../types';

export function getCoverageStats(
  selectedFrameworkIds: string[] = FRAMEWORKS.map(f => f.id),
  filteredRisks: GenAIRisk[] = GENAI_RISKS,
  overrides: UserOverridesMap = {}
) {
  const frameworkStats: Record<string, {
    total: number;
    full: number;
    partial: number;
    compensating: number;
    gap: number;
    scorePercent: number;
  }> = {};

  selectedFrameworkIds.forEach(fId => {
    frameworkStats[fId] = { total: 0, full: 0, partial: 0, compensating: 0, gap: 0, scorePercent: 0 };
  });

  filteredRisks.forEach(risk => {
    const crosswalkEntry = CROSSWALK_DATA.find(c => c.riskId === risk.id);
    if (!crosswalkEntry) return;

    selectedFrameworkIds.forEach(fId => {
      const mapping = crosswalkEntry.mappings[fId];
      if (!mapping) return;

      const overrideKey = `${risk.id}_${fId}`;
      const effectiveCoverage: CoverageStatus = overrides[overrideKey]?.customCoverage || mapping.coverage;

      frameworkStats[fId].total += 1;
      if (effectiveCoverage === 'FULL') frameworkStats[fId].full += 1;
      else if (effectiveCoverage === 'PARTIAL') frameworkStats[fId].partial += 1;
      else if (effectiveCoverage === 'COMPENSATING') frameworkStats[fId].compensating += 1;
      else if (effectiveCoverage === 'GAP') frameworkStats[fId].gap += 1;
    });
  });

  let totalWeightedScore = 0;
  let totalEvaluations = 0;
  let totalFull = 0;
  let totalPartial = 0;
  let totalGap = 0;
  let totalCompensating = 0;

  selectedFrameworkIds.forEach(fId => {
    const st = frameworkStats[fId];
    if (st.total > 0) {
      // Voll = 1.0, Teilweise = 0.5, Kompensierend = 0.4, Lücke = 0.0
      const score = ((st.full * 1.0 + st.partial * 0.5 + st.compensating * 0.4) / st.total) * 100;
      st.scorePercent = Math.round(score);
      totalWeightedScore += score * st.total;
      totalEvaluations += st.total;
      totalFull += st.full;
      totalPartial += st.partial;
      totalGap += st.gap;
      totalCompensating += st.compensating;
    }
  });

  const overallScorePercent = totalEvaluations > 0 ? Math.round(totalWeightedScore / totalEvaluations) : 0;

  return {
    frameworkStats,
    overallScorePercent,
    totalEvaluations,
    totalFull,
    totalPartial,
    totalGap,
    totalCompensating
  };
}

export function filterCrosswalkData(
  filters: FilterState,
  overrides: UserOverridesMap = {}
) {
  const query = filters.searchQuery.trim().toLowerCase();

  return GENAI_RISKS.filter(risk => {
    // 0. Taxonomie / Fokus-Katalog (Agentic AI Top 10, DSGAI 2026, LLM Core)
    if (filters.selectedTaxonomy && filters.selectedTaxonomy !== 'ALL') {
      if (risk.taxonomies && !risk.taxonomies.includes(filters.selectedTaxonomy)) {
        return false;
      }
    }

    // 1. Textsuche
    if (query) {
      const matchTitle = risk.title.toLowerCase().includes(query);
      const matchCode = risk.code.toLowerCase().includes(query);
      const matchCategory = risk.category.toLowerCase().includes(query);
      const matchDesc = risk.shortDescription.toLowerCase().includes(query);
      const matchMitigation = risk.primaryDefenses.some(d => d.toLowerCase().includes(query));
      
      const crosswalkEntry = CROSSWALK_DATA.find(c => c.riskId === risk.id);
      let matchControls = false;
      if (crosswalkEntry) {
        Object.values(crosswalkEntry.mappings).forEach(m => {
          if (m.controlIds.some(c => c.toLowerCase().includes(query)) ||
              m.controlTitles.some(t => t.toLowerCase().includes(query)) ||
              m.requirementSummary.toLowerCase().includes(query)) {
            matchControls = true;
          }
        });
      }

      if (!matchTitle && !matchCode && !matchCategory && !matchDesc && !matchMitigation && !matchControls) {
        return false;
      }
    }

    // 2. Schweregrade
    if (filters.selectedSeverities.length > 0 && !filters.selectedSeverities.includes(risk.severity)) {
      return false;
    }

    // 3. Risikokategorien
    if (filters.selectedCategories.length > 0 && !filters.selectedCategories.includes(risk.category)) {
      return false;
    }

    // 4. Lebenszyklus-Phasen
    if (filters.selectedPhases.length > 0) {
      const hasPhase = risk.lifecyclePhases.some(p => filters.selectedPhases.includes(p));
      if (!hasPhase) return false;
    }

    // 5. Abdeckungsstatus
    if (filters.selectedCoverageStatuses.length > 0 || filters.onlyGaps) {
      const crosswalkEntry = CROSSWALK_DATA.find(c => c.riskId === risk.id);
      if (!crosswalkEntry) return false;

      const activeFwIds = filters.selectedFrameworks.length > 0 ? filters.selectedFrameworks : FRAMEWORKS.map(f => f.id);
      
      const hasMatchingStatus = activeFwIds.some(fId => {
        const mapping = crosswalkEntry.mappings[fId];
        if (!mapping) return false;
        const effectiveStatus: CoverageStatus = overrides[`${risk.id}_${fId}`]?.customCoverage || mapping.coverage;

        if (filters.onlyGaps) {
          return effectiveStatus === 'GAP';
        }

        return filters.selectedCoverageStatuses.includes(effectiveStatus);
      });

      if (!hasMatchingStatus) return false;
    }

    // 6. Interner Umsetzungsstatus
    if (filters.implementationFilter !== 'ALL') {
      const userStatus = overrides[risk.id]?.implementationStatus || 'NOT_STARTED';
      if (userStatus !== filters.implementationFilter) return false;
    }

    return true;
  });
}

export function exportCrosswalkToJson(overrides: UserOverridesMap = {}): string {
  const exportPayload = {
    exportedAt: new Date().toISOString(),
    standard: 'HarmonAIze AI Security & Governance Crosswalk',
    frameworks: FRAMEWORKS,
    risks: GENAI_RISKS,
    crosswalk: CROSSWALK_DATA.map(entry => {
      const enrichedMappings: Record<string, any> = {};
      Object.entries(entry.mappings).forEach(([fId, mapping]) => {
        const override = overrides[`${entry.riskId}_${fId}`];
        enrichedMappings[fId] = {
          ...mapping,
          userOverride: override || null
        };
      });
      return {
        riskId: entry.riskId,
        userImplementationStatus: overrides[entry.riskId]?.implementationStatus || 'NOT_STARTED',
        userNotes: overrides[entry.riskId]?.userNotes || '',
        mappings: enrichedMappings
      };
    })
  };
  return JSON.stringify(exportPayload, null, 2);
}

export function exportCrosswalkToCsv(overrides: UserOverridesMap = {}): string {
  const headers = [
    'Risiko-ID',
    'Code',
    'Risiko-Bezeichnung',
    'Kategorie',
    'Schweregrad',
    'Umsetzungsstatus',
    'Standard-ID',
    'Standard-Name',
    'Abdeckungsgrad',
    'Kontroll-Klauseln',
    'Kontroll-Titel',
    'Anforderungs-Zusammenfassung',
    'Audit-Prüffrage',
    'Empfohlene Gegenmaßnahme',
    'Lücken-Begründung',
    'Audit-Notizen'
  ];

  const rows: string[][] = [headers];

  GENAI_RISKS.forEach(risk => {
    const crosswalkEntry = CROSSWALK_DATA.find(c => c.riskId === risk.id);
    if (!crosswalkEntry) return;

    const implStatus = overrides[risk.id]?.implementationStatus || 'NOT_STARTED';
    const riskNotes = overrides[risk.id]?.userNotes || '';

    FRAMEWORKS.forEach(fw => {
      const mapping = crosswalkEntry.mappings[fw.id];
      if (!mapping) return;

      const override = overrides[`${risk.id}_${fw.id}`];
      const coverage = override?.customCoverage || mapping.coverage;
      const notes = override?.userNotes || riskNotes;

      rows.push([
        risk.id,
        risk.code,
        `"${risk.title.replace(/"/g, '""')}"`,
        `"${risk.category.replace(/"/g, '""')}"`,
        risk.severity,
        implStatus,
        fw.id,
        `"${fw.name.replace(/"/g, '""')}"`,
        coverage,
        `"${mapping.controlIds.join(', ')}"`,
        `"${mapping.controlTitles.join('; ').replace(/"/g, '""')}"`,
        `"${mapping.requirementSummary.replace(/"/g, '""')}"`,
        `"${mapping.auditQuestion.replace(/"/g, '""')}"`,
        `"${mapping.recommendedMitigation.replace(/"/g, '""')}"`,
        `"${(mapping.gapExplanation || '').replace(/"/g, '""')}"`,
        `"${notes.replace(/"/g, '""')}"`
      ]);
    });
  });

  return rows.map(r => r.join(',')).join('\n');
}

export function getCoverageBadgeDetails(status: CoverageStatus) {
  switch (status) {
    case 'FULL':
      return {
        label: 'Vollständig abgedeckt',
        shortLabel: 'Vollständig',
        bg: 'bg-emerald-50',
        border: 'border-emerald-300',
        text: 'text-emerald-800',
        dot: 'bg-emerald-600',
        cardBg: 'hover:bg-emerald-50/40'
      };
    case 'PARTIAL':
      return {
        label: 'Teilweise abgedeckt',
        shortLabel: 'Teilweise',
        bg: 'bg-amber-50',
        border: 'border-amber-300',
        text: 'text-amber-800',
        dot: 'bg-amber-500',
        cardBg: 'hover:bg-amber-50/40'
      };
    case 'COMPENSATING':
      return {
        label: 'Kompensierende Kontrolle',
        shortLabel: 'Kompensierend',
        bg: 'bg-blue-50',
        border: 'border-blue-300',
        text: 'text-blue-800',
        dot: 'bg-blue-600',
        cardBg: 'hover:bg-blue-50/40'
      };
    case 'GAP':
    default:
      return {
        label: 'Sicherheitslücke (Gap)',
        shortLabel: 'Lücke',
        bg: 'bg-rose-50',
        border: 'border-rose-300',
        text: 'text-rose-800',
        dot: 'bg-rose-600',
        cardBg: 'hover:bg-rose-50/40'
      };
  }
}

export function getSeverityBadgeDetails(severity: string) {
  switch (severity) {
    case 'CRITICAL':
      return {
        label: 'Kritisch',
        bg: 'bg-rose-100',
        border: 'border-rose-300',
        text: 'text-rose-800',
        dot: 'bg-rose-600'
      };
    case 'HIGH':
      return {
        label: 'Hoch',
        bg: 'bg-orange-100',
        border: 'border-orange-300',
        text: 'text-orange-800',
        dot: 'bg-orange-600'
      };
    case 'MEDIUM':
      return {
        label: 'Mittel',
        bg: 'bg-amber-100',
        border: 'border-amber-300',
        text: 'text-amber-800',
        dot: 'bg-amber-600'
      };
    case 'LOW':
    default:
      return {
        label: 'Niedrig',
        bg: 'bg-slate-100',
        border: 'border-slate-300',
        text: 'text-slate-800',
        dot: 'bg-slate-600'
      };
  }
}

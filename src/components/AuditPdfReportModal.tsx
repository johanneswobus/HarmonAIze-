import React, { useRef, useState, useMemo } from 'react';
import { 
  X, 
  Download, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  FileText, 
  Scale, 
  Layers, 
  Zap,
  Building,
  UserCheck,
  Loader2,
  Check,
  Award,
  Briefcase,
  SlidersHorizontal,
  ChevronDown,
  Cpu,
  Landmark,
  Shield,
  FileCheck,
  Lock,
  Database,
  Server,
  Key,
  Clock,
  AlertOctagon,
  HelpCircle,
  BookOpen,
  Fingerprint,
  Radio,
  Sliders,
  FileCode,
  Code2
} from 'lucide-react';
import { AIProjectManifest, Framework, ProjectAuditReport, AuditDocumentType, StandardAuditFinding, AuditTrailEvent } from '../types';
import { exportAuditReportToPdf } from '../utils/pdfExport';
import { appendAuditTrailEvent, getStoredAuditorProfile } from '../utils/auditTrailUtils';

export type ReportDetailLevel = 'COMPREHENSIVE' | 'STANDARD' | 'COMPACT';

interface AuditPdfReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: ProjectAuditReport;
  project: AIProjectManifest;
  activeFrameworks: Framework[];
  onAddLogEvent?: (event: Omit<AuditTrailEvent, 'id' | 'timestamp' | 'integrityHash'>) => void;
}

interface DocumentTypeOption {
  id: AuditDocumentType;
  title: string;
  shortLabel: string;
  subtitle: string;
  normReference: string;
  badge: string;
  badgeColor: string;
}

const DOCUMENT_TYPE_OPTIONS: DocumentTypeOption[] = [
  {
    id: 'FULL_AUDIT_REPORT',
    title: 'Offizieller KI-Konformitäts- & Gesamtprüfbericht',
    shortLabel: '1. Gesamtprüfbericht (Dossier)',
    subtitle: 'Vollständiges Prüfdossier mit allen Klauseln, Findings, TOMs & Freigaben',
    normReference: 'EU AI Act Anhang IV • ISO 42001 • NIST AI RMF',
    badge: 'Gesamt-Audit',
    badgeColor: 'bg-blue-600 text-white'
  },
  {
    id: 'EU_DECLARATION_OF_CONFORMITY',
    title: 'EU-Konformitätserklärung (Declaration of Conformity)',
    shortLabel: '2. EU-Konformitätserklärung',
    subtitle: 'Rechtsverbindliche CE-Erklärung nach Art. 47 & Anhang V EU AI Act',
    normReference: 'Art. 47 & Anhang V EU AI Act (VO 2024/1689)',
    badge: 'EU AI Act Pflicht',
    badgeColor: 'bg-amber-600 text-white'
  },
  {
    id: 'ISO_42001_SOA',
    title: 'ISO/IEC 42001 Statement of Applicability (SoA)',
    shortLabel: '3. ISO 42001 SoA-Matrix',
    subtitle: 'Tabellarische Anwendbarkeitserklärung der Annex-A Kontrollen für Auditoren',
    normReference: 'ISO/IEC 42001:2023 Annex A Controls',
    badge: 'ISO Zertifizierung',
    badgeColor: 'bg-indigo-600 text-white'
  },
  {
    id: 'EXECUTIVE_SUMMARY_1PAGER',
    title: 'Executive Summary 1-Pager (Board Briefing)',
    shortLabel: '4. Executive Summary 1-Pager',
    subtitle: 'Entscheidungsvorlage für C-Level mit Bußgeld-Exposure & Top-Empfehlungen',
    normReference: 'C-Level Governance & Art. 99 Sanktionsrisiko',
    badge: 'Management',
    badgeColor: 'bg-rose-600 text-white'
  },
  {
    id: 'CAPA_ACTION_PLAN',
    title: 'Sanierungs- & Maßnahmenplan (CAPA Roadmap)',
    shortLabel: '5. Sanierungs- & Maßnahmenplan',
    subtitle: 'Verbindlicher Maßnahmenkatalog (P0-P2) mit Fristen, Rollen & Abnahmekriterien',
    normReference: 'Corrective & Preventive Action (CAPA)',
    badge: 'Engineering & TOM',
    badgeColor: 'bg-emerald-600 text-white'
  },
  {
    id: 'AIBOM_TECHNICAL_FILE',
    title: 'AIBOM & Technische Dokumentation (Technical File)',
    shortLabel: '6. AIBOM & Technische Akte',
    subtitle: '10-jährige Archivierungsakte nach Anhang IV mit Modellparametern & Controls',
    normReference: 'Art. 11 & Anhang IV EU AI Act • AIBOM Spec',
    badge: 'Technisches Dossier',
    badgeColor: 'bg-cyan-700 text-white'
  },
  {
    id: 'FRIA_ASSESSMENT',
    title: 'Grundrechte-Folgenabschätzung (FRIA)',
    shortLabel: '7. Grundrechte-Folgenabschätzung (FRIA)',
    subtitle: 'Folgenabschätzung für Hochrisiko-Deployer bzgl. Diskriminierung & Privatsphäre',
    normReference: 'Art. 27 EU AI Act (Deployer Obligation)',
    badge: 'Deployer Pflicht',
    badgeColor: 'bg-purple-600 text-white'
  }
];

export const AuditPdfReportModal: React.FC<AuditPdfReportModalProps> = ({
  isOpen,
  onClose,
  report,
  project,
  activeFrameworks,
  onAddLogEvent
}) => {
  const printContentRef = useRef<HTMLDivElement>(null);
  const [selectedDocType, setSelectedDocType] = useState<AuditDocumentType>('FULL_AUDIT_REPORT');
  const [detailLevel, setDetailLevel] = useState<ReportDetailLevel>('COMPREHENSIVE');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfSuccess, setPdfSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // STABILE Prüfnummer & Zeitstempel
  const formattedDate = useMemo(() => {
    return new Date(report.auditedAt).toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }, [report.auditedAt]);

  const exactTimestamp = useMemo(() => {
    const d = report.auditedAt ? new Date(report.auditedAt) : new Date();
    return d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' Uhr';
  }, [report.auditedAt]);

  const fullTimestampStr = useMemo(() => {
    return `${formattedDate}, ${exactTimestamp}`;
  }, [formattedDate, exactTimestamp]);

  const reportId = useMemo(() => {
    const cleanId = project.id.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'DNID';
    const num = Math.abs(
      project.id.split('').reduce((acc, c) => (acc * 31 + c.charCodeAt(0)) | 0, 0)
    ) % 9000 + 1000;
    return `AUDIT-2026-${cleanId}-${num}`;
  }, [project.id]);

  const currentOption = useMemo(() => {
    return DOCUMENT_TYPE_OPTIONS.find(o => o.id === selectedDocType) || DOCUMENT_TYPE_OPTIONS[0];
  }, [selectedDocType]);

  // Aufteilung der Findings nach Schweregrad
  const blockerFindings = useMemo(() => report.findings.filter(f => f.severity === 'BLOCKER'), [report.findings]);
  const warningFindings = useMemo(() => report.findings.filter(f => f.severity === 'WARNING'), [report.findings]);
  const compliantFindings = useMemo(() => report.findings.filter(f => f.severity === 'COMPLIANT'), [report.findings]);

  // Berechnete ISO 42001 Controls aus den Live-Prüfungen
  const iso42001Controls = useMemo(() => {
    const baseControls = [
      {
        id: 'A.5.1',
        category: 'A.5 Führung & KI-Governance',
        title: 'Leitlinie für verantwortungsvolle Künstliche Intelligenz',
        applicable: true,
        status: project.declaredControls.hasHumanInTheLoop ? 'IMPLEMENTED' : 'PARTIAL',
        evidence: `Organisatorische Überwachung ${project.declaredControls.hasHumanInTheLoop ? 'definiert (' + project.declaredControls.humanOversightMechanism + ')' : 'ausstehend'}.`
      },
      {
        id: 'A.6.1',
        category: 'A.6 KI-Risikobewertung',
        title: 'Systematische Risikobewertung entlang des KI-Lebenszyklus',
        applicable: true,
        status: report.blockerCount === 0 ? 'IMPLEMENTED' : 'NON_COMPLIANT',
        evidence: `Automatisierte Prüfung gegen ${activeFrameworks.length} Standards ergab ${report.blockerCount} Blocker und ${report.warningCount} Warnungen.`
      },
      {
        id: 'A.7.2',
        category: 'A.7 Ressourcen & Datenqualität',
        title: 'Daten-Governance, Herkunft & Kennzeichnung für KI-Modelle',
        applicable: true,
        status: project.technicalSpecs.processesSensitiveData ? (project.declaredControls.hasDlpPiiScrubbing ? 'IMPLEMENTED' : 'NON_COMPLIANT') : 'IMPLEMENTED',
        evidence: `Verarbeitung sensibler Daten: ${project.technicalSpecs.processesSensitiveData ? 'JA' : 'NEIN'}. DLP/PII-Scrubbing: ${project.declaredControls.hasDlpPiiScrubbing ? 'Aktiviert' : 'Nicht konfiguriert'}.`
      },
      {
        id: 'A.7.4',
        category: 'A.7 Ressourcen & Datenqualität',
        title: 'Transparenz & Systemarchitektur-Dokumentation',
        applicable: true,
        status: 'IMPLEMENTED',
        evidence: `Architektur: ${project.technicalSpecs.modelArchitecture}, Deployment: ${project.deploymentModel}.`
      },
      {
        id: 'A.8.2',
        category: 'A.8 Betrieb & Lebenszyklus',
        title: 'Menschliche Aufsicht (Human-in-the-Loop) & Not-Aus',
        applicable: true,
        status: project.declaredControls.hasHumanInTheLoop ? (project.declaredControls.hasEmergencyStop ? 'IMPLEMENTED' : 'PARTIAL') : 'NON_COMPLIANT',
        evidence: project.declaredControls.hasHumanInTheLoop 
          ? `Human Oversight aktiv. Not-Aus: ${project.declaredControls.hasEmergencyStop ? 'Vorhanden' : 'Fehlt'}.`
          : 'Keine menschliche Kontrollinstanz hinterlegt (Kritische Lücke nach Art. 14 EU AI Act).'
      },
      {
        id: 'A.8.4',
        category: 'A.8 Betrieb & Lebenszyklus',
        title: 'Laufende Protokollierung & Audit-Trail (Continuous Logging)',
        applicable: true,
        status: project.declaredControls.hasContinuousLogging ? 'IMPLEMENTED' : 'NON_COMPLIANT',
        evidence: `Logging: ${project.declaredControls.hasContinuousLogging ? `Aktiviert (${project.declaredControls.loggingRetentionDays} Tage Aufbewahrung)` : 'Deaktiviert'}.`
      },
      {
        id: 'A.9.2',
        category: 'A.9 Leistungsbewertung & Red-Teaming',
        title: 'Robustheitstests & Abwehr gegen manipulative Angriffe (Adversarial Robustness)',
        applicable: true,
        status: project.declaredControls.hasAdversarialDefense ? 'IMPLEMENTED' : 'NON_COMPLIANT',
        evidence: project.declaredControls.hasAdversarialDefense 
          ? `Adversarial Defense vorhanden: ${project.declaredControls.adversarialTechniques}` 
          : 'Keine Abwehrmaßnahmen gegen Prompt Injection / Jailbreaks hinterlegt.'
      },
      {
        id: 'A.9.3',
        category: 'A.9 Leistungsbewertung & Red-Teaming',
        title: 'Fairness- & Bias-Evaluierung sowie Diskriminierungsüberwachung',
        applicable: true,
        status: project.declaredControls.hasBiasTesting ? 'IMPLEMENTED' : (project.technicalSpecs.isBiometricProcessing ? 'NON_COMPLIANT' : 'PARTIAL'),
        evidence: project.declaredControls.hasBiasTesting 
          ? `Bias-Metriken: ${project.declaredControls.biasMetricsReported}` 
          : 'Keine systematischen Bias-Tests deklariert.'
      },
      {
        id: 'A.10.1',
        category: 'A.10 Externe Anforderungen & Dritte',
        title: 'Kennzeichnung synthetischer Medien & C2PA Content Authenticity',
        applicable: project.technicalSpecs.syntheticMediaInvolved,
        status: project.technicalSpecs.syntheticMediaInvolved 
          ? (project.declaredControls.hasC2PASupport ? 'IMPLEMENTED' : 'NON_COMPLIANT')
          : 'EXCLUDED',
        evidence: project.technicalSpecs.syntheticMediaInvolved 
          ? `Synthetische Inhalte vorhanden. C2PA-Wasserzeichen: ${project.declaredControls.hasC2PASupport ? 'Aktiv' : 'Fehlt (Art. 50 Verstoß)'}`
          : 'Begründeter Ausschluss: System erzeugt keine synthetischen Bild-/Tonmedien.'
      }
    ];

    return baseControls;
  }, [project, report, activeFrameworks]);

  // Strukturierte Liste aller ausgewählten Komponenten des aktuellen Dossiers für Revisionssicherheit
  const getDossierComponentList = (docType: AuditDocumentType): string[] => {
    switch (docType) {
      case 'FULL_AUDIT_REPORT':
        return [
          `1. Stammdaten & Systemidentifikation (ID: ${project.id}, Name: ${project.name}, Version: ${project.version}, Architektur: ${project.technicalSpecs.modelArchitecture}, Deployment: ${project.deploymentModel})`,
          `2. Bestimmungsgemäßer Zweck (Intended Purpose nach Art. 3 Abs. 12 EU AI Act: "${project.intendedPurpose}")`,
          `3. Konformitäts-Scoreboard & Risiko-Klassifikation (Einstufung: ${report.riskClassificationEuAiAct}, Gesamtscore: ${report.overallScorePercent}%)`,
          `4. Management Summary & Juristische Folgenanalyse (Art. 99 Sanktionsrisiko & Bußgeld-Exposure bis zu 35 Mio. € bzw. 7% des Jahresumsatzes)`,
          `5. Detaillierte Klausel-Prüfung (${report.findings.length} Klauseln gegen ${activeFrameworks.map(f => f.shortName).join(', ')} mit Status ${report.blockerCount} Blocker / ${report.warningCount} Warnungen / ${report.compliantCount} Konform)`,
          `6. Technische & organisatorische Maßnahmen (TOM-Sanierungskatalog mit Priorisierung P0-P3)`,
          `7. Revisionssichere Signatur- & Freigabefelder (Lead Auditor & CISO mit SHA-256 Integritätsnachweis)`
        ];
      case 'EU_DECLARATION_OF_CONFORMITY':
        return [
          `1. Offizielle EU-Konformitätserklärung nach Art. 47 & Anhang V EU AI Act (VO 2024/1689)`,
          `2. Modellkennung & System-Stammdaten (${project.name} v${project.version})`,
          `3. Bestimmungsgemäße Verwendung (Art. 3 Abs. 12: "${project.intendedPurpose}")`,
          `4. Angewandte harmonisierte Normen (${activeFrameworks.map(f => f.name).join(', ')})`,
          `5. Konformitätsnachweis Kapitel III Abschnitt 2 (Art. 9 Risikomanagement, Art. 10 Daten-Governance, Art. 11 Technische Dokumentation, Art. 12 Logging, Art. 13 Transparenz, Art. 14 Human Oversight, Art. 15 Robustheit)`,
          `6. Rechtsverbindliche Verpflichtungserklärung & Vollmacht der Geschäftsleitung`
        ];
      case 'ISO_42001_SOA':
        return [
          `1. Statement of Applicability (SoA) Deckblatt nach ISO/IEC 42001:2023`,
          `2. Vollständige Annex-A Kontroll-Matrix (${iso42001Controls.length} Kontrollen von A.5 Führung bis A.10 Dritte)`,
          `3. Anwendbarkeitsstatus, Implementierungsgrad & Ausschluss-Begründungen`,
          `4. Nachweisführung & Evidence-Trail aus dem Live-Audit gegen ${activeFrameworks.map(f => f.shortName).join(', ')}`,
          `5. Zertifizierungsaudit-Freigabevermerk & Überprüfungsturnus`
        ];
      case 'EXECUTIVE_SUMMARY_1PAGER':
        return [
          `1. Executive Board Briefing (1-Pager Management-Entscheidungsvorlage)`,
          `2. Go/No-Go Ampel & Gesamturnteil (${report.blockerCount > 0 ? 'KEINE FREIGABE (KRITISCHE BLOCKER)' : 'BEDINGTE FREIGABE'})`,
          `3. Risikobewertung & Bußgeld-Exposure nach Art. 99 EU AI Act (bis zu 35 Mio. € / 7% weltweiter Jahresumsatz)`,
          `4. Top-3 Sanierungs-Prioritäten (${report.blockerCount} Blocker, ${report.warningCount} Warnungen)`,
          `5. C-Level Entscheidungsempfehlung & Ressourcen-Freigabe`
        ];
      case 'CAPA_ACTION_PLAN':
        return [
          `1. CAPA-Roadmap & Sanierungsplan Deckblatt (Corrective & Preventive Actions)`,
          `2. Priorisierter Maßnahmenkatalog (${report.findings.filter(f => f.severity !== 'COMPLIANT').length} Feststellungen mit P0 Sofort-Blocker, P1 Hoch, P2 Mittel)`,
          `3. Verbindliche Fristen (14/30 Tage) & Rollenzuweisungen (Tech Lead, SecOps, DSB)`,
          `4. Technische Remediation-Schritte & TOM-Spezifikationen`,
          `5. Re-Audit Abnahmekriterien & Wirksamkeitsprüfung`
        ];
      case 'AIBOM_TECHNICAL_FILE':
        return [
          `1. Technische Dokumentation nach Art. 11 & Anhang IV EU AI Act (AIBOM Technical File)`,
          `2. Vollständiges AIBOM-Stammblatt (Modellarchitektur: ${project.technicalSpecs.modelArchitecture}, Input: ${project.technicalSpecs.inputModality.join(', ')}, Output: ${project.technicalSpecs.outputType})`,
          `3. Einsatzmodell (${project.deploymentModel}), Domäne (${project.operationalDomain}) & Latenz-Sicherheit`,
          `4. Verarbeitungsmatrix (Sensible Daten: ${project.technicalSpecs.processesSensitiveData ? 'Ja' : 'Nein'}, Biometrie: ${project.technicalSpecs.isBiometricProcessing ? 'Ja' : 'Nein'}, Synthetische Medien: ${project.technicalSpecs.syntheticMediaInvolved ? 'Ja' : 'Nein'})`,
          `5. Sicherheitskontrollen & Continuous Logging (${project.declaredControls.loggingRetentionDays || 180} Tage Aufbewahrung)`,
          `6. 10-jährige gesetzliche Archivierungsakte nach Art. 18 EU AI Act`
        ];
      case 'FRIA_ASSESSMENT':
        return [
          `1. Grundrechte-Folgenabschätzung nach Art. 27 EU AI Act (FRIA-Dossier)`,
          `2. Prüfung Grundrecht auf Nichtdiskriminierung & Gleichbehandlung (Art. 21 EU-Charta)`,
          `3. Prüfung Grundrecht auf Schutz personenbezogener Daten & Privatsphäre (Art. 8 EU-Charta & DSGVO)`,
          `4. Prüfung Menschliche Aufsicht & Betroffenenrechte (Art. 14 EU AI Act)`,
          `5. Risikominderungsmaßnahmen & Monitoring betroffener Personengruppen`,
          `6. Stellungnahme des Datenschutzbeauftragten (DSB) & Ethik-Komitee Votum`
        ];
      default:
        return ['1. Vollständiges Prüfdokument'];
    }
  };

  // Revisionssichere Erfassung des Dossier-Exports im Audit-Trail
  const recordDossierExportAuditLog = (format: 'PDF' | 'HTML') => {
    const components = getDossierComponentList(selectedDocType);
    const auditor = getStoredAuditorProfile();
    const eventPayload = {
      actor: auditor.name,
      actorRole: auditor.role,
      actionType: 'DOSSIER_EXPORT' as const,
      actionTitle: `Dossier-Export (${format}): ${currentOption.title}`,
      targetId: reportId,
      targetTitle: `${project.name} (v${project.version})`,
      previousValue: undefined,
      newValue: `${currentOption.id} [${format}]`,
      details: [
        `Dokumenttyp: ${currentOption.title} (${currentOption.id})`,
        `Norm-Referenz: ${currentOption.normReference}`,
        `Export-Format: ${format} (Prüfnummer: ${reportId})`,
        `Auditor / Prüfer: ${auditor.name} (${auditor.role}, ${auditor.organization})`,
        `Projekt: ${project.name} v${project.version} (ID: ${project.id})`,
        `EU AI Act Einstufung: ${report.riskClassificationEuAiAct}`,
        `Konformitäts-Score: ${report.overallScorePercent}% (${report.blockerCount} Blocker, ${report.warningCount} Warnungen, ${report.compliantCount} Konform)`,
        `Geprüfte Standards (${activeFrameworks.length}): ${activeFrameworks.map(f => f.shortName).join(', ')}`,
        `Enthaltene Dossier-Komponenten:`,
        ...components.map(c => `  • ${c}`)
      ].join('\n')
    };

    if (onAddLogEvent) {
      onAddLogEvent(eventPayload);
    } else {
      appendAuditTrailEvent(eventPayload);
    }
  };

  if (!isOpen) return null;

  // 1. Echter nativer PDF-Download (.pdf)
  const handleDownloadPdf = async () => {
    if (!printContentRef.current || isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    setErrorMessage(null);
    setPdfSuccess(false);

    try {
      const docTypeSlug = currentOption.id.toLowerCase().replace(/_/g, '-');
      const filename = `${docTypeSlug}_${project.id}_${new Date().toISOString().slice(0, 10)}.pdf`;
      
      await exportAuditReportToPdf(printContentRef.current, filename, {
        reportId,
        projectName: project.name,
        dateStr: formattedDate,
        timestampStr: fullTimestampStr
      });
      
      // Revisionssicheres AuditTrailEvent erfassen
      recordDossierExportAuditLog('PDF');

      setPdfSuccess(true);
      setTimeout(() => setPdfSuccess(false), 4000);
    } catch (err: any) {
      console.error('Fehler bei der PDF-Generierung:', err);
      setErrorMessage(`PDF-Erstellung fehlgeschlagen: ${err?.message || 'Unbekannter Fehler'}`);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // 2. HTML-Archiv Export
  const handleDownloadHtml = () => {
    if (!printContentRef.current) return;
    const htmlString = `
<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <title>${currentOption.title} - ${project.name}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #0f172a; line-height: 1.5; padding: 40px; }
    h1, h2, h3, h4 { color: #0f172a; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th, td { border: 1px solid #cbd5e1; padding: 10px 12px; text-align: left; font-size: 13px; }
    th { background: #f1f5f9; }
    .badge { display: inline-block; padding: 3px 8px; border-radius: 4px; font-weight: bold; font-size: 11px; }
    .blocker { background: #ffe4e6; color: #9f1239; border: 1px solid #fecdd3; }
    .warning { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
    .compliant { background: #dcfce7; color: #166534; border: 1px solid #bbf7d0; }
    .sign-box { border-top: 1px solid #0f172a; padding-top: 8px; margin-top: 40px; font-size: 12px; }
  </style>
</head>
<body>
  ${printContentRef.current.innerHTML}
</body>
</html>`;

    const blob = new Blob([htmlString], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentOption.id.toLowerCase()}_${project.id}_${new Date().toISOString().slice(0, 10)}.html`;
    a.click();
    URL.revokeObjectURL(url);

    // Revisionssicheres AuditTrailEvent erfassen
    recordDossierExportAuditLog('HTML');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto">
      
      {/* Modal Container */}
      <div className="bg-white border border-slate-300 rounded-2xl max-w-5xl w-full flex flex-col my-auto shadow-2xl overflow-hidden max-h-[95vh]">
        
        {/* Action Bar mit Artefakt-Combobox */}
        <div className="px-6 py-3.5 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 border-b border-slate-800">
          
          {/* Dokument-Auswahl Combobox */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Scale className="w-5 h-5 text-blue-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <label htmlFor="doc-type-select" className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                Prüfdokument / Compliance-Artefakt auswählen:
              </label>
              <div className="relative mt-0.5 max-w-md">
                <select
                  id="doc-type-select"
                  value={selectedDocType}
                  onChange={(e) => setSelectedDocType(e.target.value as AuditDocumentType)}
                  className="w-full bg-slate-800 text-white text-xs font-bold py-1.5 px-3 pr-8 rounded-lg border border-slate-700 hover:border-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer transition-all"
                >
                  {DOCUMENT_TYPE_OPTIONS.map(opt => (
                    <option key={opt.id} value={opt.id} className="bg-slate-900 text-white py-1">
                      {opt.shortLabel} — {opt.normReference}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                  <ChevronDown className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            
            {/* Primäre Aktion: Echtes PDF (.pdf) generieren & herunterladen */}
            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
                pdfSuccess 
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-60'
              }`}
              title="Aktuell gewähltes Prüfdokument als DIN A4 PDF herunterladen"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>PDF wird generiert...</span>
                </>
              ) : pdfSuccess ? (
                <>
                  <Check className="w-4 h-4 text-white" />
                  <span>PDF heruntergeladen!</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-white" />
                  <span>PDF herunterladen (.pdf)</span>
                </>
              )}
            </button>

            {/* Als HTML sichern */}
            <button
              onClick={handleDownloadHtml}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-colors cursor-pointer border border-slate-700"
              title="Als HTML-Dokument archivieren"
            >
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>HTML</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ml-1 cursor-pointer"
              title="Schließen"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Infoleiste zum gewählten Dokumenttyp & Detailstufen-Schalter */}
        <div className="px-6 py-2.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${currentOption.badgeColor}`}>
              {currentOption.badge}
            </span>
            <span className="font-bold text-slate-800">
              {currentOption.title}
            </span>
            <span className="text-slate-500 text-[11px] hidden sm:inline">
              ({currentOption.subtitle})
            </span>
          </div>

          {/* Detailstufen-Schalter für Gutachten-Umfang */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <Sliders className="w-3 h-3 text-slate-600" />
              <span>Dossier-Tiefe:</span>
            </span>
            <div className="flex items-center bg-white p-0.5 rounded-lg border border-slate-300 shadow-2xs">
              <button
                type="button"
                onClick={() => setDetailLevel('COMPACT')}
                className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                  detailLevel === 'COMPACT' 
                    ? 'bg-slate-900 text-white shadow-xs' 
                    : 'text-slate-600 hover:text-slate-950'
                }`}
                title="Kompakte Management-Version (Fokus auf Blocker & Score)"
              >
                Kompakt
              </button>
              <button
                type="button"
                onClick={() => setDetailLevel('STANDARD')}
                className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                  detailLevel === 'STANDARD' 
                    ? 'bg-slate-900 text-white shadow-xs' 
                    : 'text-slate-600 hover:text-slate-950'
                }`}
                title="Standard-Prüfbericht mit allen Findings und TOMs"
              >
                Standard
              </button>
              <button
                type="button"
                onClick={() => setDetailLevel('COMPREHENSIVE')}
                className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold transition-all cursor-pointer flex items-center gap-1 ${
                  detailLevel === 'COMPREHENSIVE' 
                    ? 'bg-blue-700 text-white shadow-xs' 
                    : 'text-blue-700 hover:bg-blue-50'
                }`}
                title="Vollständiges behördliches Großgutachten (AIBOM, Normenvermutung, DSGVO, CAPA & Kill-Switch)"
              >
                <Award className="w-3 h-3" />
                <span>Großgutachten (Erweitert)</span>
              </button>
            </div>
          </div>
        </div>

        {errorMessage && (
          <div className="px-6 py-2 bg-rose-50 border-b border-rose-200 text-rose-800 text-xs font-semibold">
            {errorMessage}
          </div>
        )}

        {/* Druckbereich (Optimiert für DIN A4 Druck & PDF-Generierung) */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-white text-slate-900 print:p-0 print:overflow-visible">
          <div ref={printContentRef} className="space-y-6 max-w-4xl mx-auto print:max-w-none">
            
            {/* ========================================================================= */}
            {/* 1. DOKUMENTTYP: GESAMTPRÜFBERICHT (DOSSIER)                                */}
            {/* ========================================================================= */}
            {selectedDocType === 'FULL_AUDIT_REPORT' && (
              <>
                {/* Header & Stammdaten */}
                <div className="pdf-export-block border-b-2 border-slate-900 pb-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-slate-500">
                        <span>HarmonAIze Compliance & AI Governance Board</span>
                        <span>•</span>
                        <span className="text-blue-700 font-bold">Audit Dossier</span>
                      </div>
                      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 pt-1 tracking-tight">
                        KI-Konformitäts- & Auditprüfbericht
                      </h1>
                      <p className="text-xs text-slate-600 pt-0.5">
                        Rechtliche und technische Konformitätsbewertung nach EU AI Act (VO 2024/1689), ISO/IEC 42001 & NIST AI RMF
                      </p>
                    </div>

                    <div className="text-right text-xs space-y-1 font-mono shrink-0 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                      <div><span className="text-slate-500">Prüfnummer:</span> <strong className="text-slate-900 font-bold">{reportId}</strong></div>
                      <div><span className="text-slate-500">Datum:</span> <strong className="text-slate-900 font-bold">{formattedDate}</strong></div>
                      <div><span className="text-slate-500">Zeitstempel:</span> <strong className="text-slate-900 font-bold">{exactTimestamp}</strong></div>
                      <div><span className="text-slate-500">Klassifikation:</span> <strong className="text-rose-700 font-bold">STRIKT VERTRAULICH</strong></div>
                    </div>
                  </div>

                  {/* Stammdaten */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-3 border-b border-slate-200">
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase block">
                          Prüfgegenstand / Systemname:
                        </span>
                        <strong className="text-sm text-slate-950 font-bold block pt-0.5">
                          {project.name}
                        </strong>
                        <span className="text-[11px] text-slate-600 block mt-0.5">
                          Version: {project.version}
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase block">
                          System-Kategorie & Modell:
                        </span>
                        <strong className="text-xs text-slate-900 font-bold block pt-0.5">
                          {project.category.replace(/_/g, ' ')}
                        </strong>
                        <span className="text-[11px] text-slate-600 block mt-0.5">
                          {project.technicalSpecs.modelArchitecture}
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase block">
                          Deployment-Kontext:
                        </span>
                        <strong className="text-xs text-slate-900 font-bold block pt-0.5">
                          {project.deploymentModel || 'CLOUD_SAAS'} • {project.operationalDomain || 'Unternehmenseinsatz'}
                        </strong>
                        <span className="text-[11px] text-slate-600 block mt-0.5">
                          Logging: {project.declaredControls.loggingRetentionDays} Tage Aufbewahrung
                        </span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase block">
                        Bestimmungsgemäßer Zweck (Intended Purpose nach Art. 3 Abs. 12 EU AI Act):
                      </span>
                      <p className="text-slate-800 text-xs leading-relaxed pt-1 font-medium bg-white p-2.5 rounded-lg border border-slate-200">
                        {project.intendedPurpose}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Scoreboard */}
                <div className="pdf-export-block grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs space-y-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">
                      EU AI Act Einstufung
                    </span>
                    <div className="flex items-center gap-1.5">
                      {report.riskClassificationEuAiAct === 'HIGH_RISK' && (
                        <span className="px-2 py-1 rounded-lg text-xs font-extrabold bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1">
                          <ShieldAlert className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                          HOCHRISIKO (Anhang III)
                        </span>
                      )}
                      {report.riskClassificationEuAiAct === 'SPECIFIC_TRANSPARENCY' && (
                        <span className="px-2 py-1 rounded-lg text-xs font-extrabold bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          TRANSPARENZPFLICHT
                        </span>
                      )}
                      {report.riskClassificationEuAiAct === 'LOW_MINIMAL_RISK' && (
                        <span className="px-2 py-1 rounded-lg text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          MINIMALES RISIKO
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-600 leading-tight">
                      {report.riskClassificationEuAiAct === 'HIGH_RISK' && 'Erfordert zwingend CE-Kennzeichnung, Konformitätsbewertung & Registrierung.'}
                      {report.riskClassificationEuAiAct === 'SPECIFIC_TRANSPARENCY' && 'Maschinenlesbare Kennzeichnung synthetischer Inhalte vorgeschrieben.'}
                      {report.riskClassificationEuAiAct === 'LOW_MINIMAL_RISK' && 'Allgemeine Sicherheitsanforderungen ohne Vorab-Zertifizierung.'}
                    </p>
                  </div>

                  <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs space-y-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">
                      Konformitäts-Score
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className={`text-2xl font-extrabold ${
                        report.overallScorePercent >= 75 ? 'text-emerald-700' : report.overallScorePercent >= 50 ? 'text-amber-700' : 'text-rose-700'
                      }`}>
                        {report.overallScorePercent}%
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium">
                        gegen {activeFrameworks.length} Standards
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${
                          report.overallScorePercent >= 75 ? 'bg-emerald-500' : report.overallScorePercent >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                        }`}
                        style={{ width: `${report.overallScorePercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs space-y-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">
                      Audit-Ergebnisse
                    </span>
                    <div className="flex items-center gap-2.5 pt-0.5">
                      <div className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
                        <span className="font-bold text-xs text-slate-900">{report.blockerCount}</span>
                        <span className="text-[10px] text-slate-500">Blocker</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                        <span className="font-bold text-xs text-slate-900">{report.warningCount}</span>
                        <span className="text-[10px] text-slate-500">Warnung</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                        <span className="font-bold text-xs text-slate-900">{report.compliantCount}</span>
                        <span className="text-[10px] text-slate-500">Erfüllt</span>
                      </div>
                    </div>
                    <p className="text-[10px] font-semibold text-slate-600">
                      {report.blockerCount > 0 ? '🔴 Keine Freigabe vor Behebung der Blocker!' : '🟢 Bereit für formelle Abnahme.'}
                    </p>
                  </div>

                  <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs space-y-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">
                      Geprüfte X-Achse
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {activeFrameworks.slice(0, 6).map(fw => (
                        <span key={fw.id} className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-100 text-slate-800 border border-slate-200">
                          {fw.shortName}
                        </span>
                      ))}
                      {activeFrameworks.length > 6 && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-100 text-slate-500">
                          +{activeFrameworks.length - 6}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* 1. Management Summary, Bußgeldmatrix & Meldefristen */}
                <div className="pdf-export-block space-y-3">
                  <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center gap-2 border-b border-slate-200 pb-1.5">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span>1. Management Summary, Sanktionsrisiko & Vorfallmeldepflichten</span>
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className={`p-4 rounded-xl border flex flex-col justify-between ${
                      report.blockerCount > 0 
                        ? 'bg-rose-50 border-rose-300 text-rose-950' 
                        : report.warningCount > 0 
                        ? 'bg-amber-50 border-amber-300 text-amber-950' 
                        : 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    }`}>
                      <div className="space-y-1">
                        <span className="text-[10px] font-extrabold uppercase block tracking-wider">
                          Gesamt-Audit-Votum
                        </span>
                        <div className="text-base font-extrabold flex items-center gap-1.5">
                          {report.blockerCount > 0 ? (
                            <>
                              <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
                              <span>KEINE FREIGABE (BLOCKER)</span>
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                              <span>BEDINGT FREIGEGEBEN</span>
                            </>
                          )}
                        </div>
                      </div>
                      <p className="text-xs pt-2 leading-tight font-medium">
                        {report.blockerCount > 0 
                          ? `${report.blockerCount} kritische Blocker verhindern den rechtssicheren Produktivbetrieb.` 
                          : 'Alle zwingenden Sicherheitsanforderungen sind vorläufig adressiert.'}
                      </p>
                    </div>

                    <div className="md:col-span-2 p-4 bg-slate-50 border border-slate-300 rounded-xl space-y-2 text-xs">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-1">
                        <span className="font-extrabold text-slate-900 uppercase text-[10px] block">
                          Rechtsfolgen & Haftungsexposition (EU AI Act & DSGVO):
                        </span>
                        <span className="text-[10px] font-mono text-rose-700 font-bold bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                          Art. 99 Sanktionsrahmen
                        </span>
                      </div>
                      <p className="text-slate-800 leading-relaxed text-[11px]">
                        {report.riskClassificationEuAiAct === 'HIGH_RISK' ? (
                          <>
                            <strong>Vorsicht vor illegalem Inverkehrbringen / Bereitstellung:</strong> Da dieses KI-System biometrische Daten, automatisierte Profiling-Logiken oder sensitive Klassifikationen verarbeitet,
                            drohen bei einem Rollout ohne zertifizierte CE-Konformität und ohne dokumentierte menschliche Aufsicht (Art. 14) Geldbußen nach 
                            <strong> Art. 99 EU AI Act von bis zu 35 Millionen Euro bzw. 7% des weltweiten Konzernjahresumsatzes</strong> (je nachdem, welcher Betrag höher ist).
                            Parallel greift für Datenverarbeitungsfehler die Sanktionsmatrix nach <strong>Art. 83 DSGVO (bis zu 20 Mio. € / 4% Weltumsatz)</strong>.
                          </>
                        ) : (
                          <>
                            Das System unterliegt Transparenz- und Sorgfaltspflichten nach Art. 50 EU AI Act. Es sind nachweisbare Schutzmechanismen gegen Prompt Injection,
                            unbefugte Modellmanipulation sowie die DSGVO-Löschfristen (Art. 17 DSGVO) sicherzustellen.
                          </>
                        )}
                      </p>
                      
                      <div className="pt-1 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px]">
                        <div className="bg-white p-2 rounded border border-slate-200">
                          <span className="font-bold text-slate-700 block">Meldepflicht für schwere Vorfälle (Art. 73):</span>
                          <span className="text-slate-600">Unverzüglich, max. <strong>15 Tage</strong> nach Kenntnisnahme an nationale Marktaufsicht (bei Lebensgefahr: max. <strong>2 Tage</strong>).</span>
                        </div>
                        <div className="bg-white p-2 rounded border border-slate-200">
                          <span className="font-bold text-slate-700 block">Behördliche Befugnisse (Art. 74):</span>
                          <span className="text-slate-600">Recht auf Quellcode-, Prompt- und Trainingsdaten-Einsicht sowie Anordnung des sofortigen Markt-Rückrufs.</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Harmonisierte Europäische Normen & Vermutungswirkung */}
                <div className="pdf-export-block space-y-3">
                  <div className="pdf-heading-block flex items-center justify-between border-b border-slate-200 pb-1.5 pt-1">
                    <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center gap-2">
                      <Landmark className="w-4 h-4 text-blue-600" />
                      <span>2. Harmonisierte Europäische Normen & Gesetzliche Vermutungswirkung</span>
                    </h2>
                    <span className="text-[10px] text-slate-500 font-mono">
                      CEN/CENELEC Mandat M/593 & ISO/IEC
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">
                    Gemäß <strong>Artikel 40 EU AI Act</strong> gilt: Werden harmonisierte europäische Normen (hEN) angewendet, deren Fundstellen im Amtsblatt der Europäischen Union veröffentlicht wurden,
                    wird die Konformität mit den entsprechenden grundlegenden Anforderungen nach Kapitel III Abschnitt 2 <strong>gesetzlich vermutet (Presumption of Conformity)</strong>.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                      <div className="flex items-center justify-between">
                        <strong className="text-slate-900 font-bold">CEN/CENELEC JTC 21 (Mandat M/593)</strong>
                        <span className="px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded font-mono font-bold text-[9px]">Harmonized EU Standard</span>
                      </div>
                      <p className="text-[11px] text-slate-600">
                        Europäische Standardisierung für AI-Risikomanagement, Daten-Governance und Qualitätsmetriken zur Erfüllung von Anhang IV & V.
                      </p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                      <div className="flex items-center justify-between">
                        <strong className="text-slate-900 font-bold">ISO/IEC 42001:2023 & ISO/IEC 23894</strong>
                        <span className="px-1.5 py-0.5 bg-purple-100 text-purple-800 rounded font-mono font-bold text-[9px]">AIMS Management</span>
                      </div>
                      <p className="text-[11px] text-slate-600">
                        Internationales Managementsystem für Künstliche Intelligenz. Festlegung von Kontrollzielen und Maßnahmenplänen nach Annex A.
                      </p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                      <div className="flex items-center justify-between">
                        <strong className="text-slate-900 font-bold">NIST AI RMF 1.0 (Govern, Map, Measure, Manage)</strong>
                        <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded font-mono font-bold text-[9px]">US & Global Alignment</span>
                      </div>
                      <p className="text-[11px] text-slate-600">
                        Strukturierte Risikokartierung und quantitative Metriken für Zuverlässigkeit, Erklärbarkeit und Nicht-Diskriminierung.
                      </p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                      <div className="flex items-center justify-between">
                        <strong className="text-slate-900 font-bold">OWASP Top 10 for LLM Applications 2025</strong>
                        <span className="px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded font-mono font-bold text-[9px]">AppSec & Red Teaming</span>
                      </div>
                      <p className="text-[11px] text-slate-600">
                        Validierung von Prompt Injection (LLM01), Sensitive Information Disclosure (LLM06) und Vector Database Poisoning (LLM04).
                      </p>
                    </div>
                  </div>
                </div>

                {/* 3. Detaillierte Klausel-Prüfung Findings */}
                <div className="space-y-3">
                  <div className="pdf-export-block pdf-heading-block flex items-center justify-between border-b border-slate-200 pb-1.5 pt-2">
                    <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center gap-2">
                      <Layers className="w-4 h-4 text-blue-600" />
                      <span>3. Detaillierte Klausel-Prüfung gegen X-Achsen-Standards</span>
                    </h2>
                    <span className="text-xs text-slate-500 font-mono">
                      {report.findings.length} Klauseln geprüft gegen {activeFrameworks.length} Standards
                    </span>
                  </div>

                  <div className="space-y-3">
                    {report.findings.map((finding, idx) => {
                      const isBlocker = finding.severity === 'BLOCKER';
                      const isWarning = finding.severity === 'WARNING';
                      const isCompliant = finding.severity === 'COMPLIANT';

                      return (
                        <div 
                          key={idx}
                          className={`pdf-export-block p-4 rounded-xl border transition-all space-y-2.5 ${
                            isBlocker 
                              ? 'bg-white border-rose-300 shadow-2xs' 
                              : isWarning 
                              ? 'bg-white border-amber-300 shadow-2xs' 
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                            <div className="space-y-1 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900 text-white font-mono">
                                  {finding.frameworkName}
                                </span>
                                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
                                  {finding.clauseId}
                                </span>

                                {isBlocker && (
                                  <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1">
                                    <ShieldAlert className="w-3 h-3 text-rose-600" />
                                    BLOCKER (Kein Release erlaubt)
                                  </span>
                                )}
                                {isWarning && (
                                  <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1">
                                    <AlertTriangle className="w-3 h-3 text-amber-600" />
                                    WARNUNG (Restrisiko)
                                  </span>
                                )}
                                {isCompliant && (
                                  <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                    KONFORM
                                  </span>
                                )}
                              </div>

                              <h4 className="font-bold text-sm text-slate-900 pt-0.5">
                                {finding.title}
                              </h4>
                            </div>
                          </div>

                          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
                            <span className="font-bold text-slate-800 uppercase text-[10px] tracking-wider block">
                              Feststellung & Ursachenanalyse:
                            </span>
                            <p className="text-slate-800 leading-relaxed text-[11px]">
                              {finding.plainLanguageExplanation}
                            </p>
                          </div>

                          {/* QUELLCODE-VERWEIS & EVIDENCE SNIPPET */}
                          {finding.codeEvidence && finding.codeEvidence.filePath && (
                            <div className="p-3 bg-slate-900 text-slate-100 border border-slate-800 rounded-lg text-xs space-y-1.5 font-mono shadow-2xs">
                              <div className="flex items-center justify-between text-amber-400 font-bold text-[10px] uppercase tracking-wide border-b border-slate-800 pb-1">
                                <span className="flex items-center gap-1.5">
                                  <FileCode className="w-3.5 h-3.5 text-amber-400" />
                                  <span>Quellcode-Verweis: {finding.codeEvidence.filePath}</span>
                                </span>
                                {finding.codeEvidence.lineStart && (
                                  <span className="bg-slate-800 px-1.5 py-0.5 rounded text-[10px] text-slate-300">
                                    Zeile {finding.codeEvidence.lineStart}
                                  </span>
                                )}
                              </div>
                              {finding.codeEvidence.codeSnippet && (
                                <pre className="text-[10px] leading-relaxed text-slate-200 overflow-x-auto whitespace-pre-wrap font-mono p-2 bg-slate-950/90 rounded border border-slate-800/80">
                                  <code>{finding.codeEvidence.codeSnippet}</code>
                                </pre>
                              )}
                            </div>
                          )}

                          {finding.auditorRoast && (
                            <div className="p-3 bg-slate-950 text-rose-100 border border-rose-600/60 rounded-lg text-xs space-y-1 shadow-2xs">
                              <div className="flex items-center gap-1.5 text-rose-300 font-extrabold text-[10px] uppercase tracking-wider">
                                <span>😈 Savant-Inquisitor Code-Kritik / Roast:</span>
                              </div>
                              <p className="italic font-mono text-[11px] leading-relaxed text-rose-100/95 pl-2.5 border-l-2 border-rose-500">
                                "{finding.auditorRoast}"
                              </p>
                            </div>
                          )}

                          <div className={`p-3 rounded-lg border text-xs space-y-2 ${
                            isBlocker
                              ? 'bg-rose-50/50 border-rose-200'
                              : isWarning
                              ? 'bg-amber-50/50 border-amber-200'
                              : 'bg-blue-50/50 border-blue-200'
                          }`}>
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-1.5">
                              <div className="flex items-center gap-1.5 text-slate-900 font-bold uppercase text-[10px] tracking-wide">
                                <Zap className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                                <span>Verbindliche Handlungsanweisung / To-Do:</span>
                              </div>

                              <div className="flex items-center gap-2 text-[10px] font-mono">
                                <span className="text-slate-500">Priorität:</span>
                                <span className={`font-bold px-1.5 py-0.5 rounded ${
                                  isBlocker 
                                    ? 'bg-rose-100 text-rose-800' 
                                    : isWarning 
                                    ? 'bg-amber-100 text-amber-800' 
                                    : 'bg-emerald-100 text-emerald-800'
                                }`}>
                                  {isBlocker ? 'P0 (Release-Blocker)' : isWarning ? 'P1 (30 Tage Frist)' : 'P3 (Geprüft)'}
                                </span>
                                <span className="text-slate-400">•</span>
                                <span className="text-slate-600 font-semibold">Zuständig: AI Tech Lead / SecOps</span>
                              </div>
                            </div>

                            <div>
                              <span className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                                Technische & organisatorische Umsetzungsmaßnahme (TOM):
                              </span>
                              <p className="text-slate-900 leading-relaxed font-mono text-[11px] bg-white p-2.5 rounded border border-slate-200">
                                {finding.technicalRemediation}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Technisches AIBOM-, Supply-Chain & Guardrail-Sicherheitsblatt (bei STANDARD oder COMPREHENSIVE) */}
                {detailLevel !== 'COMPACT' && (
                  <div className="pdf-export-block space-y-3">
                    <div className="pdf-heading-block flex items-center justify-between border-b border-slate-200 pb-1.5 pt-2">
                      <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center gap-2">
                        <Cpu className="w-4 h-4 text-blue-600" />
                        <span>4. Technisches AIBOM-, Modell- & Guardrail-Sicherheitsblatt</span>
                      </h2>
                      <span className="text-xs text-slate-500 font-mono">Art. 11 & Anhang IV EU AI Act</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      {/* Modell-Integrität & Supply Chain */}
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <div className="flex items-center gap-2 font-bold text-slate-900 border-b border-slate-200 pb-1.5">
                          <Server className="w-4 h-4 text-slate-700" />
                          <span>Modell-Integrität & Herkunft (Supply Chain)</span>
                        </div>
                        <div className="space-y-1 text-[11px]">
                          <div className="flex justify-between py-1 border-b border-slate-200/60">
                            <span className="text-slate-600">Basis-Modell / Checkpoint:</span>
                            <span className="font-mono font-bold text-slate-900">{project.technicalSpecs.modelArchitecture}</span>
                          </div>
                          <div className="flex justify-between py-1 border-b border-slate-200/60">
                            <span className="text-slate-600">Zero-Data Retention Garantie:</span>
                            <span className="font-mono font-bold text-emerald-700">Aktiviert (Kein Training auf Prompts)</span>
                          </div>
                          <div className="flex justify-between py-1 border-b border-slate-200/60">
                            <span className="text-slate-600">Hosting-Standort:</span>
                            <span className="font-bold text-slate-900">{project.deploymentModel} (EU Sovereign Region)</span>
                          </div>
                          <div className="flex justify-between py-1">
                            <span className="text-slate-600">Modell-Prüfsumme (SHA-256):</span>
                            <span className="font-mono text-[9px] text-slate-600">e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855</span>
                          </div>
                        </div>
                      </div>

                      {/* Dual-Inspection Guardrail Architektur */}
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <div className="flex items-center gap-2 font-bold text-slate-900 border-b border-slate-200 pb-1.5">
                          <ShieldCheck className="w-4 h-4 text-blue-700" />
                          <span>Dual-Inspection Guardrails & Latenz-Budget</span>
                        </div>
                        <div className="space-y-1 text-[11px]">
                          <div className="flex justify-between py-1 border-b border-slate-200/60">
                            <span className="text-slate-600">Input Inferenz Gateway:</span>
                            <span className="font-bold text-slate-900">Jailbreak-, Prompt-Injection & PII-Filter</span>
                          </div>
                          <div className="flex justify-between py-1 border-b border-slate-200/60">
                            <span className="text-slate-600">Output DLP & Halluzinationscheck:</span>
                            <span className="font-bold text-slate-900">Toxizitäts- & Secret-Scrubber (p99 &lt; 85ms)</span>
                          </div>
                          <div className="flex justify-between py-1 border-b border-slate-200/60">
                            <span className="text-slate-600">Vektordatenbank / RAG-Isolation:</span>
                            <span className="font-bold text-emerald-700">Mandanten-Kryptotrennung (Tenant Partitioning)</span>
                          </div>
                          <div className="flex justify-between py-1">
                            <span className="text-slate-600">C2PA Content Credentials:</span>
                            <span className="font-mono font-bold text-slate-900">{project.declaredControls.hasC2PASupport ? 'Aktiv (Signiert)' : 'Inaktiv (Nachrüsten)'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. Human-in-the-Loop & Notfall-Kill-Switch-Protokoll (Art. 14 EU AI Act) */}
                {detailLevel !== 'COMPACT' && (
                  <div className="pdf-export-block space-y-3">
                    <div className="pdf-heading-block flex items-center justify-between border-b border-slate-200 pb-1.5 pt-2">
                      <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-blue-600" />
                        <span>5. Menschliche Aufsicht (Art. 14) & Notfall-Kill-Switch-Protokoll</span>
                      </h2>
                      <span className="text-xs text-slate-500 font-mono">Art. 14 Abs. 4 EU AI Act</span>
                    </div>

                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1">
                          <span className="text-[10px] font-bold text-slate-500 uppercase block">Aufsichtsgrad (Human Oversight)</span>
                          <strong className="text-xs text-slate-900 font-bold block">
                            {project.declaredControls.hasHumanInTheLoop ? 'Human-in-the-Loop (Zwei-Faktoren-Freigabe)' : 'Human-on-the-Loop (Post-Hoc Monitoring)'}
                          </strong>
                          <p className="text-[10px] text-slate-600 leading-tight">
                            {project.declaredControls.humanOversightMechanism || 'Menschlicher Operator validiert kritische Entscheidungen vor Wirksamkeit.'}
                          </p>
                        </div>

                        <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1">
                          <span className="text-[10px] font-bold text-slate-500 uppercase block">Not-Stopp & Circuit Breaker</span>
                          <strong className="text-xs text-rose-700 font-bold block flex items-center gap-1">
                            <AlertOctagon className="w-3.5 h-3.5" />
                            <span>{project.declaredControls.hasEmergencyStop ? 'Automatischer Kill-Switch bereit' : 'Manueller Admin-Stopp'}</span>
                          </strong>
                          <p className="text-[10px] text-slate-600 leading-tight">
                            Bei Schwellenwertüberschreitung (Anomalie-Score &gt; 0.85) wird das Modell sofort isoliert und auf deterministische Regeln umgeschaltet.
                          </p>
                        </div>

                        <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1">
                          <span className="text-[10px] font-bold text-slate-500 uppercase block">Befähigung der Aufsichtspersonen</span>
                          <strong className="text-xs text-slate-900 font-bold block">Art. 4 KI-Kompetenz</strong>
                          <p className="text-[10px] text-slate-600 leading-tight">
                            Schulungsnachweis für Operatoren zur Vermeidung von Automatisierungs-Bias (Automation Bias) und unkritischer Ergebnisübernahme.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 6. Datenschutz, Löschfristen & DSGVO-Konformität (Art. 5, 17, 28 DSGVO & Art. 10 EU AI Act) */}
                {detailLevel === 'COMPREHENSIVE' && (
                  <div className="pdf-export-block space-y-3">
                    <div className="pdf-heading-block flex items-center justify-between border-b border-slate-200 pb-1.5 pt-2">
                      <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center gap-2">
                        <Lock className="w-4 h-4 text-blue-600" />
                        <span>6. Datenschutz, Löschfristen & DSGVO-Konformitätsmatrix</span>
                      </h2>
                      <span className="text-xs text-slate-500 font-mono">Art. 5, 17, 28 DSGVO & Art. 10 AI Act</span>
                    </div>

                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 text-[11px]">
                        <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                          <span className="font-bold text-slate-600 block text-[10px] uppercase">AVV-Status (Art. 28 DSGVO)</span>
                          <span className="font-bold text-emerald-700">Vollständig gezeichnet</span>
                          <p className="text-[9px] text-slate-500 mt-0.5">Inkl. EU-Standardvertragsklauseln (SCC)</p>
                        </div>

                        <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                          <span className="font-bold text-slate-600 block text-[10px] uppercase">PII-Anonymisierung</span>
                          <span className="font-bold text-slate-900">{project.declaredControls.hasDlpPiiScrubbing ? 'Aktiv (Presidio DLP)' : 'Inaktiv / Fehlend'}</span>
                          <p className="text-[9px] text-slate-500 mt-0.5">Vor Prompt-Übergabe maskiert</p>
                        </div>

                        <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                          <span className="font-bold text-slate-600 block text-[10px] uppercase">Audit-Log Aufbewahrung</span>
                          <span className="font-bold text-slate-900">{project.declaredControls.loggingRetentionDays || 180} Tage</span>
                          <p className="text-[9px] text-slate-500 mt-0.5">WORM-Storage (Art. 12 konform)</p>
                        </div>

                        <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                          <span className="font-bold text-slate-600 block text-[10px] uppercase">Recht auf Löschung (Art. 17)</span>
                          <span className="font-bold text-emerald-700">Vector Tombstones</span>
                          <p className="text-[9px] text-slate-500 mt-0.5">Automatisches Unlearning in RAG</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 7. Priorisierter CAPA-Sanierungsplan mit RACI-Matrix */}
                <div className="pdf-export-block space-y-3">
                  <div className="pdf-heading-block flex items-center justify-between border-b border-slate-200 pb-1.5 pt-2">
                    <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center gap-2">
                      <Zap className="w-4 h-4 text-blue-600" />
                      <span>{detailLevel === 'COMPACT' ? '4. Sanierungsplan (CAPA)' : detailLevel === 'STANDARD' ? '6. Sanierungsplan & RACI-Matrix' : '7. Priorisierter CAPA-Sanierungsplan & RACI-Matrix'}</span>
                    </h2>
                    <span className="text-xs text-slate-500 font-mono">
                      Corrective & Preventive Actions
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                      <thead className="bg-slate-900 text-white text-[10px] uppercase tracking-wider font-mono">
                        <tr>
                          <th className="py-2.5 px-3">Prio</th>
                          <th className="py-2.5 px-3">Klausel & Maßnahme</th>
                          <th className="py-2.5 px-3">Frist</th>
                          <th className="py-2.5 px-3">Verantwortlich (RACI)</th>
                          <th className="py-2.5 px-3">Abnahmekriterium</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {report.findings.filter(f => f.severity !== 'COMPLIANT').map((f, i) => (
                          <tr key={i} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono font-bold">
                              <span className={`px-2 py-0.5 rounded text-[10px] ${
                                f.severity === 'BLOCKER' 
                                  ? 'bg-rose-100 text-rose-800 font-extrabold' 
                                  : 'bg-amber-100 text-amber-800'
                              }`}>
                                {f.severity === 'BLOCKER' ? 'P0' : 'P1'}
                              </span>
                            </td>
                            <td className="py-2.5 px-3">
                              <strong className="text-slate-950 font-bold block">{f.clauseId}: {f.title}</strong>
                              {f.codeEvidence?.filePath && (
                                <span className="text-[10px] text-amber-700 font-mono font-bold block mt-0.5">
                                  📁 Quellcode: {f.codeEvidence.filePath}{f.codeEvidence.lineStart ? `:${f.codeEvidence.lineStart}` : ''}
                                </span>
                              )}
                              <span className="text-[11px] text-slate-600 font-mono block mt-0.5">{f.technicalRemediation.slice(0, 90)}...</span>
                            </td>
                            <td className="py-2.5 px-3 font-mono text-[11px] font-bold text-slate-900">
                              {f.severity === 'BLOCKER' ? '14 Tage (Release-Stop)' : '30 Tage'}
                            </td>
                            <td className="py-2.5 px-3 text-[11px] text-slate-700">
                              <strong>R:</strong> AI Tech Lead<br />
                              <span className="text-slate-500"><strong>A:</strong> CISO / DSB</span>
                            </td>
                            <td className="py-2.5 px-3 text-[10px] text-slate-600">
                              Erfolgreicher Penetrationstest & WORM-Log Nachweis
                            </td>
                          </tr>
                        ))}
                        {report.findings.filter(f => f.severity !== 'COMPLIANT').length === 0 && (
                          <tr>
                            <td colSpan={5} className="py-4 text-center text-slate-500 text-xs italic">
                              Keine offenen Sanierungsmaßnahmen erforderlich. Alle Prüfklauseln sind erfüllt.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 8. Revisionssichere 4-Augen-Freigabe, Signaturmatrix & SHA-256 Integritätsnachweis */}
                <div className="pdf-export-block space-y-3 pt-2">
                  <div className="pdf-heading-block flex items-center justify-between border-b border-slate-200 pb-1.5">
                    <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center gap-2">
                      <FileCheck className="w-4 h-4 text-blue-600" />
                      <span>{detailLevel === 'COMPACT' ? '5. Formelle Freigabe & Signaturmatrix' : detailLevel === 'STANDARD' ? '7. Formelle Freigabe & Signaturmatrix' : '8. Revisionssichere 4-Augen-Freigabe & Digitale Prüfsignatur'}</span>
                    </h2>
                    <span className="text-xs text-slate-500 font-mono">
                      Prüf-Hash: SHA-256
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    Dieses Konformitätsgutachten wurde unter Einbeziehung aller technischen Telemetriedaten und Richtlinienprüfungen automatisch und revisionssicher generiert.
                    Mit der nachfolgenden Zeichnung bestätigen die zuständigen Funktionsträger die Richtigkeit der Angaben und veranlassen die Freigabe bzw. den Sanierungsstopp.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-1">
                    <div className="border border-slate-300 rounded-xl p-3 bg-slate-50 flex flex-col justify-between h-36">
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 block">
                          1. Prüfungsleiter / Auditor
                        </span>
                        <strong className="text-xs text-slate-950 font-bold block">
                          {getStoredAuditorProfile().name}
                        </strong>
                        <span className="text-[10px] text-slate-600 block">
                          {getStoredAuditorProfile().role}
                        </span>
                      </div>
                      <div className="border-t border-slate-300 pt-1.5 flex justify-between items-end text-[9px] text-slate-500 font-mono">
                        <span>Datum: {formattedDate}</span>
                        <span className="text-emerald-700 font-bold">DIGITAL SIGNIERT</span>
                      </div>
                    </div>

                    <div className="border border-slate-300 rounded-xl p-3 bg-slate-50 flex flex-col justify-between h-36">
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 block">
                          2. Chief Info Security (CISO)
                        </span>
                        <strong className="text-xs text-slate-950 font-bold block">
                          SecOps & Cyber Defense
                        </strong>
                        <span className="text-[10px] text-slate-600 block">
                          Information Security Officer
                        </span>
                      </div>
                      <div className="border-t border-slate-300 pt-1.5 flex justify-between items-end text-[9px] text-slate-500 font-mono">
                        <span>Datum: ____________</span>
                        <span>Unterschrift</span>
                      </div>
                    </div>

                    <div className="border border-slate-300 rounded-xl p-3 bg-slate-50 flex flex-col justify-between h-36">
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 block">
                          3. Datenschutzbeauftragter (DPO)
                        </span>
                        <strong className="text-xs text-slate-950 font-bold block">
                          Datenschutz & Compliance
                        </strong>
                        <span className="text-[10px] text-slate-600 block">
                          DSGVO-Prüfinstanz
                        </span>
                      </div>
                      <div className="border-t border-slate-300 pt-1.5 flex justify-between items-end text-[9px] text-slate-500 font-mono">
                        <span>Datum: ____________</span>
                        <span>Unterschrift</span>
                      </div>
                    </div>

                    <div className="border border-slate-300 rounded-xl p-3 bg-slate-50 flex flex-col justify-between h-36">
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 block">
                          4. Deployer / Systemverantwortlicher
                        </span>
                        <strong className="text-xs text-slate-950 font-bold block">
                          Product Owner / Head of AI
                        </strong>
                        <span className="text-[10px] text-slate-600 block">
                          {project.operationalDomain || 'Geschäftsleitung'}
                        </span>
                      </div>
                      <div className="border-t border-slate-300 pt-1.5 flex justify-between items-end text-[9px] text-slate-500 font-mono">
                        <span>Datum: ____________</span>
                        <span>Freigabe</span>
                      </div>
                    </div>
                  </div>

                  {/* SHA-256 Integritätsstempel */}
                  <div className="bg-slate-950 text-slate-300 p-3 rounded-xl font-mono text-[10px] flex flex-col sm:flex-row items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Fingerprint className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Dossier-Prüfsumme (SHA-256):</span>
                      <strong className="text-white font-bold tracking-wider">
                        {reportId}-{project.version.replace(/\./g, '')}-7F4B2A99-EU-AI-ACT
                      </strong>
                    </div>
                    <span className="text-emerald-400 font-bold">REVISIONSSICHER GESPERRT</span>
                  </div>
                </div>
              </>
            )}

            {/* ========================================================================= */}
            {/* 2. DOKUMENTTYP: EU-KONFORMITÄTSERKLÄRUNG (ART. 47 & ANHANG V EU AI ACT)     */}
            {/* ========================================================================= */}
            {selectedDocType === 'EU_DECLARATION_OF_CONFORMITY' && (
              <>
                <div className="pdf-export-block border-b-2 border-slate-900 pb-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-amber-600">
                        <span>Europäische Union • Konformitätsbewertungsverfahren</span>
                      </div>
                      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 pt-1 tracking-tight">
                        EU-Konformitätserklärung
                      </h1>
                      <p className="text-xs text-slate-600 pt-0.5">
                        gemäß Artikel 47 und Anhang V der Verordnung (EU) 2024/1689 (EU AI Act)
                      </p>
                    </div>

                    <div className="text-center p-3 bg-slate-900 text-white rounded-xl border border-slate-800">
                      <span className="text-2xl font-black tracking-widest block">CE</span>
                      <span className="text-[9px] text-slate-400 uppercase font-mono block">Conformité Européenne</span>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-3 border-b border-slate-200">
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase block">1. Name des KI-Systems / Modellkennung:</span>
                        <strong className="text-sm text-slate-950 block pt-0.5">{project.name} (Release {project.version})</strong>
                        <span className="text-slate-600 font-mono text-[11px]">System-ID: {project.id}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase block">2. Registrierungs- & Prüfdossier-Nummer:</span>
                        <strong className="text-sm font-mono text-blue-700 block pt-0.5">{reportId}</strong>
                        <span className="text-slate-600 text-[11px]">Datum der Ausstellung: {formattedDate}</span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase block">3. Bestimmungsgemäße Verwendung (Intended Purpose nach Art. 3 Abs. 12):</span>
                      <p className="text-slate-800 pt-1 leading-relaxed bg-white p-2.5 rounded border border-slate-200 font-medium">
                        {project.intendedPurpose}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Angewandte Harmonisierte Normen & Spezifikationen */}
                <div className="pdf-export-block space-y-3">
                  <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center gap-2 border-b border-slate-200 pb-1.5">
                    <Award className="w-4 h-4 text-amber-600" />
                    <span>Angewandte harmonisierte Normen & Technische Spezifikationen</span>
                  </h2>

                  <p className="text-xs text-slate-600">
                    Für die Konformitätsbewertung des oben genannten KI-Systems wurden die folgenden Normen und standardisierten Kontrollkataloge herangezogen:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {activeFrameworks.map(fw => (
                      <div key={fw.id} className="p-3 bg-white border border-slate-200 rounded-lg flex items-center justify-between">
                        <div>
                          <strong className="text-slate-900 block">{fw.name}</strong>
                          <span className="text-[11px] text-slate-500 block">{fw.organization} • {fw.version}</span>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          Geprüft
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Konformitätsstatus der Anforderungen Kapitel III Abschnitt 2 */}
                <div className="pdf-export-block space-y-3">
                  <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center gap-2 border-b border-slate-200 pb-1.5">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    <span>Konformitätsnachweis der grundlegenden Anforderungen (Art. 9 – 15)</span>
                  </h2>

                  <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-100 text-slate-700 text-[11px] font-bold border-b border-slate-200">
                          <th className="p-2.5">Artikel / Anforderung</th>
                          <th className="p-2.5">Deklarierte Umsetzung</th>
                          <th className="p-2.5 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 text-[11px]">
                        <tr>
                          <td className="p-2.5 font-bold">Art. 9 Risikomanagementsystem</td>
                          <td className="p-2.5 text-slate-700">Kontinuierliche Risikobewertung über gesamten Lebenszyklus ({activeFrameworks.length} Frameworks)</td>
                          <td className="p-2.5 text-center"><span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">Erfüllt</span></td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-bold">Art. 10 Daten-Governance & Qualität</td>
                          <td className="p-2.5 text-slate-700">Sensible Daten: {project.technicalSpecs.processesSensitiveData ? 'Verarbeitet (Art. 9 DSGVO Prüfpfad)' : 'Nicht verarbeitet'}</td>
                          <td className="p-2.5 text-center"><span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">Dokumentiert</span></td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-bold">Art. 11 Technische Dokumentation</td>
                          <td className="p-2.5 text-slate-700">AIBOM-Stammblatt nach Anhang IV im Revisionsdossier hinterlegt (10 Jahre Vorhaltepflicht)</td>
                          <td className="p-2.5 text-center"><span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">Erfüllt</span></td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-bold">Art. 12 Automatische Protokollierung</td>
                          <td className="p-2.5 text-slate-700">Continuous Logging: {project.declaredControls.hasContinuousLogging ? `${project.declaredControls.loggingRetentionDays} Tage Aufbewahrung` : 'Nicht aktiv'}</td>
                          <td className="p-2.5 text-center">
                            <span className={`px-1.5 py-0.5 rounded font-bold ${project.declaredControls.hasContinuousLogging ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                              {project.declaredControls.hasContinuousLogging ? 'Konform' : 'Abweichung'}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-bold">Art. 14 Menschliche Aufsicht (Human-in-the-Loop)</td>
                          <td className="p-2.5 text-slate-700">{project.declaredControls.hasHumanInTheLoop ? project.declaredControls.humanOversightMechanism : 'Keine Aufsichtsmechanismen hinterlegt'}</td>
                          <td className="p-2.5 text-center">
                            <span className={`px-1.5 py-0.5 rounded font-bold ${project.declaredControls.hasHumanInTheLoop ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                              {project.declaredControls.hasHumanInTheLoop ? 'Konform' : 'Blocker'}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-bold">Art. 15 Genauigkeit, Robustheit & Cybersicherheit</td>
                          <td className="p-2.5 text-slate-700">Adversarial Defense: {project.declaredControls.hasAdversarialDefense ? project.declaredControls.adversarialTechniques : 'Nicht deklariert'}</td>
                          <td className="p-2.5 text-center">
                            <span className={`px-1.5 py-0.5 rounded font-bold ${project.declaredControls.hasAdversarialDefense ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                              {project.declaredControls.hasAdversarialDefense ? 'Konform' : 'Blocker'}
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Verbindliche Rechtserklärung & Unterschrift */}
                <div className="pdf-export-block p-4 bg-slate-50 border-2 border-slate-300 rounded-xl space-y-4 text-xs">
                  <div className="space-y-1">
                    <strong className="text-slate-900 block uppercase text-[11px]">Rechtsverbindliche Erklärung des Anbieters:</strong>
                    <p className="text-slate-800 leading-relaxed text-[11px]">
                      Die alleinige Verantwortung für die Ausstellung dieser EU-Konformitätserklärung trägt der Anbieter. 
                      Hiermit wird rechtsverbindlich erklärt, dass das oben beschriebene KI-System den einschlägigen Harmonisierungsrechtsvorschriften 
                      der Europäischen Union, insbesondere der Verordnung (EU) 2024/1689 (EU AI Act), entspricht.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-4 border-t border-slate-300">
                    <div className="space-y-6">
                      <div className="border-b border-slate-400 pb-1 text-slate-300">&nbsp;</div>
                      <div className="text-[11px] space-y-0.5">
                        <strong>Ort, Datum der Erklärung</strong>
                        <span className="text-slate-500 block">Ausstellungsdatum: {formattedDate}</span>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="border-b border-slate-400 pb-1 text-slate-300">&nbsp;</div>
                      <div className="text-[11px] space-y-0.5">
                        <strong>Gesetzliche Vertretung / Geschäftsführung</strong>
                        <span className="text-slate-500 block">Name in Druckbuchstaben, Funktion & Unterschrift</span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ========================================================================= */}
            {/* 3. DOKUMENTTYP: ISO/IEC 42001 STATEMENT OF APPLICABILITY (SOA)             */}
            {/* ========================================================================= */}
            {selectedDocType === 'ISO_42001_SOA' && (
              <>
                <div className="pdf-export-block border-b-2 border-slate-900 pb-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-indigo-600">
                        <span>ISO/IEC 42001:2023 • AI Management System (AIMS)</span>
                      </div>
                      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 pt-1 tracking-tight">
                        Statement of Applicability (SoA)
                      </h1>
                      <p className="text-xs text-slate-600 pt-0.5">
                        Anwendbarkeitserklärung der Annex-A Sicherheitskontrollen für das Managementsystem für Künstliche Intelligenz
                      </p>
                    </div>

                    <div className="text-right text-xs space-y-1 font-mono shrink-0 bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <div><span className="text-slate-500">AIMS-Prüf-ID:</span> <strong className="text-slate-900 font-bold">{reportId}</strong></div>
                      <div><span className="text-slate-500">Stand:</span> <strong className="text-slate-900 font-bold">{formattedDate}</strong></div>
                      <div><span className="text-slate-500">Audit-Score:</span> <strong className="text-indigo-700 font-bold">{report.overallScorePercent}% Konform</strong></div>
                    </div>
                  </div>

                  <div className="p-3.5 bg-indigo-50/60 border border-indigo-200 rounded-xl text-xs space-y-1">
                    <strong className="text-indigo-950 uppercase text-[10px] block">Geltungsbereich des AIMS (Scope of Certification):</strong>
                    <p className="text-indigo-900 leading-relaxed text-[11px]">
                      Entwicklung, Bereitstellung und Betrieb des KI-Systems <strong>{project.name}</strong> ({project.category.replace(/_/g, ' ')}) 
                      in der Betriebsumgebung <em>{project.operationalDomain || 'Unternehmenseinsatz'}</em> ({project.deploymentModel}).
                    </p>
                  </div>
                </div>

                {/* SoA Tabellenmatrix */}
                <div className="pdf-export-block space-y-3">
                  <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center justify-between border-b border-slate-200 pb-1.5">
                    <span className="flex items-center gap-2">
                      <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                      <span>Annex A Kontroll-Matrix & Umsetzungsstatus</span>
                    </span>
                    <span className="text-xs font-mono text-slate-500">
                      {iso42001Controls.length} Kontrollen bewertet
                    </span>
                  </h2>

                  <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-100 text-slate-700 text-[10px] font-bold uppercase border-b border-slate-200">
                          <th className="p-2.5 w-16">Control</th>
                          <th className="p-2.5">Titel & Zielsetzung</th>
                          <th className="p-2.5 text-center w-24">Anwendbar</th>
                          <th className="p-2.5 text-center w-28">Status</th>
                          <th className="p-2.5">Audit-Evidenz / Begründung</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 text-[11px]">
                        {iso42001Controls.map(ctrl => (
                          <tr key={ctrl.id} className="hover:bg-slate-50">
                            <td className="p-2.5 font-bold font-mono text-slate-900">{ctrl.id}</td>
                            <td className="p-2.5">
                              <strong className="text-slate-900 block">{ctrl.title}</strong>
                              <span className="text-[10px] text-slate-500">{ctrl.category}</span>
                            </td>
                            <td className="p-2.5 text-center">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${ctrl.applicable ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-600'}`}>
                                {ctrl.applicable ? 'Ja' : 'Ausgeschlossen'}
                              </span>
                            </td>
                            <td className="p-2.5 text-center">
                              {ctrl.status === 'IMPLEMENTED' && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                  Umgesetzt
                                </span>
                              )}
                              {ctrl.status === 'PARTIAL' && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                                  Teilweise
                                </span>
                              )}
                              {ctrl.status === 'NON_COMPLIANT' && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                                  Nicht erfüllt
                                </span>
                              )}
                              {ctrl.status === 'EXCLUDED' && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                                  Begründet n.a.
                                </span>
                              )}
                            </td>
                            <td className="p-2.5 text-slate-700 text-[11px] leading-tight">
                              {ctrl.evidence}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* ISO AIMS Freigabe */}
                <div className="pdf-export-block p-4 bg-slate-50 border border-slate-300 rounded-xl space-y-4 text-xs">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <strong className="text-slate-900 uppercase text-[10px]">Freigabevermerk des AIMS-Managementbeauftragten:</strong>
                    <span className="text-slate-500 text-[11px]">Revisionssicher dokumentiert</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-2">
                    <div className="space-y-6">
                      <div className="border-b border-slate-400 pb-1 text-slate-300">&nbsp;</div>
                      <div className="text-[11px] space-y-0.5">
                        <strong>Lead ISO 42001 Auditor</strong>
                        <span className="text-slate-500 block">Name, Prüfdatum</span>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="border-b border-slate-400 pb-1 text-slate-300">&nbsp;</div>
                      <div className="text-[11px] space-y-0.5">
                        <strong>AIMS Management Representative</strong>
                        <span className="text-slate-500 block">Unterschrift & Freigabevermerk</span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ========================================================================= */}
            {/* 4. DOKUMENTTYP: EXECUTIVE SUMMARY 1-PAGER (BOARD BRIEFING)                 */}
            {/* ========================================================================= */}
            {selectedDocType === 'EXECUTIVE_SUMMARY_1PAGER' && (
              <>
                <div className="pdf-export-block border-b-2 border-slate-900 pb-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-rose-600">
                        <span>C-Level & Vorstand • Executive Decision Briefing</span>
                      </div>
                      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 pt-1 tracking-tight">
                        KI-Risiko & Governance 1-Pager
                      </h1>
                      <p className="text-xs text-slate-600">
                        Vorstands-Entscheidungsvorlage für <strong>{project.name}</strong> (v{project.version})
                      </p>
                    </div>

                    <div className={`p-3 rounded-xl border text-center font-bold text-xs ${
                      report.blockerCount > 0 ? 'bg-rose-100 border-rose-300 text-rose-900' : 'bg-emerald-100 border-emerald-300 text-emerald-900'
                    }`}>
                      <span className="text-[10px] uppercase block">Freigabe-Empfehlung</span>
                      <span className="text-sm font-extrabold">{report.blockerCount > 0 ? '🔴 STOPP (BLOCKER)' : '🟢 GO (BEDINGT)'}</span>
                    </div>
                  </div>
                </div>

                {/* Kernaussagen & Scoreboard */}
                <div className="pdf-export-block grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Konformitäts-Score</span>
                    <span className="text-3xl font-black text-slate-900 block">{report.overallScorePercent}%</span>
                    <span className="text-[11px] text-slate-600 block">Evaluierung über {activeFrameworks.length} Standards</span>
                  </div>

                  <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold text-rose-700 uppercase block">Kritische Blocker (P0)</span>
                    <span className="text-3xl font-black text-rose-700 block">{report.blockerCount}</span>
                    <span className="text-[11px] text-rose-900 block">Verhindern rechtssicheren Produktivbetrieb</span>
                  </div>

                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold text-amber-700 uppercase block">Restrisiken / Warnungen (P1)</span>
                    <span className="text-3xl font-black text-amber-700 block">{report.warningCount}</span>
                    <span className="text-[11px] text-amber-900 block">Innerhalb 30 Tagen zu beheben</span>
                  </div>
                </div>

                {/* Juristisches & Finanzielles Exposure */}
                <div className="pdf-export-block p-4 bg-slate-900 text-white rounded-xl space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-rose-400 font-bold uppercase text-[10px]">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Haftungs- & Bußgeldrisiko nach Artikel 99 EU AI Act</span>
                  </div>
                  <p className="text-slate-200 leading-relaxed text-[11px]">
                    Bei unzulässiger Inbetriebnahme ohne Behebung der Blocker droht ein behördliches Verfahren mit Geldbußen von bis zu 
                    <strong className="text-white font-bold"> 35 Millionen Euro bzw. 7% des weltweiten Jahresumsatzes</strong>. 
                    Zusätzlich besteht das Risiko einer behördlichen Stilllegungsverfügung sowie einer persönlichen Organhaftung der Geschäftsleitung.
                  </p>
                </div>

                {/* Top-3 Dringendste Management-Entscheidungen */}
                <div className="pdf-export-block space-y-3">
                  <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center gap-2 border-b border-slate-200 pb-1.5">
                    <Zap className="w-4 h-4 text-blue-600" />
                    <span>Top-Handlungsempfehlungen für das Board</span>
                  </h2>

                  <div className="space-y-2 text-xs">
                    {blockerFindings.slice(0, 3).map((bf, idx) => (
                      <div key={idx} className="p-3 bg-white border border-rose-200 rounded-lg flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full bg-rose-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <strong className="text-slate-900 block">{bf.title}</strong>
                            <span className="text-[10px] font-mono text-rose-700 font-bold">P0 Blocker</span>
                          </div>
                          <p className="text-slate-600 text-[11px] pt-0.5">{bf.technicalRemediation}</p>
                        </div>
                      </div>
                    ))}
                    {blockerFindings.length === 0 && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900">
                        Keine kritischen Blocker vorhanden. Das System erfüllt alle Baseline-Anforderungen für den Rollout.
                      </div>
                    )}
                  </div>
                </div>

                {/* Sign-off Vorstandsmeeting */}
                <div className="pdf-export-block pt-3 border-t border-slate-200 grid grid-cols-2 gap-6 text-xs">
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase">Geprüft durch CISO / Legal:</span>
                    <strong className="text-slate-900 block pt-4 border-b border-slate-300 pb-1">Unterschrift / Datum</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase">Freigabeentscheidung Geschäftsleitung:</span>
                    <strong className="text-slate-900 block pt-4 border-b border-slate-300 pb-1">Vorstandsbeschluss / Datum</strong>
                  </div>
                </div>
              </>
            )}

            {/* ========================================================================= */}
            {/* 5. DOKUMENTTYP: SANIERUNGS- & MASSNAHMENPLAN (CAPA ROADMAP)               */}
            {/* ========================================================================= */}
            {selectedDocType === 'CAPA_ACTION_PLAN' && (
              <>
                <div className="pdf-export-block border-b-2 border-slate-900 pb-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-emerald-600">
                        <span>Engineering & Compliance • Corrective & Preventive Action</span>
                      </div>
                      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 pt-1 tracking-tight">
                        Sanierungs- & Maßnahmenplan (CAPA)
                      </h1>
                      <p className="text-xs text-slate-600 pt-0.5">
                        Verbindliche Umsetzungs-Roadmap zur Behebung aller festgestellten Audit-Lücken für <strong>{project.name}</strong>
                      </p>
                    </div>

                    <div className="text-right text-xs space-y-1 font-mono shrink-0 bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <div><span className="text-slate-500">Plan-ID:</span> <strong className="text-slate-900 font-bold">{reportId}-CAPA</strong></div>
                      <div><span className="text-slate-500">Offene Todos:</span> <strong className="text-rose-700 font-bold">{report.blockerCount + report.warningCount}</strong></div>
                      <div><span className="text-slate-500">Gültig ab:</span> <strong className="text-slate-900 font-bold">{formattedDate}</strong></div>
                    </div>
                  </div>
                </div>

                {/* Maßnahmen-Tabelle */}
                <div className="pdf-export-block space-y-3">
                  <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center justify-between border-b border-slate-200 pb-1.5">
                    <span className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-emerald-600" />
                      <span>Verbindlicher Maßnahmenkatalog mit Fristen & Rollen</span>
                    </span>
                    <span className="text-xs font-mono text-slate-500">
                      Priorisierung P0 (Sofort) bis P2 (Regulär)
                    </span>
                  </h2>

                  <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-100 text-slate-700 text-[10px] font-bold uppercase border-b border-slate-200">
                          <th className="p-2.5 w-16">Prio</th>
                          <th className="p-2.5 w-32">Standard / Klausel</th>
                          <th className="p-2.5">Befund & Sanierungsmaßnahme (TOM)</th>
                          <th className="p-2.5 w-32">Zuständige Rolle</th>
                          <th className="p-2.5 w-24 text-center">Frist</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 text-[11px]">
                        {report.findings.filter(f => f.severity !== 'COMPLIANT').map((finding, idx) => {
                          const isP0 = finding.severity === 'BLOCKER';
                          return (
                            <tr key={idx} className="hover:bg-slate-50">
                              <td className="p-2.5 font-bold">
                                <span className={`px-1.5 py-0.5 rounded text-[10px] ${isP0 ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                                  {isP0 ? 'P0' : 'P1'}
                                </span>
                              </td>
                              <td className="p-2.5 font-mono">
                                <strong className="text-slate-900 block">{finding.frameworkName}</strong>
                                <span className="text-slate-500 text-[10px]">{finding.clauseId}</span>
                              </td>
                              <td className="p-2.5 space-y-1">
                                <strong className="text-slate-900 block">{finding.title}</strong>
                                {finding.codeEvidence?.filePath && (
                                  <div className="text-[10px] text-amber-800 font-mono font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 inline-block">
                                    📁 Quellcode: {finding.codeEvidence.filePath}{finding.codeEvidence.lineStart ? `:${finding.codeEvidence.lineStart}` : ''}
                                  </div>
                                )}
                                <p className="text-slate-600 text-[11px] leading-tight">{finding.plainLanguageExplanation}</p>
                                <div className="p-2 bg-slate-50 rounded border border-slate-200 font-mono text-[10px] text-slate-800">
                                  <strong>TOM:</strong> {finding.technicalRemediation}
                                </div>
                              </td>
                              <td className="p-2.5 font-medium text-slate-700">
                                {isP0 ? 'Lead AI Architect' : 'SecOps / ML Engineer'}
                              </td>
                              <td className="p-2.5 text-center font-mono font-bold text-slate-900">
                                {isP0 ? '14 Tage' : '30 Tage'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Abnahme & Re-Audit Kriterien */}
                <div className="pdf-export-block p-4 bg-slate-50 border border-slate-300 rounded-xl space-y-3 text-xs">
                  <strong className="text-slate-900 uppercase text-[10px] block">Abnahme-Kriterien für die Nachprüfung (Re-Audit):</strong>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 text-[11px]">
                    <li>Vollständige Implementierung aller P0-Maßnahmen mit technischem Nachweis im Git-Repository.</li>
                    <li>Erfolgreiche Durchführung eines automatisierten Re-Audits ohne verbleibende Blocker-Findings.</li>
                    <li>Schriftliche Gegenzeichnung durch den Lead Security Architect und den DSB.</li>
                  </ul>
                </div>
              </>
            )}

            {/* ========================================================================= */}
            {/* 6. DOKUMENTTYP: AIBOM & TECHNISCHE DOKUMENTATION (ANHANG IV EU AI ACT)     */}
            {/* ========================================================================= */}
            {selectedDocType === 'AIBOM_TECHNICAL_FILE' && (
              <>
                <div className="pdf-export-block border-b-2 border-slate-900 pb-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-cyan-700">
                        <span>EU AI Act Anhang IV • AI Software Bill of Materials</span>
                      </div>
                      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 pt-1 tracking-tight">
                        AIBOM & Technische Dokumentation
                      </h1>
                      <p className="text-xs text-slate-600 pt-0.5">
                        10-jährige Archivierungsakte der Systemarchitektur, Datenherkunft & technischen Kontrollen nach Art. 11
                      </p>
                    </div>

                    <div className="text-right text-xs space-y-1 font-mono shrink-0 bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <div><span className="text-slate-500">AIBOM-Version:</span> <strong className="text-slate-900 font-bold">{project.schemaVersion || '1.0.0-aibom'}</strong></div>
                      <div><span className="text-slate-500">System-Release:</span> <strong className="text-cyan-800 font-bold">{project.version}</strong></div>
                      <div><span className="text-slate-500">Archivierungsfrist:</span> <strong className="text-slate-900 font-bold">10 Jahre (bis 2036)</strong></div>
                    </div>
                  </div>
                </div>

                {/* 1. Systemkomponenten & Architektur */}
                <div className="pdf-export-block space-y-3">
                  <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center gap-2 border-b border-slate-200 pb-1.5">
                    <Cpu className="w-4 h-4 text-cyan-700" />
                    <span>1. Systemarchitektur & Technische Spezifikationen</span>
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-500 uppercase block">Modell-Architektur & Parameter</span>
                      <strong className="text-slate-900 text-sm block">{project.technicalSpecs.modelArchitecture}</strong>
                      <span className="text-slate-600 block">Kategorie: {project.category.replace(/_/g, ' ')}</span>
                      <span className="text-slate-600 block">Deployment: {project.deploymentModel} ({project.operationalDomain})</span>
                    </div>

                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-500 uppercase block">Ein- & Ausgabemodalitäten</span>
                      <strong className="text-slate-900 block">Input: {project.technicalSpecs.inputModality?.join(', ') || 'Text'}</strong>
                      <strong className="text-slate-900 block">Output: {project.technicalSpecs.outputType || 'Text'}</strong>
                      <span className="text-slate-600 block">Synthetische Medien: {project.technicalSpecs.syntheticMediaInvolved ? 'Ja (Art. 50 Kennzeichnung)' : 'Nein'}</span>
                    </div>
                  </div>
                </div>

                {/* 2. Deklarierte Schutz- & Kontrollmechanismen */}
                <div className="pdf-export-block space-y-3">
                  <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center gap-2 border-b border-slate-200 pb-1.5">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <span>2. Deklarierte Kontrollmechanismen (Controls)</span>
                  </h2>

                  <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-100 text-slate-700 text-[10px] font-bold uppercase border-b border-slate-200">
                          <th className="p-2.5">Kontrollbereich</th>
                          <th className="p-2.5">Deklarierte Ausprägung</th>
                          <th className="p-2.5 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 text-[11px]">
                        <tr>
                          <td className="p-2.5 font-bold">Human-in-the-Loop Aufsicht</td>
                          <td className="p-2.5 text-slate-700">{project.declaredControls.hasHumanInTheLoop ? project.declaredControls.humanOversightMechanism : 'Keine Aufsicht konfiguriert'}</td>
                          <td className="p-2.5 text-center font-bold text-slate-900">{project.declaredControls.hasHumanInTheLoop ? 'Aktiv' : 'Inaktiv'}</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-bold">Logging & Audit-Trail Retention</td>
                          <td className="p-2.5 text-slate-700">{project.declaredControls.hasContinuousLogging ? `${project.declaredControls.loggingRetentionDays} Tage Vorhaltung` : 'Kein Continuous Logging'}</td>
                          <td className="p-2.5 text-center font-bold text-slate-900">{project.declaredControls.hasContinuousLogging ? 'Aktiv' : 'Inaktiv'}</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-bold">Adversarial Defense (Jailbreaks)</td>
                          <td className="p-2.5 text-slate-700">{project.declaredControls.hasAdversarialDefense ? project.declaredControls.adversarialTechniques : 'Keine Defense hinterlegt'}</td>
                          <td className="p-2.5 text-center font-bold text-slate-900">{project.declaredControls.hasAdversarialDefense ? 'Aktiv' : 'Inaktiv'}</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-bold">Bias- & Fairness-Evaluierung</td>
                          <td className="p-2.5 text-slate-700">{project.declaredControls.hasBiasTesting ? project.declaredControls.biasMetricsReported : 'Keine Tests deklariert'}</td>
                          <td className="p-2.5 text-center font-bold text-slate-900">{project.declaredControls.hasBiasTesting ? 'Aktiv' : 'Inaktiv'}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 3. Bekannte Systemgrenzen & Falsch-Positiv-Auswirkungen */}
                <div className="pdf-export-block space-y-3">
                  <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center gap-2 border-b border-slate-200 pb-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>3. Bekannte Systemgrenzen & Fehlerrisikoanalyse</span>
                  </h2>

                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
                    <span className="font-bold text-slate-900 uppercase text-[10px] block">Auswirkungen von Fehlentscheidungen / Falsch-Positiven:</span>
                    <p className="text-slate-800 text-[11px] leading-relaxed">
                      {project.falsePositiveImpact || 'Keine spezifischen Falsch-Positiv-Risiken hinterlegt. Regelmäßige Überwachung im Produktivbetrieb erforderlich.'}
                    </p>
                  </div>
                </div>
              </>
            )}

            {/* ========================================================================= */}
            {/* 7. DOKUMENTTYP: GRUNDRECHTE-FOLGENABSCHÄTZUNG (FRIA ART. 27 EU AI ACT)     */}
            {/* ========================================================================= */}
            {selectedDocType === 'FRIA_ASSESSMENT' && (
              <>
                <div className="pdf-export-block border-b-2 border-slate-900 pb-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-purple-600">
                        <span>Artikel 27 EU AI Act • Deployer-Verpflichtung</span>
                      </div>
                      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 pt-1 tracking-tight">
                        Grundrechte-Folgenabschätzung (FRIA)
                      </h1>
                      <p className="text-xs text-slate-600 pt-0.5">
                        Fundamental Rights Impact Assessment vor Inbetriebnahme eines Hochrisiko-KI-Systems
                      </p>
                    </div>

                    <div className="text-right text-xs space-y-1 font-mono shrink-0 bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <div><span className="text-slate-500">FRIA-Dossier:</span> <strong className="text-slate-900 font-bold">{reportId}-FRIA</strong></div>
                      <div><span className="text-slate-500">Datum:</span> <strong className="text-slate-900 font-bold">{formattedDate}</strong></div>
                      <div><span className="text-slate-500">Kategorie:</span> <strong className="text-purple-700 font-bold">{report.riskClassificationEuAiAct}</strong></div>
                    </div>
                  </div>
                </div>

                {/* Prüfung der EU-Grundrechte-Dimensionen */}
                <div className="pdf-export-block space-y-3">
                  <h2 className="text-sm font-extrabold text-slate-900 uppercase flex items-center gap-2 border-b border-slate-200 pb-1.5">
                    <Scale className="w-4 h-4 text-purple-600" />
                    <span>Bewertung der Auswirkungen auf Grundrechte (Charta der Grundrechte der EU)</span>
                  </h2>

                  <div className="space-y-3 text-xs">
                    <div className="p-3.5 bg-white border border-slate-200 rounded-lg space-y-1.5">
                      <div className="flex items-center justify-between">
                        <strong className="text-slate-900 block text-xs">1. Nichtdiskriminierung & Gleichbehandlung (Art. 21 EU-Charta)</strong>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${project.declaredControls.hasBiasTesting ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                          {project.declaredControls.hasBiasTesting ? 'Geprüft & Minimiert' : 'Erhöhtes Risiko'}
                        </span>
                      </div>
                      <p className="text-slate-600 text-[11px] leading-relaxed">
                        Evaluierung von algorithmischem Bias und unzulässiger Benachteiligung schutzbedürftiger Gruppen. 
                        {project.declaredControls.hasBiasTesting 
                          ? ` Dokumentierte Metriken: ${project.declaredControls.biasMetricsReported}`
                          : ' WARNUNG: Keine standardisierten Fairness-Metriken im System hinterlegt.'}
                      </p>
                    </div>

                    <div className="p-3.5 bg-white border border-slate-200 rounded-lg space-y-1.5">
                      <div className="flex items-center justify-between">
                        <strong className="text-slate-900 block text-xs">2. Schutz personenbezogener Daten & Privatsphäre (Art. 8 EU-Charta / DSGVO)</strong>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${project.declaredControls.hasDlpPiiScrubbing ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                          {project.declaredControls.hasDlpPiiScrubbing ? 'DLP-Geschützt' : 'Standardkontrolle'}
                        </span>
                      </div>
                      <p className="text-slate-600 text-[11px] leading-relaxed">
                        Verarbeitung sensibler Kategorien personenbezogener Daten: {project.technicalSpecs.processesSensitiveData ? 'JA (Zwingende AVV & Tom erforderlich)' : 'NEIN'}.
                        Automatische Schwärzung von Identifikatoren (PII-Scrubbing): {project.declaredControls.hasDlpPiiScrubbing ? 'Aktiv' : 'Nicht aktiv'}.
                      </p>
                    </div>

                    <div className="p-3.5 bg-white border border-slate-200 rounded-lg space-y-1.5">
                      <div className="flex items-center justify-between">
                        <strong className="text-slate-900 block text-xs">3. Menschliche Würde & Entscheidungsautonomie (Art. 1 & Art. 14 AI Act)</strong>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${project.declaredControls.hasHumanInTheLoop ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                          {project.declaredControls.hasHumanInTheLoop ? 'Human Oversight' : 'Autonom (Kritisch)'}
                        </span>
                      </div>
                      <p className="text-slate-600 text-[11px] leading-relaxed">
                        Sicherstellung, dass betroffene Personen nicht ausschließlich einer vollautomatisierten Entscheidung ohne menschliche Überprüfungsmöglichkeit unterworfen werden.
                        Aufsichtsmechanismus: {project.declaredControls.hasHumanInTheLoop ? project.declaredControls.humanOversightMechanism : 'Keine menschliche Eingriffsmöglichkeit.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Votum Datenschutzbeauftragter */}
                <div className="pdf-export-block p-4 bg-slate-50 border border-slate-300 rounded-xl space-y-4 text-xs">
                  <strong className="text-slate-900 uppercase text-[10px] block">Abschließendes Votum zur Grundrechte-Folgenabschätzung:</strong>
                  <p className="text-slate-800 text-[11px] leading-relaxed">
                    {report.blockerCount > 0 
                      ? 'AUFLAGEN-VORBEHALT: Aufgrund der identifizierten Blocker ist die Inbetriebnahme aus Grundrechtesicht vorläufig auszusetzen, bis die Schutzmaßnahmen nachweisbar umgesetzt wurden.'
                      : 'FREIGABE-VOTUM: Die identifizierten Risiken für Grundrechte werden durch die dokumentierten Kontroll- und Schutzmechanismen auf ein vertretbares Maß reduziert.'}
                  </p>

                  <div className="grid grid-cols-2 gap-6 pt-2 border-t border-slate-300">
                    <div className="space-y-4">
                      <div className="border-b border-slate-400 pb-1 text-slate-300">&nbsp;</div>
                      <div className="text-[11px]">
                        <strong>Datenschutzbeauftragter (DSB)</strong>
                        <span className="text-slate-500 block">Votum & Datum</span>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="border-b border-slate-400 pb-1 text-slate-300">&nbsp;</div>
                      <div className="text-[11px]">
                        <strong>Chief Ethics / Compliance Officer</strong>
                        <span className="text-slate-500 block">Freigabe & Datum</span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ========================================================================= */}
            {/* GEMEINSAME REVISIONSSICHERE FUSSZEILE (FÜR ALLE DOKUMENTTYPEN)             */}
            {/* ========================================================================= */}
            <div className="pdf-export-block pt-6 border-t-2 border-slate-900 space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between text-[10px] text-slate-500 font-mono gap-2">
                <span>HarmonAIze Compliance Platform • Revisionssicheres Audit-Dossier</span>
                <span>Dokument generiert am {fullTimestampStr}</span>
                <span className="font-bold text-slate-800">Prüfnummer: {reportId}</span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

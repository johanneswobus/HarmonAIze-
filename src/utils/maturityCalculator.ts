import { AIProjectManifest, MaturityAssessmentResult, MaturityDimensionScore } from '../types';

export function calculateMaturityAssessment(project: AIProjectManifest | null): MaturityAssessmentResult {
  if (!project) {
    return {
      overallCurrentLevel: 1,
      overallTargetLevel: 4,
      maturityTier: 'Initial / Ad-Hoc',
      readinessPercentage: 20,
      dimensions: [],
      iso42001Alignment: 15,
      nistRmfAlignment: 20,
      strategicRecommendations: ['Erstellen Sie ein verbindliches KI-System-Manifest als Governance-Basis.']
    };
  }

  const controls: Partial<AIProjectManifest['declaredControls']> = project.declaredControls || {};
  const specs: Partial<AIProjectManifest['technicalSpecs']> = project.technicalSpecs || {};
  const privacy: Partial<NonNullable<AIProjectManifest['dataPrivacyAspects']>> = project.dataPrivacyAspects || {};
  const isHighRisk = !!project.euAiActClassification?.highRiskAnnexIII;

  const dimensions: MaturityDimensionScore[] = [
    // 1. Governance & Richtlinien
    (() => {
      const implemented: string[] = [];
      const missing: string[] = [];
      let score = 1;

      if ((project.name || project.projectName) && project.category) {
        implemented.push('Systemkategorisierung & Zweckbestimmung dokumentiert');
        score += 0.8;
      } else missing.push('Keine dokumentierte Zweckbestimmung');

      if (project.euAiActClassification) {
        implemented.push('EU AI Act Risikoklassifikation durchgeführt');
        score += 0.8;
      } else missing.push('EU AI Act Klassifikation ausstehend');

      if (controls.hasHumanInTheLoop) {
        implemented.push('Human-in-the-Loop Governance etabliert');
        score += 0.8;
      } else missing.push('Menschliche Aufsichtsmechanismen fehlen');

      if (project.knownLimitations && project.knownLimitations.length > 0) {
        implemented.push('Systemgrenzen & Residualrisiken erfasst');
        score += 0.6;
      }

      return {
        id: 'dim_gov',
        key: 'governance',
        name: '1. Governance & KI-Leitlinien',
        category: 'Organisation & Policy',
        currentLevel: Math.min(5, Math.max(1, Math.round(score))),
        targetLevel: 4,
        description: 'Verbindliche Richtlinien, Rollen (AI Officer) und formale Klassifikationsprozesse.',
        implementedPractices: implemented,
        missingPractices: missing,
        levelName: getLevelLabel(Math.min(5, Math.max(1, Math.round(score))))
      };
    })(),

    // 2. Risikomanagement & Threat Modeling
    (() => {
      const implemented: string[] = [];
      const missing: string[] = [];
      let score = 1;

      if (project.riskProfile && project.riskProfile.length > 0) {
        implemented.push('Bedrohungsvektoren & Angriffsflächen identifiziert');
        score += 1.0;
      } else missing.push('Bedrohungsanalyse nicht formalisiert');

      if (controls.hasAdversarialDefense) {
        implemented.push('Adversarial Härtung & Evasion Defense implementiert');
        score += 1.0;
      } else missing.push('Keine Härtung gegen Jailbreak / Evasion');

      if (controls.hasEmergencyStop) {
        implemented.push('Not-Aus / Circuit-Breaker definiert');
        score += 0.8;
      } else missing.push('Kein automatisierter Not-Aus');

      return {
        id: 'dim_risk',
        key: 'risk_management',
        name: '2. Risikomanagement & Bedrohungsmodell',
        category: 'Security Engineering',
        currentLevel: Math.min(5, Math.max(1, Math.round(score))),
        targetLevel: 4,
        description: 'Systematisches Threat Modeling (MITRE ATLAS), Risikobewertung und Notfallmechanismen.',
        implementedPractices: implemented,
        missingPractices: missing,
        levelName: getLevelLabel(Math.min(5, Math.max(1, Math.round(score))))
      };
    })(),

    // 3. Datenhygiene, Vektor & Datenschutz (DSGAI)
    (() => {
      const implemented: string[] = [];
      const missing: string[] = [];
      let score = 1;

      if (privacy.processesPersonalData !== undefined) {
        implemented.push('DSGVO-Relevanz deklariert');
        score += 0.7;
      }

      if (controls.hasDlpPiiScrubbing) {
        implemented.push('DLP & PII-Filterung aktiv');
        score += 1.2;
      } else if (privacy.processesPersonalData) {
        missing.push('DLP-Filter für personenbezogene Daten fehlt');
      }

      if (controls.hasVectorAclAndTenantIsolation) {
        implemented.push('Vektor-ACL & Mandanten-Trennung bei RAG');
        score += 1.1;
      } else if (specs.usesRagVectorDb || specs.usesVectorDatabase) {
        missing.push('RAG Vektordatenbank ungeschützt');
      }

      return {
        id: 'dim_data',
        key: 'data_privacy',
        name: '3. Datenhygiene & Vektorsicherheit',
        category: 'Datenschutz & DSGAI',
        currentLevel: Math.min(5, Math.max(1, Math.round(score))),
        targetLevel: isHighRisk ? 5 : 4,
        description: 'PII-Scrubbing, Vektor-Isolation, Mandanten-Trennung und RAG-Integrität.',
        implementedPractices: implemented,
        missingPractices: missing,
        levelName: getLevelLabel(Math.min(5, Math.max(1, Math.round(score))))
      };
    })(),

    // 4. Agentic AI & Tool-Execution Sicherheit (2026)
    (() => {
      const implemented: string[] = [];
      const missing: string[] = [];
      let score = 1;

      if (specs.usesMcpServers) {
        if (controls.hasSandboxedTools) {
          implemented.push('MCP-Server & Tools vollständig in Sandbox isoliert');
          score += 1.5;
        } else {
          missing.push('MCP-Tools laufen ungesichert ohne Sandbox-Isolation');
        }
      } else {
        implemented.push('Keine externen Tool-Execution Risiken');
        score += 1.0;
      }

      if (specs.isMultiAgentSystem || specs.usesMultiAgentNetwork) {
        if (controls.hasMultiAgentZeroTrust) {
          implemented.push('Multi-Agenten mTLS & Zero-Trust Protokoll aktiv');
          score += 1.5;
        } else {
          missing.push('Multi-Agenten-Architektur ohne gegenseitige Authentifizierung');
        }
      }

      if (controls.hasImmutableRootGoal) {
        implemented.push('Unveränderliche System-Prompts & Root Goals geschützt');
        score += 0.8;
      }

      return {
        id: 'dim_agentic',
        key: 'agentic_security',
        name: '4. Agentic AI & Tool-Sandboxing',
        category: '2026 Agent Security',
        currentLevel: Math.min(5, Math.max(1, Math.round(score))),
        targetLevel: 4,
        description: 'MCP Tool-Isolation, Multi-Agent Delegation, Root-Goal Schutz & Egress Filtering.',
        implementedPractices: implemented,
        missingPractices: missing,
        levelName: getLevelLabel(Math.min(5, Math.max(1, Math.round(score))))
      };
    })(),

    // 5. Transparenz, Fairness & Explainability
    (() => {
      const implemented: string[] = [];
      const missing: string[] = [];
      let score = 1;

      if (controls.hasBiasTesting) {
        implemented.push('Bias- & Fairness-Audits deklariert');
        score += 1.3;
      } else missing.push('Keine Bias- & Gleichbehandlungstests');

      if (controls.hasC2PASupport) {
        implemented.push('C2PA Metadaten & Wasserzeichen für KI-Outputs');
        score += 1.2;
      } else missing.push('C2PA / Transparenz-Kennzeichnung fehlt');

      if (specs.modelArchitecture || specs.systemType) {
        implemented.push('Modell-Herkunft & Architektur offengelegt');
        score += 0.8;
      }

      return {
        id: 'dim_transparency',
        key: 'transparency',
        name: '5. Transparenz, Fairness & C2PA',
        category: 'Explainable AI',
        currentLevel: Math.min(5, Math.max(1, Math.round(score))),
        targetLevel: 4,
        description: 'Bias-Prüfungen, Nachvollziehbarkeit, synthetische Kennzeichnung und Dokumentation.',
        implementedPractices: implemented,
        missingPractices: missing,
        levelName: getLevelLabel(Math.min(5, Math.max(1, Math.round(score))))
      };
    })(),

    // 6. Kontinuierliches Monitoring & Incident Response
    (() => {
      const implemented: string[] = [];
      const missing: string[] = [];
      let score = 1;

      if (controls.hasContinuousLogging) {
        implemented.push('WORM-Audit-Logging (revisionssicher) aktiv');
        score += 1.4;
      } else missing.push('Kein revisionssicheres WORM-Logging');

      if (controls.loggingRetentionDays && controls.loggingRetentionDays >= 180) {
        implemented.push('Vorhaltezeit ≥ 180 Tage erfüllt (Art. 12)');
        score += 0.8;
      }

      if (controls.hasRateLimiting) {
        implemented.push('Rate Limiting & DoS-Schutz aktiv');
        score += 0.8;
      }

      return {
        id: 'dim_monitoring',
        key: 'continuous_monitoring',
        name: '6. Monitoring & Auditierbarkeit',
        category: 'Post-Market Surveillance',
        currentLevel: Math.min(5, Math.max(1, Math.round(score))),
        targetLevel: 5,
        description: 'Manipulationssichere Protokollierung, Vorfallmeldung und Drift-Erkennung.',
        implementedPractices: implemented,
        missingPractices: missing,
        levelName: getLevelLabel(Math.min(5, Math.max(1, Math.round(score))))
      };
    })()
  ];

  const avgCurrent = dimensions.reduce((acc, d) => acc + d.currentLevel, 0) / (dimensions.length || 1);
  const avgTarget = dimensions.reduce((acc, d) => acc + d.targetLevel, 0) / (dimensions.length || 1);
  const readiness = Math.round((avgCurrent / (avgTarget || 1)) * 100);

  const isoAlignment = Math.min(100, Math.round(((dimensions[0]?.currentLevel || 1) + (dimensions[1]?.currentLevel || 1) + (dimensions[5]?.currentLevel || 1)) / 14 * 100));
  const nistAlignment = Math.min(100, Math.round(avgCurrent / 5 * 100));

  const recommendations: string[] = [];
  dimensions.forEach(dim => {
    if (dim.currentLevel < dim.targetLevel && dim.missingPractices.length > 0) {
      recommendations.push(`${dim.name}: ${dim.missingPractices[0]}`);
    }
  });

  return {
    overallCurrentLevel: Number(avgCurrent.toFixed(1)),
    overallTargetLevel: Number(avgTarget.toFixed(1)),
    maturityTier: getMaturityTier(avgCurrent),
    readinessPercentage: readiness,
    dimensions,
    iso42001Alignment: isoAlignment,
    nistRmfAlignment: nistAlignment,
    strategicRecommendations: recommendations.length > 0 ? recommendations : ['Alle Standard-Ziele für Stufe 4 erreicht.']
  };
}

function getLevelLabel(level: number): string {
  switch (level) {
    case 1: return 'Stufe 1: Initial (Ad-Hoc / Unstrukturiert)';
    case 2: return 'Stufe 2: Gemanagt (Projektbezogene Kontrollen)';
    case 3: return 'Stufe 3: Definiert (Standardisiert & Dokumentiert)';
    case 4: return 'Stufe 4: Quantitativ Gesteuert (Metrikbasiert & Integriert)';
    case 5: return 'Stufe 5: Optimierend (Kontinuierliche Selbstverbesserung)';
    default: return `Stufe ${level}`;
  }
}

function getMaturityTier(avg: number): string {
  if (avg < 2.0) return 'Stufe 1: Initial (Hohes Haftungsrisiko)';
  if (avg < 3.0) return 'Stufe 2: Gemanagt (Grundlegende Kontrollen)';
  if (avg < 4.0) return 'Stufe 3: Definiert (EU AI Act Prüffähig)';
  if (avg < 4.8) return 'Stufe 4: Fortgeschritten (Audit-Zertifizierbar)';
  return 'Stufe 5: Exzellenz & Best Practice (Enterprise Grade)';
}

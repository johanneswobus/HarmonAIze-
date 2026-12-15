import { FriaDimensionAssessment } from '../types';

export const DEFAULT_FRIA_DIMENSIONS: FriaDimensionAssessment[] = [
  {
    category: 'NON_DISCRIMINATION_EQUALITY',
    title: 'Gleichbehandlung & Nichtdiskriminierung',
    charterArticle: 'Art. 21 Charta der Grundrechte der EU',
    description: 'Verbot jeglicher Diskriminierung wegen des Geschlechts, der Rasse, der Hautfarbe, der ethnischen oder sozialen Herkunft, genetischer Merkmale, der Sprache, der Religion, des Alters oder der sexuellen Ausrichtung.',
    riskProbability: 'MEDIUM',
    riskSeverity: 'HIGH',
    identifiedVulnerabilities: 'Mögliche historische Verzerrungen (Historical Bias) in Trainingsdaten, die zu ungleicher Behandlung bei Scoring- oder Filterentscheidungen führen könnten.',
    mitigationMeasures: 'Kontinuierliche statistische Paritätsprüfungen (Disparate Impact Ratio > 0.80), synthetisches Resampling unterrepräsentierter Gruppen und regelmäßige Fairness-Audits.',
    humanOversightMechanism: 'Vier-Augen-Prinzip und manuelle Überprüfung aller Ablehnungsentscheidungen bei grenzwertigen Konfidenzwerten (< 85%).',
    isCompliant: true
  },
  {
    category: 'HUMAN_DIGNITY',
    title: 'Würde des Menschen & Autonomie',
    charterArticle: 'Art. 1 Charta der Grundrechte der EU',
    description: 'Die Würde des Menschen ist unantastbar. Sie ist zu achten und zu schützen. Keine bloße Reduzierung von Individuen auf Datenobjekte.',
    riskProbability: 'LOW',
    riskSeverity: 'HIGH',
    identifiedVulnerabilities: 'Vollautomatisierte Entscheidungen ohne Begründungsmöglichkeit oder Einschränkung der Entscheidungsfreiheit der betroffenen Person.',
    mitigationMeasures: 'Implementierung nachvollziehbarer Erklärbarkeitsmodule (Explainable AI / SHAP Values) und klares Recht auf menschliche Intervention nach Art. 86 EU AI Act.',
    humanOversightMechanism: 'Menschlicher Operator hat jederzeit das Recht und die technische Möglichkeit, Systementscheidungen zu überstimmen (Human Override).',
    isCompliant: true
  },
  {
    category: 'PRIVACY_DATA_PROTECTION',
    title: 'Schutz personenbezogener Daten & Privatsphäre',
    charterArticle: 'Art. 7 & 8 Charta der Grundrechte der EU',
    description: 'Jede Person hat das Recht auf Achtung ihres Privat- und Familienlebens und auf Schutz der sie betreffenden personenbezogenen Daten.',
    riskProbability: 'HIGH',
    riskSeverity: 'HIGH',
    identifiedVulnerabilities: 'Unbeabsichtigtes Abspeichern von PII in Vektor-Datenbanken oder Re-Identifikationsrisiken bei Large Language Models durch Prompt Inversion.',
    mitigationMeasures: 'Automatische PII-Anonymisierung/Pseudonymisierung vor Vektorisierung, Zero Data Retention (ZDR) Verträge mit Cloud-Anbietern und Document-Level Access Control (DLS).',
    humanOversightMechanism: 'Regelmäßige Prüfung durch den Datenschutzbeauftragten (DPO) und Logging aller Datenzugriffe in manipulationssicheren WORM-Speichern.',
    isCompliant: true
  },
  {
    category: 'WORKERS_RIGHTS_CONDITIONS',
    title: 'Gerechte Arbeitsbedingungen & Beschäftigtenrechte',
    charterArticle: 'Art. 31 Charta der Grundrechte der EU',
    description: 'Jede Arbeitnehmerin und jeder Arbeitnehmer hat das Recht auf gesunde, sichere und würdige Arbeitsbedingungen.',
    riskProbability: 'MEDIUM',
    riskSeverity: 'MEDIUM',
    identifiedVulnerabilities: 'Unverhältnismäßige Leistungsüberwachung oder unzulässige Verhaltensanalyse am Arbeitsplatz durch KI-gestützte Arbeitsablaufoptimierung.',
    mitigationMeasures: 'Strikter Ausschluss biometrischer Echtzeit-Emotionserkennung am Arbeitsplatz (Art. 5 EU AI Act), Information und Beteiligung des Betriebsrats.',
    humanOversightMechanism: 'Klare Betriebsvereinbarung zur KI-Nutzung und Beschwerdekanal für Beschäftigte.',
    isCompliant: true
  },
  {
    category: 'FREEDOM_OF_EXPRESSION',
    title: 'Freiheit der Meinungsäußerung & Informationsfreiheit',
    charterArticle: 'Art. 11 Charta der Grundrechte der EU',
    description: 'Jede Person hat das Recht auf freie Meinungsäußerung. Dieses Recht schließt die Freiheit ein, Informationen ohne behördliche Eingriffe zu empfangen.',
    riskProbability: 'LOW',
    riskSeverity: 'MEDIUM',
    identifiedVulnerabilities: 'Übermäßige Zensur oder ideologische Einseitigkeit von generierten Texten durch unausgewogene Guardrail-Filter (Over-Refusal).',
    mitigationMeasures: 'Ausgewogene Modellkalibrierung mit transparenten Inhaltsfilter-Regeln, die sachliche Informationsbereitstellung nicht unbegründet blockieren.',
    humanOversightMechanism: 'Feedback-Schleife zur Korrektur ungerechtfertigter Filter-Blockaden (False Positives).',
    isCompliant: true
  },
  {
    category: 'ACCESSIBILITY_INCLUSION',
    title: 'Integration von Menschen mit Behinderung & Barrierefreiheit',
    charterArticle: 'Art. 26 Charta der Grundrechte der EU',
    description: 'Die Union anerkennt und achtet den Anspruch von Menschen mit Behinderung auf Maßnahmen zur Gewährleistung ihrer Selbstständigkeit.',
    riskProbability: 'MEDIUM',
    riskSeverity: 'MEDIUM',
    identifiedVulnerabilities: 'Rein visuelle oder rein auditive Ausgabeformate ohne Screenreader-Unterstützung oder unzureichende Farbkontraste.',
    mitigationMeasures: 'Konformität mit der europäischen Norm EN 301 549 V3.2.1 und WCAG 2.1 Level AA (Semantische HTML-Elemente, Alternativtexte, Tastaturbedienbarkeit).',
    humanOversightMechanism: 'Barrierefreiheits-Tests mit assistiven Technologien vor jedem Major-Release.',
    isCompliant: true
  }
];

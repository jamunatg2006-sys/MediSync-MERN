import { getDaysDifference } from './timeIntelligence';

const riskWeight = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3
};

const normalize = (value) => String(value || '').trim().toLowerCase();

export const sortConsultations = (consultations = []) =>
  [...consultations].sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));

export const getRepeatedSymptoms = (consultations = [], limit = 3) => {
  const recent = sortConsultations(consultations).slice(-limit);
  const counts = new Map();

  recent.forEach((consultation) => {
    consultation.symptoms?.forEach((symptom) => {
      const key = normalize(symptom);
      if (key) counts.set(key, (counts.get(key) || 0) + 1);
    });
  });

  return [...counts.entries()]
    .filter(([, count]) => count > 1)
    .map(([symptom, count]) => ({ symptom, count }));
};

export const getHealthTrend = (consultations = []) => {
  const ordered = sortConsultations(consultations).filter((item) => Number.isFinite(Number(item.healthScore)));
  const latest = ordered.at(-1);
  const previous = ordered.at(-2);

  if (!latest || !previous) {
    return { status: 'Stable', direction: 'flat', arrow: '→', delta: 0 };
  }

  const delta = Number(latest.healthScore) - Number(previous.healthScore);
  if (delta >= 5) return { status: 'Improving', direction: 'up', arrow: '↑', delta };
  if (delta <= -5) return { status: 'Worsening', direction: 'down', arrow: '↓', delta };
  return { status: 'Stable', direction: 'flat', arrow: '→', delta };
};

export const getRiskTrend = (consultations = [], currentRisk = 'LOW') => {
  const ordered = sortConsultations(consultations);
  const latest = ordered.at(-1);
  const previous = ordered.at(-2);
  const latestRisk = latest?.riskLevel || latest?.aiInsights?.riskLevel || currentRisk;
  const previousRisk = previous?.riskLevel || previous?.aiInsights?.riskLevel || currentRisk;

  if ((riskWeight[latestRisk] || 1) > (riskWeight[previousRisk] || 1)) return 'increasing';
  if ((riskWeight[latestRisk] || 1) < (riskWeight[previousRisk] || 1)) return 'decreasing';
  return 'stable';
};

export const getDuplicateTests = (consultations = []) => {
  const tests = [];

  sortConsultations(consultations).forEach((consultation) => {
    consultation.tests?.forEach((test) => {
      const name = normalize(test.testName || test.name);
      if (!name) return;
      tests.push({
        name,
        label: test.testName || test.name,
        date: test.date || consultation.createdAt
      });
    });
  });

  const duplicates = [];
  for (let index = tests.length - 1; index > 0; index -= 1) {
    const current = tests[index];
    const previous = tests.slice(0, index).reverse().find((test) => test.name === current.name);
    if (previous) {
      duplicates.push({
        testName: current.label,
        daysAgo: getDaysDifference(previous.date, current.date),
        previousDate: previous.date
      });
    }
  }

  return duplicates;
};

export const buildAlerts = (patient) => {
  const consultations = patient?.consultations || [];
  const ordered = sortConsultations(consultations);
  const latest = ordered.at(-1);
  const repeatedSymptoms = getRepeatedSymptoms(consultations);
  const riskTrend = getRiskTrend(consultations, patient?.riskLevel);
  const duplicateTests = getDuplicateTests(consultations);
  const alerts = [];

  if (latest) {
    const daysSinceLastConsultation = getDaysDifference(latest.createdAt);
    if (daysSinceLastConsultation !== null && daysSinceLastConsultation >= 14) {
      alerts.push({
        type: 'warning',
        title: 'Consultation gap detected',
        message: `You have not consulted a doctor in ${daysSinceLastConsultation} days`
      });
    }
  }

  repeatedSymptoms.forEach(({ symptom, count }) => {
    alerts.push({
      type: 'warning',
      title: 'Repeated symptom pattern',
      message: `Repeated ${symptom} detected ${count} times in recent visits`
    });
  });

  if (riskTrend === 'increasing') {
    alerts.push({
      type: 'critical',
      title: 'Risk trend increasing',
      message: 'Health risk is increasing over recent visits'
    });
  }

  duplicateTests.slice(0, 3).forEach((test) => {
    alerts.push({
      type: 'info',
      title: 'Duplicate test intelligence',
      message: `${test.testName} was already done ${test.daysAgo === 0 ? 'today' : `${test.daysAgo} day${test.daysAgo === 1 ? '' : 's'} ago`}`
    });
  });

  return alerts;
};

export const buildDoctorSummary = (patient) => {
  const repeatedSymptoms = getRepeatedSymptoms(patient?.consultations || []);
  const risk = patient?.riskLevel || 'LOW';
  const history = patient?.medicalHistory || [];

  if (!patient?.consultations?.length) {
    return 'No consultations recorded yet. Add a consultation to generate a doctor-ready pre-diagnosis summary.';
  }

  const symptomText = repeatedSymptoms.length
    ? `recurring ${repeatedSymptoms.map((item) => item.symptom).join(', ')}`
    : 'recent symptom activity';
  const riskText = risk === 'HIGH' ? 'high clinical risk' : risk === 'MEDIUM' ? 'moderate clinical risk' : 'low immediate risk';
  const historyText = history.length ? ` with history of ${history.slice(0, 3).join(', ')}` : '';
  const recommendation = risk === 'HIGH'
    ? 'Recommend urgent doctor evaluation and focused diagnostic review.'
    : risk === 'MEDIUM'
      ? 'Recommend scheduled follow-up and monitoring for progression.'
      : 'Recommend routine follow-up and preventive monitoring.';

  return `Patient shows ${symptomText}${historyText}. Current profile indicates ${riskText}. ${recommendation}`;
};

export const buildFollowUp = (patient) => {
  const consultations = sortConsultations(patient?.consultations || []);
  const latest = consultations.at(-1);
  const daysSinceLastConsultation = latest ? getDaysDifference(latest.createdAt) : null;
  const repeatedSymptoms = getRepeatedSymptoms(consultations);
  const risk = patient?.riskLevel || 'LOW';

  if (risk === 'HIGH') {
    return {
      urgency: 'urgent',
      title: 'Consult doctor urgently',
      message: 'High risk signals need immediate clinical review.'
    };
  }

  if (risk === 'MEDIUM' || repeatedSymptoms.length > 0) {
    return {
      urgency: 'soon',
      title: 'Follow-up recommended in 7 days',
      message: 'Moderate risk or recurring symptoms should be reviewed soon.'
    };
  }

  if (daysSinceLastConsultation === null || daysSinceLastConsultation > 30) {
    return {
      urgency: 'routine',
      title: 'Schedule a routine consultation',
      message: 'A fresh review will keep your health twin current.'
    };
  }

  return {
    urgency: 'stable',
    title: 'Continue routine monitoring',
    message: 'No urgent follow-up signal detected from recent records.'
  };
};

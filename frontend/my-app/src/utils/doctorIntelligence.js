import { getDaysDifference } from './timeIntelligence';

const riskWeight = { LOW: 1, MEDIUM: 2, HIGH: 3 };

export const getPatientName = (patient) => patient?.userId?.name || patient?.name || 'Unknown Patient';

export const getLatestConsultation = (patient) =>
  [...(patient?.consultations || [])].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))[0];

export const getDoctorStats = (patients = []) => {
  const highRisk = patients.filter((patient) => patient.riskLevel === 'HIGH').length;
  const mediumRisk = patients.filter((patient) => patient.riskLevel === 'MEDIUM').length;
  const lowRisk = patients.filter((patient) => patient.riskLevel === 'LOW').length;
  const pendingFollowUps = patients.filter((patient) => {
    const latest = getLatestConsultation(patient);
    const days = latest ? getDaysDifference(latest.createdAt) : null;
    return patient.riskLevel === 'HIGH' || days === null || days >= 14;
  }).length;

  return {
    total: patients.length,
    highRisk,
    mediumRisk,
    lowRisk,
    pendingFollowUps
  };
};

export const getProgression = (patient) => {
  const scored = [...(patient?.consultations || [])]
    .filter((consultation) => Number.isFinite(Number(consultation.healthScore)))
    .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
  const latest = scored.at(-1);
  const previous = scored.at(-2);

  if (!latest || !previous) return { label: 'Stable', tone: 'stable', delta: 0 };

  const delta = Number(latest.healthScore) - Number(previous.healthScore);
  if (delta >= 5) return { label: 'Improving', tone: 'low', delta };
  if (delta <= -5) return { label: 'Worsening', tone: 'high', delta };

  const latestRisk = riskWeight[latest.riskLevel] || 1;
  const previousRisk = riskWeight[previous.riskLevel] || 1;
  if (latestRisk > previousRisk) return { label: 'Worsening', tone: 'high', delta };
  if (latestRisk < previousRisk) return { label: 'Improving', tone: 'low', delta };

  return { label: 'Stable', tone: 'stable', delta };
};

export const getRepeatedSymptoms = (patient) => {
  const recent = [...(patient?.consultations || [])]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 3);
  const counts = new Map();

  recent.forEach((consultation) => {
    consultation.symptoms?.forEach((symptom) => {
      const key = String(symptom).trim().toLowerCase();
      if (key) counts.set(key, (counts.get(key) || 0) + 1);
    });
  });

  return [...counts.entries()].filter(([, count]) => count > 1).map(([symptom, count]) => ({ symptom, count }));
};

export const buildSmartSummary = (patient) => {
  const repeated = getRepeatedSymptoms(patient);
  const latest = getLatestConsultation(patient);
  const risk = patient?.riskLevel || 'LOW';

  if (!latest) return 'No consultation history is available yet. Add a consultation to generate clinical context.';

  const symptoms = repeated.length
    ? `recurring ${repeated.map((item) => item.symptom).join(', ')}`
    : `recent ${latest.symptoms?.slice(0, 3).join(', ') || 'symptom activity'}`;
  const history = patient?.medicalHistory?.length ? ` History includes ${patient.medicalHistory.slice(0, 3).join(', ')}.` : '';

  return `${getPatientName(patient)} shows ${symptoms}. Current risk level is ${risk}.${history}`;
};

export const buildNextActions = (patient) => {
  const latest = getLatestConsultation(patient);
  const repeated = getRepeatedSymptoms(patient).map((item) => item.symptom);
  const symptoms = (latest?.symptoms || []).map((symptom) => String(symptom).toLowerCase());
  const actions = [];

  if (patient?.riskLevel === 'HIGH') {
    actions.push({ type: 'Urgency', text: 'Review urgently today', tone: 'high' });
  } else if (patient?.riskLevel === 'MEDIUM') {
    actions.push({ type: 'Follow-up', text: 'Schedule follow-up within 7 days', tone: 'medium' });
  } else {
    actions.push({ type: 'Follow-up', text: 'Continue routine monitoring', tone: 'low' });
  }

  if (symptoms.some((symptom) => symptom.includes('chest'))) {
    actions.push({ type: 'Test', text: 'Consider ECG and cardiac markers', tone: 'high' });
  }
  if (symptoms.some((symptom) => symptom.includes('fever') || symptom.includes('cough'))) {
    actions.push({ type: 'Test', text: 'Consider CBC and respiratory evaluation', tone: 'medium' });
  }
  if (repeated.length > 0) {
    actions.push({ type: 'Pattern', text: `Track recurring ${repeated.join(', ')}`, tone: 'medium' });
  }

  return actions;
};

export const buildMissedAlerts = (patients = []) =>
  patients
    .map((patient) => {
      const latest = getLatestConsultation(patient);
      const days = latest ? getDaysDifference(latest.createdAt) : null;
      return { patient, days };
    })
    .filter(({ patient, days }) => days === null || days >= (patient.riskLevel === 'HIGH' ? 7 : 14))
    .map(({ patient, days }) => ({
      patient,
      message: days === null
        ? `${getPatientName(patient)} has no consultation history`
        : `${getPatientName(patient)} has not been reviewed in ${days} days`
    }));

export const findDuplicateTests = (patient) => {
  const tests = [];
  [...(patient?.consultations || [])]
    .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0))
    .forEach((consultation) => {
      consultation.tests?.forEach((test) => {
        const name = String(test.testName || test.name || '').trim().toLowerCase();
        if (name) tests.push({ name, label: test.testName || test.name, date: test.date || consultation.createdAt });
      });
    });

  const duplicates = [];
  for (let index = tests.length - 1; index > 0; index -= 1) {
    const current = tests[index];
    const previous = tests.slice(0, index).reverse().find((test) => test.name === current.name);
    if (previous) {
      duplicates.push({
        testName: current.label,
        daysAgo: getDaysDifference(previous.date, current.date)
      });
    }
  }

  return duplicates;
};

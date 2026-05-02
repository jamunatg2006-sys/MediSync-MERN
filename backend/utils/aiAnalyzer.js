const includesSymptom = (symptoms, term) =>
  symptoms.some((symptom) => symptom.includes(term));

const analyzeSymptoms = (symptoms, patientAge, medicalHistory = []) => {
  const symptomLower = symptoms.map((symptom) => String(symptom).toLowerCase());
  const historyLower = medicalHistory.map((item) => String(item).toLowerCase());
  let riskLevel = 'LOW';
  let healthScore = 86;
  const explanation = [];

  if (includesSymptom(symptomLower, 'chest pain') || includesSymptom(symptomLower, 'chest discomfort')) {
    healthScore -= 28;
    explanation.push('Chest pain pattern detected. Cardiac evaluation should be considered.');

    if (
      includesSymptom(symptomLower, 'shortness of breath') ||
      includesSymptom(symptomLower, 'sweating') ||
      patientAge > 50 ||
      includesSymptom(historyLower, 'heart')
    ) {
      healthScore -= 15;
      explanation.push('Chest symptoms combined with risk factors increase urgency.');
    }
  }

  if (includesSymptom(symptomLower, 'fever') && includesSymptom(symptomLower, 'cough')) {
    healthScore -= 14;
    explanation.push('Fever with cough suggests possible respiratory infection.');

    if (includesSymptom(symptomLower, 'difficulty breathing') || includesSymptom(symptomLower, 'shortness of breath')) {
      healthScore -= 18;
      explanation.push('Breathing difficulty with fever requires prompt clinical review.');
    }
  }

  if (includesSymptom(symptomLower, 'fatigue')) {
    healthScore -= 8;
    explanation.push('Fatigue is present and should be tracked for persistence or progression.');
  }

  if (includesSymptom(symptomLower, 'headache')) {
    healthScore -= 5;
    explanation.push('Headache detected. Monitor hydration, sleep, severity, and recurrence.');
  }

  if (symptomLower.length >= 4) {
    healthScore -= 8;
    explanation.push('Multiple concurrent symptoms may indicate broader systemic stress.');
  }

  healthScore = Math.max(0, Math.min(100, healthScore));

  if (healthScore < 55) riskLevel = 'HIGH';
  else if (healthScore < 72) riskLevel = 'MEDIUM';

  if (explanation.length === 0) {
    explanation.push('No immediate high-risk symptom pattern detected from current inputs.');
    explanation.push('Continue routine monitoring and keep consultation history updated.');
  }

  return { riskLevel, healthScore, explanation };
};

module.exports = { analyzeSymptoms };

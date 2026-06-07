const express = require('express');
const axios = require('axios');
const Assessment = require('../models/Assessment');
const Profile = require('../models/Profile');
const auth = require('../middleware/auth');
const { sendStressReportEmail } = require('../util/email');

const router = express.Router();

function classifyStress(stressPercentage) {
  if (stressPercentage <= 30) return 'Low';
  if (stressPercentage <= 60) return 'Medium';
  return 'High';
}

function buildRecommendations({ stressLevel, answers, occupation, typingPatternScore }) {
  const lines = [];

  if (stressLevel === 'Low') {
    lines.push('Maintain a healthy lifestyle with balanced diet and regular light exercise.');
    lines.push('Include short daily meditation or breathing exercises to keep stress low.');
  } else if (stressLevel === 'Medium') {
    lines.push('Adopt structured stress management techniques like mindfulness and journaling.');
    lines.push('Prioritize sleep hygiene and reduce late-night screen time.');
    lines.push('Set clear boundaries between work/study and personal time.');
  } else {
    lines.push('Consider immediate stress reduction techniques such as deep breathing and short breaks.');
    lines.push('Reduce workload where possible and delegate or postpone non-urgent tasks.');
    lines.push('If stress persists, consider talking to a mental health professional or doctor.');
  }

  const medicalScore = answers.slice(0, 3).reduce((a, b) => a + b, 0);
  const healthScore = answers.slice(3, 7).reduce((a, b) => a + b, 0);

  if (medicalScore >= 10) {
    lines.push('Your responses suggest notable medical stress. Consult a healthcare professional for proper evaluation.');
  }

  if (healthScore >= 14) {
    lines.push('Focus on improving sleep, physical activity, and diet consistency to lower your stress.');
  }

  if (occupation === 'Student') {
    lines.push('Plan study schedules early and break large tasks into smaller pieces before exams.');
  } else if (occupation === 'IT Employee') {
    lines.push('Discuss realistic deadlines with your team and include short screen breaks during the day.');
  } else if (occupation === 'Government Employee') {
    lines.push('Use checklists to manage administrative responsibilities and seek clarity on changing regulations.');
  } else if (occupation === 'Self Employed') {
    lines.push('Track income and expenses regularly and build a small emergency fund to reduce financial stress.');
  } else if (occupation === 'Freelancer') {
    lines.push('Stabilize workload by diversifying clients and using contracts with clear payment terms.');
  } else if (occupation === 'Daily Wages Worker') {
    lines.push('Seek local community or support schemes that can help with income stability where possible.');
  }

  if (typingPatternScore >= 4) {
    lines.push('Your typing pattern indicates higher emotional tension—try short relaxation breaks before important tasks.');
  } else if (typingPatternScore <= 2) {
    lines.push('Your typing pattern appears relatively calm, keep practicing mindful communication.');
  }

  return lines.join('\n');
}

router.post('/', auth, async (req, res) => {
  try {
    const { answers, typingPatternScore } = req.body;

    if (!Array.isArray(answers) || answers.length !== 11) {
      return res.status(400).json({ message: '11 question answers are required' });
    }

    if (typingPatternScore < 1 || typingPatternScore > 5) {
      return res.status(400).json({ message: 'typingPatternScore must be between 1 and 5' });
    }

    const totalScore = answers.reduce((a, b) => a + b, 0);
    const stressPercentage = (totalScore / 55) * 100;
    const stressLevel = classifyStress(stressPercentage);

    const profile = await Profile.findOne({ userId: req.user.id });
    if (!profile) {
      return res.status(400).json({ message: 'Profile must be completed before assessment' });
    }

    const mlUrl = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000/predict';

    let mlPrediction = null;
    let mlStressLevel = null;
    try {
      const response = await axios.post(mlUrl, {
        answers,
        typing_pattern_score: typingPatternScore,
        age: profile.age,
        occupation: profile.occupation,
      });
      mlPrediction = response.data;
      const labelMap = { '0': 'Low', '1': 'Medium', '2': 'High' };
      mlStressLevel = labelMap[mlPrediction.predicted_label] || classifyStress(stressPercentage);
    } catch (err) {
      console.error('ML service error:', err.message);
    }

    const finalStressLevel = mlStressLevel || stressLevel;

    const recommendations = buildRecommendations({
      stressLevel: finalStressLevel,
      answers,
      occupation: profile.occupation,
      typingPatternScore,
    });

    const doc = await Assessment.create({
      userId: req.user.id,
      totalScore,
      stressPercentage,
      stressLevel: finalStressLevel,
      answers,
      typingPatternScore,
      age: profile.age,
      occupation: profile.occupation,
      recommendations,
    });

    try {
      if (profile.reportEmail) {
        await sendStressReportEmail({
          to: profile.reportEmail,
          name: profile.name,
          age: profile.age,
          occupation: profile.occupation,
          stressLevel: finalStressLevel,
          stressPercentage,
          recommendations,
        });
      }
    } catch (emailErr) {
      console.error('Email sending failed:', emailErr.message);
    }

    res.json({
      assessment: doc,
      mlPrediction,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;


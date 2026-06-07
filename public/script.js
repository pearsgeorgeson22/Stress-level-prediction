const API_BASE = '/api';

let authToken = null;
let profileCache = null;

const authSection = document.getElementById('auth-section');
const homeSection = document.getElementById('home-section');
const profileSection = document.getElementById('profile-section');
const assessmentSection = document.getElementById('assessment-section');
const historySection = document.getElementById('history-section');
const navMenu = document.getElementById('nav-menu');
const logoutBtn = document.getElementById('logout-btn');

const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginError = document.getElementById('login-error');
const registerError = document.getElementById('register-error');

const profileForm = document.getElementById('profile-form');
const profileMsg = document.getElementById('profile-message');

const assessmentForm = document.getElementById('assessment-form');
const questionsContainer = document.getElementById('questions-container');
const typingInput = document.getElementById('typing-input');
const typingError = document.getElementById('typing-error');
const assessmentError = document.getElementById('assessment-error');

const resultCard = document.getElementById('result-card');
const resultLevel = document.getElementById('result-level');
const resultPercentageText = document.getElementById('result-percentage-text');
const resultProgress = document.getElementById('result-progress');
const resultRecommendations = document.getElementById('result-recommendations');
const appointmentSuggestion = document.getElementById('appointment-suggestion');
const bookAppointmentBtn = document.getElementById('book-appointment-btn');

const historyBody = document.getElementById('history-body');

let typingStartTime = null;
let typingCharTimes = [];

function showSection(section) {
  [authSection, homeSection, profileSection, assessmentSection, historySection].forEach((s) =>
    s.classList.add('hidden')
  );
  section.classList.remove('hidden');
}

function setLoggedIn(state) {
  if (state) {
    authSection.classList.add('hidden');
    navMenu.classList.remove('hidden');
    showSection(homeSection);
  } else {
    authToken = null;
    profileCache = null;
    localStorage.removeItem('stress_jwt');
    navMenu.classList.add('hidden');
    showSection(authSection);
  }
}

tabLogin.addEventListener('click', () => {
  tabLogin.classList.add('active');
  tabRegister.classList.remove('active');
  loginForm.classList.remove('hidden');
  registerForm.classList.add('hidden');
  if (sessionStorage.getItem('reg_success')) {
    sessionStorage.removeItem('reg_success');
    loginError.classList.remove('error-text');
    loginError.classList.add('info-text');
    loginError.textContent = 'Registration successful. Please login below.';
  }
});

tabRegister.addEventListener('click', () => {
  tabRegister.classList.add('active');
  tabLogin.classList.remove('active');
  registerForm.classList.remove('hidden');
  loginForm.classList.add('hidden');
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.textContent = '';
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      loginError.textContent = data.message || 'Login failed';
      return;
    }
    authToken = data.token;
    localStorage.setItem('stress_jwt', authToken);
    await loadProfile();
    setLoggedIn(true);
    if (!profileCache) {
      showSection(profileSection);
    } else {
      showSection(homeSection);
    }
  } catch (err) {
    loginError.textContent = 'Network error';
  }
});

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  registerError.textContent = '';
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;

  const nameRegex = /^[A-Za-z ]+$/;
  const emailRegex = /.+@.+\.com$/;

  if (!nameRegex.test(name)) {
    registerError.textContent = 'Name must contain alphabets and spaces only';
    return;
  }
  if (!emailRegex.test(email)) {
    registerError.textContent = 'Email must contain @ and end with .com';
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      registerError.textContent = data.message || 'Registration failed';
      return;
    }
    registerForm.reset();
    sessionStorage.setItem('reg_success', '1');
    tabLogin.click();
  } catch (err) {
    registerError.textContent = 'Network error';
  }
});

logoutBtn.addEventListener('click', () => {
  setLoggedIn(false);
});

navMenu.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn || btn.id === 'logout-btn') return;
  const sectionId = btn.getAttribute('data-section');
  if (sectionId === 'home') showSection(homeSection);
  if (sectionId === 'profile') {
    showSection(profileSection);
    loadProfile();
  }
  if (sectionId === 'assessment') {
    showSection(assessmentSection);
    initQuestions();
  }
  if (sectionId === 'history') {
    showSection(historySection);
    loadHistory();
  }
});

function authHeaders() {
  return authToken
    ? {
        Authorization: `Bearer ${authToken}`,
        'Content-Type': 'application/json',
      }
    : { 'Content-Type': 'application/json' };
}

async function loadProfile() {
  if (!authToken) return;
  try {
    const res = await fetch(`${API_BASE}/profile`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = await res.json();
    if (res.status === 401) {
      // Token invalid or user no longer exists: force login
      setLoggedIn(false);
      return;
    }
    if (res.ok && data.profile) {
      profileCache = data.profile;
      document.getElementById('profile-name').value = data.profile.name;
      document.getElementById('profile-age').value = data.profile.age;
      document.getElementById('profile-gender').value = data.profile.gender;
      document.getElementById('profile-occupation').value = data.profile.occupation;
      document.getElementById('profile-report-email').value = data.profile.reportEmail;
    }
  } catch {
    // ignore
  }
}

profileForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  profileMsg.textContent = '';
  const payload = {
    name: document.getElementById('profile-name').value.trim(),
    age: Number(document.getElementById('profile-age').value),
    gender: document.getElementById('profile-gender').value,
    occupation: document.getElementById('profile-occupation').value,
    reportEmail: document.getElementById('profile-report-email').value.trim(),
  };
  try {
    const res = await fetch(`${API_BASE}/profile`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      profileMsg.textContent = data.message || 'Unable to save profile';
      profileMsg.classList.remove('info-text');
      profileMsg.classList.add('error-text');
      return;
    }
    profileCache = data.profile;
    profileMsg.textContent = 'Profile saved successfully. Redirecting to assessment...';
    profileMsg.classList.remove('error-text');
    profileMsg.classList.add('info-text');
    // After successful profile completion, go directly to assessment
    showSection(assessmentSection);
    initQuestions();
  } catch {
    profileMsg.textContent = 'Network error';
    profileMsg.classList.remove('info-text');
    profileMsg.classList.add('error-text');
  }
});

const baseQuestions = [
  'How often do you experience frequent headaches?',
  'Do you have stress-related medical conditions?',
  'Do you experience blood pressure fluctuations?',
  'How would you rate your sleep quality?',
  'How often do you feel physically exhausted?',
  'How balanced is your daily diet?',
  'How regularly do you exercise?',
];

const occupationQuestions = {
  Student: [
    'How stressful are your academic exams?',
    'How much pressure do assignments create?',
    'How concerned are you about your career future?',
    'How difficult is balancing study and personal life?',
  ],
  'IT Employee': [
    'How high is your workload pressure?',
    'How stressful are tight deadlines?',
    'How mentally exhausting is your work?',
    'How difficult is work-life balance?',
  ],
  'Government Employee': [
    'How stressful are administrative responsibilities?',
    'How much pressure do public demands create?',
    'How challenging are workplace policies?',
    'How often do regulations cause stress?',
  ],
  'Self Employed': [
    'How stressful is managing business alone?',
    'How often does financial uncertainty affect you?',
    'How challenging is handling customers?',
    'How difficult is maintaining steady income?',
  ],
  Freelancer: [
    'How stressful is finding consistent projects?',
    'How often do payment delays create pressure?',
    'How challenging is managing multiple clients?',
    'How difficult is maintaining job stability?',
  ],
  'Daily Wages Worker': [
    'How stressful is daily work uncertainty?',
    'How often does income instability affect you?',
    'How physically exhausting is your work?',
    'How difficult is supporting family needs?',
  ],
};

function initQuestions() {
  questionsContainer.innerHTML = '';

  const occupation =
    document.getElementById('profile-occupation').value ||
    (profileCache && profileCache.occupation) ||
    'Student';

  const occQs = occupationQuestions[occupation] || occupationQuestions['Student'];

  const allQuestions = [...baseQuestions, ...occQs];

  allQuestions.forEach((q, idx) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'question-group';
    const label = document.createElement('div');
    label.className = 'question-title';
    label.textContent = `${idx + 1}. ${q}`;
    const input = document.createElement('input');
    input.type = 'number';
    input.min = '1';
    input.max = '5';
    input.placeholder = '1-5';
    input.required = true;
    input.className = 'scale-input';
    input.dataset.index = String(idx);
    wrapper.appendChild(label);
    wrapper.appendChild(input);
    questionsContainer.appendChild(wrapper);
  });
}

typingInput.addEventListener('focus', () => {
  typingStartTime = performance.now();
  typingCharTimes = [];
});

typingInput.addEventListener('input', () => {
  const now = performance.now();
  typingCharTimes.push(now);
});

function computeTypingPatternScore(text) {
  const cleaned = text.replace(/[^A-Za-z ]/g, '');
  if (cleaned !== text) return null;
  const len = cleaned.length;
  if (len < 30 || len > 35) return null;
  if (!typingStartTime || typingCharTimes.length < 2) return 3;

  const letterCount = cleaned.replace(/ /g, '').length;
  const durationSec = (typingCharTimes[typingCharTimes.length - 1] - typingStartTime) / 1000;
  const cps = letterCount / Math.max(0.1, durationSec);

  let speedScore;
  if (cps < 2) speedScore = 2;
  else if (cps < 4) speedScore = 3;
  else if (cps < 6) speedScore = 4;
  else speedScore = 5;

  const intervals = [];
  for (let i = 1; i < typingCharTimes.length; i++) {
    intervals.push(typingCharTimes[i] - typingCharTimes[i - 1]);
  }
  const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  const variance =
    intervals.reduce((a, v) => a + Math.pow(v - avg, 2), 0) / Math.max(1, intervals.length - 1);

  let consistencyScore;
  if (variance < 100) consistencyScore = 1;
  else if (variance < 300) consistencyScore = 2;
  else if (variance < 600) consistencyScore = 3;
  else if (variance < 900) consistencyScore = 4;
  else consistencyScore = 5;

  const lowerText = cleaned.toLowerCase();
  const negativeWords = ['tired', 'anxious', 'worried', 'angry', 'sad', 'pressure', 'overwhelmed'];
  const positiveWords = ['calm', 'okay', 'fine', 'hopeful', 'relaxed'];

  let toneScore = 3;
  if (negativeWords.some((w) => lowerText.includes(w))) {
    toneScore = 4;
  }
  if (positiveWords.some((w) => lowerText.includes(w))) {
    toneScore = 2;
  }

  const combined = (speedScore + consistencyScore + toneScore) / 3;
  const finalScore = Math.min(5, Math.max(1, Math.round(combined)));
  return finalScore;
}

assessmentForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  assessmentError.textContent = '';
  typingError.textContent = '';

  if (!profileCache) {
    assessmentError.textContent = 'Complete your profile before taking the assessment.';
    return;
  }

  const inputs = questionsContainer.querySelectorAll('input[type="number"]');
  const answers = [];
  for (const input of inputs) {
    const raw = input.value.trim();
    if (raw === '') {
      assessmentError.textContent = 'Please select a value from 1 to 5 for all questions.';
      input.focus();
      return;
    }
    const val = Number(raw);
    if (val < 1 || val > 5 || !Number.isInteger(val)) {
      assessmentError.textContent = 'All answers must be between 1 and 5.';
      input.focus();
      return;
    }
    answers.push(val);
  }

  if (answers.length !== 11) {
    assessmentError.textContent = 'Exactly 11 answers are required.';
    return;
  }

  const text = typingInput.value.trim();
  const typingScore = computeTypingPatternScore(text);
  if (!typingScore) {
    typingError.textContent =
      'Please type a meaningful sentence of 30–35 characters (letters and spaces only).';
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/assessment`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        answers,
        typingPatternScore: typingScore,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      assessmentError.textContent = data.message || 'Unable to calculate stress.';
      return;
    }
    resultCard.classList.remove('hidden');
    renderResult(data.assessment);
    resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    await loadHistory();
  } catch {
    assessmentError.textContent = 'Network error';
  }
});

function renderResult(assessment) {
  if (!assessment) return;
  resultCard.classList.remove('hidden');

  const pct = assessment.stressPercentage;
  resultPercentageText.textContent = `${pct.toFixed(2)}%`;
  resultProgress.style.width = `${Math.min(100, Math.max(0, pct))}%`;

  let cls = 'result-low';
  if (assessment.stressLevel === 'Medium') cls = 'result-medium';
  if (assessment.stressLevel === 'High') cls = 'result-high';
  resultLevel.className = `result-level ${cls}`;
  resultLevel.textContent = `Stress Level: ${assessment.stressLevel}`;
  resultRecommendations.textContent = assessment.recommendations || '';
  const dateEl = document.getElementById('result-date');
  if (dateEl) dateEl.textContent = assessment.createdAt ? new Date(assessment.createdAt).toLocaleString() : new Date().toLocaleString();

  if (pct > 50) {
    appointmentSuggestion.classList.remove('hidden');
  } else {
    appointmentSuggestion.classList.add('hidden');
  }
}

if (bookAppointmentBtn) {
  bookAppointmentBtn.addEventListener('click', () => {
    window.location.href = 'appointment.html';
  });
}

let historyChartInstance = null;

async function loadHistory() {
  if (!authToken) return;
  try {
    const res = await fetch(`${API_BASE}/history`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = await res.json();
    if (!res.ok) return;
    const history = data.history || [];
    historyBody.innerHTML = '';
    const labels = [];
    const values = [];

    history.forEach((item) => {
      const tr = document.createElement('tr');
      const date = new Date(item.createdAt);
      labels.push(date.toLocaleDateString());
      values.push(item.stressPercentage);

      const tdDate = document.createElement('td');
      tdDate.textContent = date.toLocaleString();

      const tdLevel = document.createElement('td');
      const tag = document.createElement('span');
      tag.className = 'tag ' + item.stressLevel.toLowerCase();
      tag.textContent = item.stressLevel;
      tdLevel.appendChild(tag);

      const tdPct = document.createElement('td');
      tdPct.textContent = `${item.stressPercentage.toFixed(2)}%`;

      const tdSummary = document.createElement('td');
      const firstLine = (item.recommendations || '').split('\n')[0];
      tdSummary.textContent = firstLine;

      tr.appendChild(tdDate);
      tr.appendChild(tdLevel);
      tr.appendChild(tdPct);
      tr.appendChild(tdSummary);
      historyBody.appendChild(tr);
    });

    const ctx = document.getElementById('history-chart').getContext('2d');
    if (historyChartInstance) {
      historyChartInstance.destroy();
    }
    historyChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Stress %',
            data: values,
            borderColor: '#42a5f5',
            backgroundColor: 'rgba(66, 165, 245, 0.2)',
            tension: 0.3,
            fill: true,
          },
        ],
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
          },
        },
      },
    });
  } catch {
    // ignore errors
  }
}

window.addEventListener('load', async () => {
  const stored = localStorage.getItem('stress_jwt');
  if (stored) {
    authToken = stored;
    setLoggedIn(true);
    await loadProfile();
  } else {
    setLoggedIn(false);
  }
});


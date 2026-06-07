const nodemailer = require('nodemailer');

const port = Number(process.env.SMTP_PORT) || 587;
const isSecure = port === 465; // true only for 465

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,        // smtp.gmail.com
  port,
  secure: isSecure,
  auth: {
    user: process.env.SMTP_USER,      // your full Gmail address
    pass: process.env.SMTP_PASS,      // Gmail app password
  },
});

async function sendStressReportEmail({ to, name, age, occupation, stressLevel, stressPercentage, recommendations }) {
  const subject = 'Your Stress Level Assessment Result – Take a Moment for Yourself';

  const html = `
    <h2>Hello ${name},</h2>
    <p>Here is your recent stress assessment result:</p>
    <ul>
      <li><strong>Age:</strong> ${age}</li>
      <li><strong>Occupation:</strong> ${occupation}</li>
      <li><strong>Stress Level:</strong> ${stressLevel}</li>
      <li><strong>Stress Percentage:</strong> ${stressPercentage.toFixed(2)}%</li>
      <li><strong>Date & Time:</strong> ${new Date().toLocaleString()}</li>
    </ul>
    <h3>Personalized Recommendations</h3>
    <p>${recommendations.replace(/\n/g, '<br/>')}</p>
    <p>Take a moment for yourself today.</p>
  `;

  const from = process.env.SMTP_FROM || 'no-reply@stressapp.com';

  await transporter.sendMail({
    from,
    to,
    subject,
    html,
  });
}

module.exports = { sendStressReportEmail };


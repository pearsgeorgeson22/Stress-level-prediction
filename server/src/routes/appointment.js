const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const jwt = require('jsonwebtoken');

const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const User = require('../models/User');

// Middleware to verify token for protected routes
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// GET /api/appointment/doctors/:district
router.get('/doctors/:district', async (req, res) => {
  try {
    const district = req.params.district;
    const doctors = await Doctor.find({ district });
    res.json({ doctors });
  } catch (error) {
    console.error('Error fetching doctors:', error);
    res.status(500).json({ message: 'Server error while fetching doctors.' });
  }
});

// POST /api/appointment/book
router.post('/book', verifyToken, async (req, res) => {
  try {
    const { doctor_id, appointment_date } = req.body;
    const userId = req.user.id;

    if (!doctor_id || !appointment_date) {
      return res.status(400).json({ message: 'Doctor ID and Appointment Date are required.' });
    }

    const doctor = await Doctor.findById(doctor_id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found.' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const appointment = new Appointment({
      user_id: userId,
      doctor_id: doctor._id,
      doctor_name: doctor.name,
      hospital_name: doctor.hospital_name,
      hospital_address: doctor.hospital_address,
      hospital_phone: doctor.hospital_phone,
      district: doctor.district,
      appointment_date: new Date(appointment_date)
    });

    await appointment.save();

    // Send Confirmation Email
    try {
      // Configuration for SMTP
      // For testing, we use Mailtrap or a generic SMTP. The user will need to configure real SMTP in production
     
      const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});
const mailOptions = {
  from: `"Stress App" <${process.env.SMTP_USER}>`,
  to: user.email,
  subject: 'Doctor Appointment Confirmation',
        html: `
          <h2>Appointment Confirmation</h2>
          <p>Dear ${user.name},</p>
          <p>Your appointment has been successfully booked. Here are the details:</p>
          <ul>
            <li><strong>Doctor Name:</strong> ${doctor.name}</li>
            <li><strong>Hospital Name:</strong> ${doctor.hospital_name}</li>
            <li><strong>Hospital Address:</strong> ${doctor.hospital_address}</li>
            <li><strong>Appointment Date:</strong> ${new Date(appointment_date).toLocaleDateString()}</li>
            <li><strong>Hospital Contact Number:</strong> ${doctor.hospital_phone}</li>
          </ul>
          <p>Thank you for using our service.</p>
        `
      };

      await transporter.sendMail(mailOptions);
      console.log('Confirmation email sent to', user.email);
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
      // We don't fail the booking if email fails, but we log the error
    }

    res.status(201).json({ message: 'Appointment booked successfully.', appointment });

  } catch (error) {
    console.error('Error booking appointment:', error);
    res.status(500).json({ message: 'Server error while booking appointment.' });
  }
});

module.exports = router;

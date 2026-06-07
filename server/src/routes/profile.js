const express = require('express');
const Profile = require('../models/Profile');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const profile = await Profile.findOne({ userId: req.user.id });
    res.json({ profile });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { name, age, gender, occupation, reportEmail } = req.body;

    if (!name || typeof name !== 'string') {
      return res.status(400).json({ message: 'Name is required' });
    }
    if (age === undefined || age === null || age === '') {
      return res.status(400).json({ message: 'Age is required' });
    }
    const ageNum = Number(age);
    if (isNaN(ageNum)) {
      return res.status(400).json({ message: 'Age must be a number' });
    }

    if (!/^[A-Za-z ]+$/.test(name)) {
      return res.status(400).json({ message: 'Name must contain alphabets and spaces only' });
    }

    if (ageNum < 18 || ageNum > 60) {
      return res.status(400).json({ message: 'Age must be between 18 and 60' });
    }

    if (!['Male', 'Female', 'Other'].includes(gender)) {
      return res.status(400).json({ message: 'Invalid gender' });
    }

    const validOccupations = [
      'Student',
      'IT Employee',
      'Government Employee',
      'Freelancer',
      'Self Employed',
      'Daily Wages Worker',
    ];

    if (!validOccupations.includes(occupation)) {
      return res.status(400).json({ message: 'Invalid occupation' });
    }

    if (!/.+@.+\.com$/.test(reportEmail)) {
      return res.status(400).json({ message: 'Email must contain @ and end with .com' });
    }

    const existing = await Profile.findOne({ userId: req.user.id });
    if (existing) {
      existing.name = name;
      existing.age = ageNum;
      existing.gender = gender;
      existing.occupation = occupation;
      existing.reportEmail = reportEmail;
      await existing.save();
      return res.json({ profile: existing });
    }

    const profile = await Profile.create({
      userId: req.user.id,
      name,
      age: ageNum,
      gender,
      occupation,
      reportEmail,
    });

    res.status(201).json({ profile });
  } catch (err) {
    console.error('Profile save error:', err);
    const msg = err.name === 'ValidationError' ? 'Validation failed. Please check your inputs.' : 'Server error';
    res.status(500).json({ message: msg });
  }
});

module.exports = router;


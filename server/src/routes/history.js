const express = require('express');
const Assessment = require('../models/Assessment');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const items = await Assessment.find({ userId: req.user.id })
      .sort({ createdAt: 1 })
      .select('createdAt stressLevel stressPercentage recommendations');

    res.json({ history: items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;


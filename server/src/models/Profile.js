const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name: {
      type: String,
      required: true,
      match: [/^[A-Za-z ]+$/, 'Name must contain alphabets and spaces only'],
    },
    age: {
      type: Number,
      required: true,
      min: 18,
      max: 60,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      required: true,
    },
    occupation: {
      type: String,
      enum: [
        'Student',
        'IT Employee',
        'Government Employee',
        'Freelancer',
        'Self Employed',
        'Daily Wages Worker',
      ],
      required: true,
    },
    reportEmail: {
      type: String,
      required: true,
      match: [/.+@.+\.com$/, 'Email must contain @ and end with .com'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Profile', profileSchema);


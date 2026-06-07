const mongoose = require('mongoose');

const assessmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    totalScore: { type: Number, required: true },
    stressPercentage: { type: Number, required: true },
    stressLevel: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      required: true,
    },
    answers: {
      type: [Number], // 11 question scores
      required: true,
    },
    typingPatternScore: { type: Number, required: true },
    age: { type: Number, required: true },
    occupation: { type: String, required: true },
    recommendations: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);


module.exports = mongoose.model('Assessment', assessmentSchema);


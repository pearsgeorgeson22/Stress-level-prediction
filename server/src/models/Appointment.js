const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  doctor_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true,
  },
  doctor_name: {
    type: String,
    required: true,
  },
  hospital_name: {
    type: String,
    required: true,
  },
  hospital_address: {
    type: String,
    required: true,
  },
  hospital_phone: {
    type: String,
    required: true,
  },
  district: {
    type: String,
    required: true,
  },
  appointment_date: {
    type: Date,
    required: true,
  },
  booking_date: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ['Confirmed', 'Cancelled', 'Completed'],
    default: 'Confirmed',
  }
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);

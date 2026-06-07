const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  specialization: {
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
    index: true,
  }
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);

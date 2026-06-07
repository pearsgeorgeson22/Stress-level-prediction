const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/stress_app';

const districts = [
  "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", 
  "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kanchipuram", 
  "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai", 
  "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai", 
  "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi", 
  "Thanjavur", "Theni", "Thiruvallur", "Thiruvarur", "Thoothukudi", 
  "Tiruchirappalli", "Tirunelveli", "Tirupathur", "Tiruppur", 
  "Tiruvannamalai", "Vellore", "Viluppuram", "Virudhunagar"
];

const names = ["Dr. Aravind", "Dr. Karthik", "Dr. Priya", "Dr. Shalini", "Dr. Rajesh", "Dr. Meena", "Dr. Suresh"];
const specializations = ["Psychiatrist", "Clinical Psychologist", "Mental Health Counselor"];
const hospitals = ["Apollo Hospitals", "Kauvery Hospital", "Fortis Malar", "MIOT International", "Vasantham Clinic"];

const getRandomElement = (arr) => arr[Math.floor(Math.random() * arr.length)];
const getRandomPhone = () => '+91 ' + Math.floor(1000000000 + Math.random() * 9000000000);

const seedDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    await Doctor.deleteMany({});
    console.log('Cleared existing doctors');

    const seedData = [];

    // Create 3 doctors for each district
    for (const district of districts) {
      for (let i = 0; i < 3; i++) {
        seedData.push({
          name: getRandomElement(names) + ' ' + (i+1),
          specialization: getRandomElement(specializations),
          hospital_name: getRandomElement(hospitals) + ' ' + district,
          hospital_address: `Main Road, ${district}`,
          hospital_phone: getRandomPhone(),
          district: district
        });
      }
    }

    await Doctor.insertMany(seedData);
    console.log(`Successfully seeded ${seedData.length} doctors.`);

  } catch (err) {
    console.error('Error seeding DB:', err);
  } finally {
    mongoose.connection.close();
  }
};

seedDB();

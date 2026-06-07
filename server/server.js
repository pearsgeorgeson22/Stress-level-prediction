const path = require('path');
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

const authRoutes = require('./src/routes/auth');
const profileRoutes = require('./src/routes/profile');
const assessmentRoutes = require('./src/routes/assessment');
const historyRoutes = require('./src/routes/history');
const appointmentRoutes = require('./src/routes/appointment');

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/assessment', assessmentRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/appointment', appointmentRoutes);

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/stress_app';

const Profile = require('./src/models/Profile');

mongoose
  .connect(MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    try {
      await Profile.collection.dropIndex('user_1');
      console.log('Dropped legacy user_1 index');
    } catch (e) {
      if (!e.message?.includes('index not found') && e.code !== 27) {
        console.warn('Note:', e.message);
      }
    }
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });


require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

// Health Check
app.get('/', (req, res) => {
  res.send('SampleVault API is running');
});

// HARDCODED CONFIGURATION (For easy deployment)
const MONGO_URI_FALLBACK = 'mongodb+srv://admin:vpvM7aIpiWnSOTy2@cluster0.jtmxonw.mongodb.net/?appName=Cluster0';

// Database Connection
mongoose.connect(process.env.MONGO_URI || MONGO_URI_FALLBACK)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

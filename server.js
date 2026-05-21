const express = require('express');
const mongoose = require('mongoose');

const app = express();

app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://mongo:27017/automationdb')
  .then(() => console.log('Database Connected'))
  .catch(err => console.log('Database Error:', err));

// Database Model
const Record = mongoose.model('Record',
  new mongoose.Schema({
    name: String,
    createdAt: Date
  })
);

// Main Route
app.get('/', (req, res) => {
  res.send('<h1>Cloud Automation Platform Active</h1><p>Navigate to /records</p>');
});

// Fetch Records
app.get('/records', async (req, res) => {
  const records = await Record.find();
  res.json(records);
});

// Insert Record
app.post('/insert', async (req, res) => {
  const record = new Record({
    name: req.body.name,
    createdAt: new Date()
  });

  await record.save();

  res.json({
    message: 'Record Inserted Successfully',
    record
  });
});

// Health Endpoint
app.get('/status', (req, res) => {
  res.json({
    condition: 'running',
    uptime: process.uptime()
  });
});

app.listen(3000, () => {
  console.log('Application Running on Port 3000');
});
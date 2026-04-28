const mongoose = require('mongoose');

const missingPersonSchema = new mongoose.Schema({
  reporterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reportType: {
    type: String,
    enum: ['Seeker', 'Finder', 'PreRegistration'],
    required: true,
    default: 'Seeker'
  },
  reporterType: {
    type: String,
    enum: ['NGO', 'Family', 'Police', 'Normal Person'],
    required: true,
    default: 'Family'
  },
  name: { type: String, required: true },
  guardianName: { type: String },
  age: { type: Number, required: true },
  gender: { type: String, required: true },
  lastSeenLocation: { type: String, required: true },
  lastSeenDate: { type: Date, required: true },
  physicalDescription: { type: String },
  bloodGroup: { type: String },
  identifyingMarks: { type: String },
  clothing: { type: String },
  languageSpoken: { type: String },
  mentalCondition: { type: String },
  physicalDisability: { type: String },
  status: {
    type: String,
    enum: ['Missing', 'Found', 'Safe'],
    default: 'Missing'
  },
  images: [{ type: String }], // Array of image URLs/paths
  faceEmbeddings: [{ type: Number }], // Array of floats from AI service
  irisEmbeddings: [{ type: Number }], // Array of floats
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('MissingPerson', missingPersonSchema);

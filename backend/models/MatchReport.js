const mongoose = require('mongoose');

const matchReportSchema = new mongoose.Schema({
  reporterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Optional if public reports anonymously
  },
  uploadedImage: { type: String, required: true },
  matchedPersonId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MissingPerson'
  },
  confidenceScore: { type: Number },
  location: { type: String },
  reporterContact: { type: String },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('MatchReport', matchReportSchema);

// server/models/History.js
const mongoose = require('mongoose');

const HistorySchema = new mongoose.Schema({
  homeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Home', required: true },
  lightId: { type: mongoose.Schema.Types.ObjectId, required: true },
  lightName: { type: String, required: true },
  userName: { type: String, required: true },
  userEmail: { type: String, required: true },
  action: { type: String, enum: ['on','off'], required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('History', HistorySchema);

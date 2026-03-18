const mongoose = require('mongoose');

const ActivityLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true,
    enum: [
      'login', 'logout',
      'politician_added', 'politician_updated', 'politician_deleted',
      'event_added', 'event_updated', 'event_deleted',
      'template_uploaded', 'template_deleted',
      'campaign_created', 'campaign_started', 'campaign_completed',
      'image_generated', 'whatsapp_sent',
      'error_occurred'
    ]
  },
  user: {
    type: String,
    default: 'Admin'
  },
  module: {
    type: String,
    enum: ['auth', 'politician', 'event', 'template', 'campaign', 'system']
  },
  details: mongoose.Schema.Types.Mixed,
  ipAddress: String,
  status: {
    type: String,
    enum: ['success', 'error'],
    default: 'success'
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ActivityLog', ActivityLogSchema);
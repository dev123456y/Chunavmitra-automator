const mongoose = require('mongoose');

const CampaignSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Campaign name is required'],
    trim: true
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  templateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Template',
    required: true
  },
  politicians: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Politician'
  }],
  generatedImages: [{
    politicianId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Politician'
    },
    imagePath: String,
    imageUrl: String,
    status: {
      type: String,
      enum: ['pending', 'generated', 'failed'],
      default: 'pending'
    }
  }],
  whatsappMessages: [{
    politicianId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Politician'
    },
    message: String,
    mediaUrl: String,
    status: {
      type: String,
      enum: ['pending', 'sent', 'delivered', 'failed'],
      default: 'pending'
    },
    messageId: String,
    sentAt: Date,
    error: String
  }],
  status: {
    type: String,
    enum: ['draft', 'generating', 'ready', 'sending', 'completed', 'failed'],
    default: 'draft'
  },
  messageTemplate: {
    type: String,
    default: "Hello {Name} Ji, Your {EventName} creative is attached here. Thanks"
  },
  createdBy: {
    type: String,
    default: 'Admin'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  startedAt: Date,
  completedAt: Date
});

module.exports = mongoose.model('Campaign', CampaignSchema);
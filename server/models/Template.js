const mongoose = require('mongoose');

const TemplateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Template name is required'],
    trim: true
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: [true, 'Event is required']
  },
  images: [{
    type: String,
    required: [true, 'At least one image is required']
  }],
  tags: [{
    type: String,
    trim: true
  }],
  dimensions: {
    width: {
      type: Number,
      default: 1080
    },
    height: {
      type: Number,
      default: 1080
    }
  },
  uploadedBy: {
    type: String,
    default: 'Admin'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Template', TemplateSchema);
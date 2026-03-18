const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Event name is required'],
    trim: true
  },
  day: {
    type: Number,
    required: [true, 'Day is required'],
    min: 1,
    max: 31
  },
  month: {
    type: Number,
    required: [true, 'Month is required'],
    min: 1,
    max: 12
  },
  party: {
    type: String,
    enum: ['BJP', 'Congress', 'AAP', 'SP', 'BSP', 'All'],
    default: 'All'
  },
  category: {
    type: String,
    enum: ['National Holiday', 'Religious Festival', 'Party Event', 'Personal', 'Achievement', 'Promise'],
    default: 'National Holiday'
  },
  description: {
    type: String,
    trim: true
  },
  yearlyRepeat: {
    type: Boolean,
    default: true
  },
  templates: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Template'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Add index for month/day queries
EventSchema.index({ month: 1, day: 1 });

module.exports = mongoose.model('Event', EventSchema);
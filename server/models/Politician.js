const mongoose = require('mongoose');

const PoliticianSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  designation: {
    type: String,
    required: [true, 'Designation is required'],
    trim: true
  },
  party: {
    type: String,
    required: [true, 'Party is required'],
    enum: ['BJP', 'Congress', 'AAP', 'SP', 'BSP', 'Other'],
    default: 'BJP'
  },
  whatsapp: {
    type: String,
    required: [true, 'WhatsApp number is required'],
    match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit WhatsApp number']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true
  },
  subcategory: {
    type: String,
    required: [true, 'Sub-category is required'],
    trim: true
  },
  profilePic: {
    type: String,
    default: ''
  },
  footerImage: {
    type: String,
    default: ''
  },
  socialLinks: {
    facebook: { type: String, default: '' },
    twitter: { type: String, default: '' },
    instagram: { type: String, default: '' }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
PoliticianSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Politician', PoliticianSchema);
const Template = require('../models/Template');
const Event = require('../models/Event');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;
const { logActivity } = require('../utils/logger');

// Get all templates
exports.getAllTemplates = async (req, res) => {
  try {
    const { eventId, search, page = 1, limit = 20 } = req.query;
    
    let filter = { isActive: true };
    if (eventId) filter.eventId = eventId;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    const skip = (page - 1) * limit;
    
    const [templates, total] = await Promise.all([
      Template.find(filter)
        .populate('eventId')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Template.countDocuments(filter)
    ]);
    
    res.json({
      success: true,
      data: templates,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get single template
exports.getTemplate = async (req, res) => {
  try {
    const template = await Template.findById(req.params.id).populate('eventId');
    
    if (!template) {
      return res.status(404).json({ 
        success: false, 
        message: 'Template not found' 
      });
    }
    
    res.json({ success: true, data: template });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Upload template
exports.createTemplate = async (req, res) => {
  try {
    const { name, eventId, tags, language } = req.body;
    
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No images uploaded' 
      });
    }
    
    // Check if event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ 
        success: false, 
        message: 'Event not found' 
      });
    }
    
    // Process uploaded images
    const images = [];
    for (const file of req.files) {
      const imagePath = `/uploads/templates/${file.filename}`;
      const fullPath = path.join(__dirname, '..', imagePath);
      
      // Create thumbnail
      const thumbnailPath = imagePath.replace('.jpg', '_thumb.jpg').replace('.png', '_thumb.jpg');
      const thumbnailFullPath = path.join(__dirname, '..', thumbnailPath);
      
      // Resize for thumbnail (300x300)
      await sharp(file.path)
        .resize(300, 300, { fit: 'inside' })
        .jpeg({ quality: 80 })
        .toFile(thumbnailFullPath);
      
      // Get image dimensions
      const metadata = await sharp(file.path).metadata();
      
      images.push({
        path: imagePath,
        thumbnail: thumbnailPath,
        filename: file.originalname,
        size: file.size,
        mimeType: file.mimetype,
        dimensions: {
          width: metadata.width,
          height: metadata.height
        }
      });
    }
    
    const template = new Template({
      name,
      eventId,
      images,
      tags: tags ? tags.split(',').map(tag => tag.trim().toLowerCase()) : [],
      language: language || 'Hindi'
    });
    
    await template.save();
    
    // Add template to event
    await Event.findByIdAndUpdate(eventId, {
      $push: { templates: template._id }
    });
    
    await logActivity('template_uploaded', 'template', {
      id: template._id,
      name: template.name,
      event: event.name
    });
    
    res.status(201).json({ success: true, data: template });
  } catch (error) {
    console.error('Template upload error:', error);
    res.status(400).json({ success: false, error: error.message });
  }
};

// Update template
exports.updateTemplate = async (req, res) => {
  try {
    const updates = req.body;
    
    if (req.files && req.files.length > 0) {
      // Process new images
      const images = [];
      for (const file of req.files) {
        const imagePath = `/uploads/templates/${file.filename}`;
        const fullPath = path.join(__dirname, '..', imagePath);
        
        // Create thumbnail
        const thumbnailPath = imagePath.replace('.jpg', '_thumb.jpg').replace('.png', '_thumb.jpg');
        const thumbnailFullPath = path.join(__dirname, '..', thumbnailPath);
        
        await sharp(file.path)
          .resize(300, 300, { fit: 'inside' })
          .jpeg({ quality: 80 })
          .toFile(thumbnailFullPath);
        
        const metadata = await sharp(file.path).metadata();
        
        images.push({
          path: imagePath,
          thumbnail: thumbnailPath,
          filename: file.originalname,
          size: file.size,
          mimeType: file.mimetype,
          dimensions: {
            width: metadata.width,
            height: metadata.height
          }
        });
      }
      updates.images = images;
    }
    
    if (updates.tags) {
      updates.tags = updates.tags.split(',').map(tag => tag.trim().toLowerCase());
    }
    
    const template = await Template.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate('eventId');
    
    if (!template) {
      return res.status(404).json({ 
        success: false, 
        message: 'Template not found' 
      });
    }
    
    await logActivity('template_updated', 'template', {
      id: template._id,
      name: template.name
    });
    
    res.json({ success: true, data: template });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Delete template
exports.deleteTemplate = async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    
    if (!template) {
      return res.status(404).json({ 
        success: false, 
        message: 'Template not found' 
      });
    }
    
    template.isActive = false;
    await template.save();
    
    await logActivity('template_deleted', 'template', {
      id: template._id,
      name: template.name
    });
    
    res.json({ 
      success: true, 
      message: 'Template deactivated successfully' 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Increment template usage
exports.incrementUsage = async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    
    if (!template) {
      return res.status(404).json({ 
        success: false, 
        message: 'Template not found' 
      });
    }
    
    template.usageCount += 1;
    template.lastUsed = new Date();
    await template.save();
    
    res.json({ success: true, data: template });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
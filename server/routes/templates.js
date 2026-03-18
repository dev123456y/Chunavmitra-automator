const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/upload');
const Template = require('../models/Template');
const Event = require('../models/Event');

router.use(authMiddleware);

// Get all templates
router.get('/', async (req, res) => {
  try {
    const { eventId, search } = req.query;
    
    let filter = { isActive: true };
    if (eventId) filter.eventId = eventId;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    const templates = await Template.find(filter)
      .populate('eventId')
      .sort({ createdAt: -1 });
    
    res.json({ success: true, data: templates });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single template
router.get('/:id', async (req, res) => {
  try {
    const template = await Template.findById(req.params.id).populate('eventId');
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }
    res.json({ success: true, data: template });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Upload template
router.post('/', upload.array('templateImages', 10), async (req, res) => {
  try {
    const { name, eventId, tags, language } = req.body;
    
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No images uploaded' 
      });
    }
    
    // Process uploaded images
    const images = req.files.map(file => ({
      path: `/uploads/templates/${file.filename}`,
      filename: file.originalname,
      size: file.size,
      mimeType: file.mimetype
    }));
    
    const template = new Template({
      name,
      eventId,
      images,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      language
    });
    
    await template.save();
    
    // Add template to event
    await Event.findByIdAndUpdate(eventId, {
      $push: { templates: template._id }
    });
    
    res.status(201).json({ success: true, data: template });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Delete template
router.delete('/:id', async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }
    
    template.isActive = false;
    await template.save();
    
    res.json({ success: true, message: 'Template deactivated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const Event = require('../models/Event');

router.use(authMiddleware);

// Get all events
router.get('/', async (req, res) => {
  try {
    const { month, party, category } = req.query;
    
    let filter = { isActive: true };
    if (month) filter.month = parseInt(month);
    if (party && party !== 'All') filter.party = party;
    if (category) filter.category = category;
    
    const events = await Event.find(filter).sort({ month: 1, day: 1 });
    
    // Group by month
    const eventsByMonth = {};
    events.forEach(event => {
      if (!eventsByMonth[event.month]) {
        eventsByMonth[event.month] = [];
      }
      eventsByMonth[event.month].push(event);
    });
    
    res.json({ success: true, data: events, grouped: eventsByMonth });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single event
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('templates');
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    res.json({ success: true, data: event });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create event
router.post('/', async (req, res) => {
  try {
    const event = new Event(req.body);
    await event.save();
    res.status(201).json({ success: true, data: event });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Update event
router.put('/:id', async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    
    res.json({ success: true, data: event });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Delete event
router.delete('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    
    event.isActive = false;
    await event.save();
    
    res.json({ success: true, message: 'Event deactivated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
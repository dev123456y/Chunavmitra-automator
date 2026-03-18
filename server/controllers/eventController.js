const Event = require('../models/Event');
const Template = require('../models/Template');
const { logActivity } = require('../utils/logger');

// Get all events
exports.getAllEvents = async (req, res) => {
  try {
    const { month, party, category } = req.query;
    
    let filter = { isActive: true };
    if (month) filter.month = parseInt(month);
    if (party && party !== 'All') filter.party = party;
    if (category) filter.category = category;
    
    const events = await Event.find(filter).sort({ month: 1, day: 1 });
    
    // Group events by month
    const eventsByMonth = {};
    events.forEach(event => {
      if (!eventsByMonth[event.month]) {
        eventsByMonth[event.month] = [];
      }
      eventsByMonth[event.month].push(event);
    });
    
    res.json({ 
      success: true, 
      data: events, 
      grouped: eventsByMonth 
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get single event with templates
exports.getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('templates');
    
    if (!event) {
      return res.status(404).json({ 
        success: false, 
        message: 'Event not found' 
      });
    }
    
    res.json({ success: true, data: event });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Create event
exports.createEvent = async (req, res) => {
  try {
    const eventData = req.body;
    
    // Validate date
    const day = parseInt(eventData.day);
    const month = parseInt(eventData.month);
    
    if (day < 1 || day > 31) {
      return res.status(400).json({ 
        success: false, 
        message: 'Day must be between 1-31' 
      });
    }
    
    if (month < 1 || month > 12) {
      return res.status(400).json({ 
        success: false, 
        message: 'Month must be between 1-12' 
      });
    }
    
    const event = new Event(eventData);
    await event.save();
    
    await logActivity('event_added', 'event', {
      id: event._id,
      name: event.name
    });
    
    res.status(201).json({ success: true, data: event });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Update event
exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!event) {
      return res.status(404).json({ 
        success: false, 
        message: 'Event not found' 
      });
    }
    
    await logActivity('event_updated', 'event', {
      id: event._id,
      name: event.name
    });
    
    res.json({ success: true, data: event });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Delete event (soft delete)
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({ 
        success: false, 
        message: 'Event not found' 
      });
    }
    
    // Check if event has templates
    const templateCount = await Template.countDocuments({ 
      eventId: event._id, 
      isActive: true 
    });
    
    if (templateCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete. Event has ${templateCount} templates.`
      });
    }
    
    event.isActive = false;
    await event.save();
    
    await logActivity('event_deleted', 'event', {
      id: event._id,
      name: event.name
    });
    
    res.json({ 
      success: true, 
      message: 'Event deactivated successfully' 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get upcoming events
exports.getUpcomingEvents = async (req, res) => {
  try {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentDay = currentDate.getDate();
    
    // Get events from current month onwards
    const events = await Event.find({
      isActive: true,
      $or: [
        { month: { $gt: currentMonth } },
        { 
          month: currentMonth,
          day: { $gte: currentDay }
        }
      ]
    }).sort({ month: 1, day: 1 }).limit(10);
    
    res.json({ success: true, data: events });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
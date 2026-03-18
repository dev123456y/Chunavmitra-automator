const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const Campaign = require('../models/Campaign');
const Politician = require('../models/Politician');

router.use(authMiddleware);

// Get campaign reports
router.get('/campaigns', async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;
    
    let filter = {};
    if (status) filter.status = status;
    
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    
    const campaigns = await Campaign.find(filter)
      .populate('eventId')
      .sort({ createdAt: -1 });
    
    // Calculate statistics
    const stats = {
      total: campaigns.length,
      completed: campaigns.filter(c => c.status === 'completed').length,
      failed: campaigns.filter(c => c.status === 'failed').length,
      draft: campaigns.filter(c => c.status === 'draft').length,
      totalMessages: campaigns.reduce((sum, camp) => 
        sum + (camp.whatsappMessages?.length || 0), 0
      ),
      successfulMessages: campaigns.reduce((sum, camp) => 
        sum + (camp.whatsappMessages?.filter(m => m.status === 'sent').length || 0), 0
      )
    };
    
    res.json({ success: true, data: campaigns, stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get politician reports
router.get('/politicians', async (req, res) => {
  try {
    const politicians = await Politician.find({ isActive: true })
      .sort({ 'metadata.campaignsCount': -1 });
    
    res.json({ success: true, data: politicians });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Export campaign report as CSV
router.get('/export/campaigns', async (req, res) => {
  try {
    const campaigns = await Campaign.find({ status: 'completed' })
      .populate('eventId')
      .populate('politicians');
    
    // Create CSV data
    const csvData = campaigns.map(campaign => ({
      'Campaign ID': campaign._id,
      'Campaign Name': campaign.name,
      'Event': campaign.eventId?.name || 'N/A',
      'Politicians Count': campaign.politicians.length,
      'Messages Sent': campaign.whatsappMessages?.filter(m => m.status === 'sent').length || 0,
      'Status': campaign.status,
      'Created Date': campaign.createdAt.toISOString().split('T')[0],
      'Completed Date': campaign.completedAt?.toISOString().split('T')[0] || 'N/A'
    }));
    
    res.json({ success: true, data: csvData });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
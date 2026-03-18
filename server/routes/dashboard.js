const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const Politician = require('../models/Politician');
const Campaign = require('../models/Campaign');
const Event = require('../models/Event');
const Template = require('../models/Template');

router.use(authMiddleware);

// Get dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const [politicians, campaigns, events, templates] = await Promise.all([
      Politician.countDocuments({ isActive: true }),
      Campaign.countDocuments(),
      Event.countDocuments({ isActive: true }),
      Template.countDocuments({ isActive: true })
    ]);
    
    // Recent campaigns
    const recentCampaigns = await Campaign.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('eventId');
    
    // Campaign status counts
    const campaignStats = await Campaign.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    res.json({
      success: true,
      data: {
        counts: {
          politicians,
          campaigns,
          events,
          templates
        },
        recentCampaigns,
        campaignStats: campaignStats.reduce((acc, curr) => {
          acc[curr._id] = curr.count;
          return acc;
        }, {}),
        uptime: process.uptime()
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get recent activity
router.get('/activity', async (req, res) => {
  try {
    // For now, return mock activity
    // In production, query ActivityLog model
    const activities = [
      {
        action: 'login',
        user: 'Admin',
        timestamp: new Date(),
        details: 'User logged in successfully'
      },
      {
        action: 'politician_added',
        user: 'Admin',
        timestamp: new Date(Date.now() - 3600000),
        details: 'Added Rahul Sharma'
      },
      {
        action: 'campaign_created',
        user: 'Admin',
        timestamp: new Date(Date.now() - 7200000),
        details: 'Created Republic Day campaign'
      }
    ];
    
    res.json({ success: true, data: activities });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
const Campaign = require('../models/Campaign');
const Politician = require('../models/Politician');
const Event = require('../models/Event');
const Template = require('../models/Template');
const imageProcessor = require('../services/imageProcessor');
const whatsappService = require('../services/whatsappService');
const path = require('path');
const fs = require('fs').promises;
const { logActivity } = require('../utils/logger');

// Step 1: Create Campaign (Select Event)
exports.createCampaign = async (req, res) => {
  try {
    const { name, eventId, templateId } = req.body;
    
    const campaign = new Campaign({
      name,
      eventId,
      templateId,
      status: 'draft'
    });
    
    await campaign.save();
    
    await logActivity('campaign_created', 'campaign', {
      id: campaign._id,
      name: campaign.name
    });
    
    res.status(201).json({ success: true, data: campaign });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Step 2: Add Politicians to Campaign
exports.addPoliticiansToCampaign = async (req, res) => {
  try {
    const { politicianIds } = req.body;
    
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }
    
    // Validate politicians exist
    const politicians = await Politician.find({
      _id: { $in: politicianIds },
      isActive: true
    });
    
    if (politicians.length !== politicianIds.length) {
      return res.status(400).json({ 
        success: false, 
        message: 'Some politicians not found or inactive' 
      });
    }
    
    campaign.politicians = politicianIds;
    await campaign.save();
    
    res.json({ 
      success: true, 
      message: `Added ${politicianIds.length} politicians to campaign`,
      data: campaign 
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Step 3: Generate Images
exports.generateImages = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id)
      .populate('politicians')
      .populate('templateId')
      .populate('eventId');
    
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }
    
    if (campaign.politicians.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No politicians in campaign' 
      });
    }
    
    // Get template image
    const template = campaign.templateId;
    if (!template || template.images.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Template has no images' 
      });
    }
    
    const templatePath = path.join(__dirname, '..', template.images[0].path);
    
    // Prepare footer paths
    const footerPaths = campaign.politicians.map(p => {
      if (!p.footerImage || !fs.existsSync(path.join(__dirname, '..', p.footerImage))) {
        throw new Error(`Footer missing for ${p.name}`);
      }
      return path.join(__dirname, '..', p.footerImage);
    });
    
    // Generate output directory
    const outputDir = path.join(__dirname, '../uploads/generated', campaign._id.toString());
    await fs.mkdir(outputDir, { recursive: true });
    
    // Generate images
    const results = await imageProcessor.generateBatchPosters(
      Array(campaign.politicians.length).fill(templatePath),
      footerPaths,
      outputDir
    );
    
    // Update campaign
    campaign.generatedImages = results.map((result, index) => ({
      politicianId: campaign.politicians[index]._id,
      imagePath: result.path,
      imageUrl: `/uploads/generated/${campaign._id}/${path.basename(result.path)}`,
      status: result.success ? 'generated' : 'failed',
      error: result.error
    }));
    
    campaign.status = 'ready';
    await campaign.save();
    
    const successCount = results.filter(r => r.success).length;
    
    await logActivity('images_generated', 'campaign', {
      campaignId: campaign._id,
      generated: successCount,
      total: results.length
    });
    
    res.json({
      success: true,
      message: `Generated ${successCount} out of ${results.length} images`,
      data: {
        campaign,
        results: results.filter(r => r.success)
      }
    });
  } catch (error) {
    console.error('Image generation error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Step 4: Send WhatsApp
exports.sendWhatsAppMessages = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id)
      .populate('politicians')
      .populate('eventId');
    
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }
    
    if (campaign.status !== 'ready') {
      return res.status(400).json({ 
        success: false, 
        message: 'Campaign not ready for sending' 
      });
    }
    
    // Prepare messages
    const messages = campaign.generatedImages
      .filter(img => img.status === 'generated')
      .map(img => {
        const politician = campaign.politicians.find(
          p => p._id.toString() === img.politicianId.toString()
        );
        
        if (!politician) return null;
        
        const message = `Hello ${politician.name} Ji,\nYour ${campaign.eventId.name} creative is attached here.\nThanks`;
        
        return {
          to: politician.whatsapp,
          message: message,
          mediaUrl: `http://localhost:5000${img.imageUrl}`
        };
      })
      .filter(msg => msg !== null);
    
    if (messages.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No valid messages to send' 
      });
    }
    
    // Send messages
    campaign.status = 'sending';
    await campaign.save();
    
    const results = await whatsappService.sendBulkMessages(messages);
    
    // Update campaign with results
    campaign.whatsappMessages = results.map((result, index) => ({
      politicianId: campaign.politicians[index]._id,
      message: messages[index].message,
      mediaUrl: messages[index].mediaUrl,
      status: result.success ? 'sent' : 'failed',
      messageId: result.messageId,
      sentAt: new Date(),
      error: result.error
    }));
    
    campaign.status = 'completed';
    campaign.completedAt = new Date();
    await campaign.save();
    
    const successCount = results.filter(r => r.success).length;
    
    await logActivity('whatsapp_sent', 'campaign', {
      campaignId: campaign._id,
      sent: successCount,
      total: results.length
    });
    
    res.json({
      success: true,
      message: `Sent ${successCount} out of ${results.length} messages`,
      data: results
    });
  } catch (error) {
    console.error('WhatsApp sending error:', error);
    
    // Update campaign status to failed
    await Campaign.findByIdAndUpdate(req.params.id, {
      status: 'failed',
      error: error.message
    });
    
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get campaign by ID
exports.getCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id)
      .populate('politicians')
      .populate('templateId')
      .populate('eventId');
    
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }
    
    res.json({ success: true, data: campaign });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get all campaigns
exports.getAllCampaigns = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const skip = (page - 1) * limit;
    
    let filter = {};
    if (status) filter.status = status;
    
    const [campaigns, total] = await Promise.all([
      Campaign.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('eventId'),
      Campaign.countDocuments(filter)
    ]);
    
    res.json({
      success: true,
      data: campaigns,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Download campaign images as ZIP
exports.downloadCampaignImages = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id)
      .populate('politicians');
    
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }
    
    const generatedImages = campaign.generatedImages.filter(img => img.status === 'generated');
    
    if (generatedImages.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No generated images found' 
      });
    }
    
    // For now, return the first image as example
    // In production, you would create a ZIP file
    const firstImage = generatedImages[0];
    const imagePath = path.join(__dirname, '..', firstImage.imagePath);
    
    if (fs.existsSync(imagePath)) {
      res.download(imagePath);
    } else {
      res.status(404).json({ success: false, message: 'Image not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Cancel campaign
exports.cancelCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }
    
    if (campaign.status === 'completed' || campaign.status === 'sending') {
      return res.status(400).json({ 
        success: false, 
        message: 'Cannot cancel completed or sending campaign' 
      });
    }
    
    campaign.status = 'cancelled';
    await campaign.save();
    
    await logActivity('campaign_cancelled', 'campaign', {
      id: campaign._id,
      name: campaign.name
    });
    
    res.json({ 
      success: true, 
      message: 'Campaign cancelled successfully' 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
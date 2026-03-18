const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const campaignController = require('../controllers/campaignController');

router.use(authMiddleware);

// Step 1: Create campaign (select event)
router.post('/', campaignController.createCampaign);

// Step 2: Add politicians to campaign
router.post('/:id/politicians', campaignController.addPoliticiansToCampaign);

// Step 3: Generate images
router.post('/:id/generate-images', campaignController.generateImages);

// Step 4: Send WhatsApp messages
router.post('/:id/send-whatsapp', campaignController.sendWhatsAppMessages);

// Get campaign status
router.get('/:id', campaignController.getCampaign);

// List all campaigns
router.get('/', campaignController.getAllCampaigns);

// Download generated images as ZIP
router.get('/:id/download', campaignController.downloadCampaignImages);

// Cancel campaign
router.delete('/:id', campaignController.cancelCampaign);

module.exports = router;
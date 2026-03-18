const Politician = require('../models/Politician');
const Campaign = require('../models/Campaign');
const { logActivity } = require('../utils/logger');

// Get all politicians with filters
exports.getAllPoliticians = async (req, res) => {
  try {
    const { search, party, category, page = 1, limit = 50 } = req.query;
    
    let filter = { isActive: true };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { designation: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }
    if (party && party !== 'All') filter.party = party;
    if (category) filter.category = category;
    
    const skip = (page - 1) * limit;
    
    const [politicians, total] = await Promise.all([
      Politician.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Politician.countDocuments(filter)
    ]);
    
    res.json({
      success: true,
      data: politicians,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get politicians error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get single politician
exports.getPolitician = async (req, res) => {
  try {
    const politician = await Politician.findById(req.params.id);
    if (!politician) {
      return res.status(404).json({ success: false, message: 'Politician not found' });
    }
    res.json({ success: true, data: politician });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Create politician
exports.createPolitician = async (req, res) => {
  try {
    const data = req.body;
    
    // Handle file uploads
    if (req.files) {
      if (req.files.profilePic) {
        data.profilePic = `/uploads/politicians/${req.files.profilePic[0].filename}`;
      }
      if (req.files.footerImage) {
        data.footerImage = `/uploads/politicians/${req.files.footerImage[0].filename}`;
      }
    }
    
    // Check if WhatsApp already exists
    const existing = await Politician.findOne({ whatsapp: data.whatsapp });
    if (existing) {
      return res.status(400).json({ 
        success: false, 
        message: 'WhatsApp number already exists' 
      });
    }
    
    const politician = new Politician(data);
    await politician.save();
    
    await logActivity('politician_added', 'politician', {
      id: politician._id,
      name: politician.name
    });
    
    res.status(201).json({ success: true, data: politician });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Update politician
exports.updatePolitician = async (req, res) => {
  try {
    const updates = req.body;
    
    if (req.files) {
      if (req.files.profilePic) {
        updates.profilePic = `/uploads/politicians/${req.files.profilePic[0].filename}`;
      }
      if (req.files.footerImage) {
        updates.footerImage = `/uploads/politicians/${req.files.footerImage[0].filename}`;
      }
    }
    
    const politician = await Politician.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );
    
    if (!politician) {
      return res.status(404).json({ success: false, message: 'Politician not found' });
    }
    
    await logActivity('politician_updated', 'politician', {
      id: politician._id,
      name: politician.name
    });
    
    res.json({ success: true, data: politician });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Delete politician
exports.deletePolitician = async (req, res) => {
  try {
    const politician = await Politician.findById(req.params.id);
    if (!politician) {
      return res.status(404).json({ success: false, message: 'Politician not found' });
    }
    
    // Check if politician is used in any campaign
    const campaignCount = await Campaign.countDocuments({
      politicians: politician._id,
      status: { $in: ['ready', 'sending', 'completed'] }
    });
    
    if (campaignCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete. Politician is used in ${campaignCount} campaigns.`
      });
    }
    
    // Soft delete
    politician.isActive = false;
    await politician.save();
    
    await logActivity('politician_deleted', 'politician', {
      id: politician._id,
      name: politician.name
    });
    
    res.json({ 
      success: true, 
      message: 'Politician deactivated successfully' 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Bulk select for campaigns
exports.bulkSelectPoliticians = async (req, res) => {
  try {
    const { ids, filters } = req.body;
    
    let query = { isActive: true };
    
    if (ids && ids.length > 0) {
      query._id = { $in: ids };
    } else if (filters) {
      if (filters.party) query.party = filters.party;
      if (filters.category) query.category = filters.category;
      if (filters.designation) query.designation = filters.designation;
    }
    
    const politicians = await Politician.find(query)
      .select('name designation party whatsapp footerImage')
      .limit(500);
    
    res.json({ success: true, data: politicians });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
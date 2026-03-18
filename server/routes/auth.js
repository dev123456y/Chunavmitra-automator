const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { logActivity } = require('../utils/logger');

// Login
router.post('/login', async (req, res) => {
  try {
    const { password } = req.body;
    
    if (!password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Password is required' 
      });
    }
    
    // Simple password check
    if (password !== process.env.ADMIN_PASSWORD) {
      await logActivity('login_failed', 'auth', { reason: 'wrong_password' });
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid password' 
      });
    }
    
    // Create token
    const token = jwt.sign(
      { role: 'admin', timestamp: Date.now() },
      process.env.JWT_SECRET,
      { expiresIn: process.env.TOKEN_EXPIRY || '24h' }
    );
    
    await logActivity('login', 'auth', { success: true });
    
    res.json({
      success: true,
      token,
      user: {
        role: 'admin',
        name: 'Administrator'
      }
    });
  } catch (error) {
    await logActivity('error_occurred', 'auth', { error: error.message });
    res.status(500).json({ success: false, error: error.message });
  }
});

// Logout
router.post('/logout', async (req, res) => {
  try {
    await logActivity('logout', 'auth', { success: true });
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Verify token
router.get('/verify', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.json({ success: false, valid: false });
    }
    
    jwt.verify(token, process.env.JWT_SECRET);
    res.json({ success: true, valid: true });
  } catch (error) {
    res.json({ success: false, valid: false });
  }
});

module.exports = router;
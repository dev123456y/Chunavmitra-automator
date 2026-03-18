const jwt = require('jsonwebtoken');
const { logActivity } = require('../utils/logger');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      await logActivity('logout', 'auth', { reason: 'No token provided' });
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Simple admin check - in Phase 1, all users are admin
    if (decoded.role !== 'admin') {
      await logActivity('unauthorized_access', 'auth', { token });
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      });
    }

    req.user = decoded;
    next();
  } catch (error) {
    await logActivity('error_occurred', 'auth', { error: error.message });
    res.status(401).json({
      success: false,
      message: 'Invalid or expired token.'
    });
  }
};

module.exports = authMiddleware;
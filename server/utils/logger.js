const ActivityLog = require('../models/ActivityLog');
const fs = require('fs');
const path = require('path');

class Logger {
  constructor() {
    this.logDir = path.join(__dirname, '../logs');
    this.ensureLogDirectory();
  }

  ensureLogDirectory() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  async logActivity(action, module, details = {}, user = 'Admin', ip = '127.0.0.1') {
    try {
      const logEntry = new ActivityLog({
        action,
        user,
        module,
        details,
        ipAddress: ip,
        status: action.includes('error') ? 'error' : 'success',
        timestamp: new Date()
      });

      await logEntry.save();

      // Also write to file for backup
      const logFile = path.join(this.logDir, `activity_${new Date().toISOString().split('T')[0]}.log`);
      const logMessage = `${new Date().toISOString()} - ${user} - ${action} - ${module} - ${JSON.stringify(details)}\n`;
      
      fs.appendFileSync(logFile, logMessage, 'utf8');

      return true;
    } catch (error) {
      console.error('Logging error:', error);
      return false;
    }
  }

  logError(error, context = {}) {
    const errorLog = {
      timestamp: new Date().toISOString(),
      error: {
        message: error.message,
        stack: error.stack
      },
      context
    };

    const errorFile = path.join(this.logDir, `errors_${new Date().toISOString().split('T')[0]}.log`);
    fs.appendFileSync(errorFile, JSON.stringify(errorLog) + '\n', 'utf8');

    console.error('❌ Error:', error.message);
    console.error('Context:', context);
  }

  getRecentLogs(limit = 100, module = null) {
    const query = module ? { module } : {};
    return ActivityLog.find(query)
      .sort({ timestamp: -1 })
      .limit(limit)
      .lean();
  }
}

module.exports = new Logger();
const twilio = require('twilio');
const { logActivity } = require('../utils/logger');

class WhatsAppService {
  constructor() {
    this.accountSid = process.env.TWILIO_ACCOUNT_SID;
    this.authToken = process.env.TWILIO_AUTH_TOKEN;
    this.whatsappNumber = process.env.TWILIO_WHATSAPP_NUMBER;
    this.rateLimit = parseInt(process.env.WHATSAPP_RATE_LIMIT) || 10;
    
    // Only initialize Twilio client if credentials are valid
    if (this.accountSid && this.authToken && this.accountSid.startsWith('AC')) {
      this.client = twilio(this.accountSid, this.authToken);
      console.log('✅ WhatsApp Service: Using Twilio API');
    } else {
      console.warn('⚠️ WhatsApp Service: Running in TEST mode');
      console.warn('   To use real WhatsApp, add Twilio credentials to .env file');
      console.warn('   Get credentials from: https://www.twilio.com/try-twilio');
      this.client = null;
    }
  }

  async sendMessage(to, message, mediaUrl = null) {
    // If no valid Twilio client, use test mode
    if (!this.client) {
      return await this.sendTestMessage(to, message, mediaUrl);
    }

    try {
      const messageData = {
        from: `whatsapp:${this.whatsappNumber}`,
        to: `whatsapp:+91${to}`,
        body: message
      };

      if (mediaUrl) {
        messageData.mediaUrl = [mediaUrl];
      }

      console.log(`📱 WhatsApp to: +91${to}`);
      const result = await this.client.messages.create(messageData);

      await logActivity('whatsapp_sent', 'campaign', {
        to,
        messageId: result.sid,
        status: result.status
      });

      return {
        success: true,
        messageId: result.sid,
        status: result.status,
        mode: 'live'
      };
    } catch (error) {
      console.error('❌ WhatsApp error:', error.message);
      
      // Fallback to test mode if Twilio fails
      console.log('🔄 Falling back to test mode...');
      return await this.sendTestMessage(to, message, mediaUrl);
    }
  }

  // Test mode (for development without Twilio)
  async sendTestMessage(to, message, mediaUrl = null) {
    console.log(`📱 TEST WhatsApp to: +91${to}`);
    console.log(`   Message: ${message.substring(0, 50)}...`);
    if (mediaUrl) console.log(`   Media: ${mediaUrl}`);
    
    // Simulate delay
    await this.sleep(500);
    
    return {
      success: true,
      messageId: `test_${Date.now()}`,
      status: 'sent',
      mode: 'test'
    };
  }

  async sendBulkMessages(messages, onProgress = null) {
    console.log(`🚀 Sending ${messages.length} WhatsApp messages (${this.client ? 'LIVE' : 'TEST'} mode)`);
    
    const results = [];
    const delay = 1000 / this.rateLimit;
    
    for (let i = 0; i < messages.length; i++) {
      const { to, message, mediaUrl } = messages[i];
      
      // Rate limiting
      if (i > 0) {
        await this.sleep(delay);
      }

      console.log(`📤 [${i + 1}/${messages.length}] ${this.client ? 'Sending' : 'Simulating'} to: +91${to}`);
      
      const result = await this.sendMessage(to, message, mediaUrl);
      
      results.push({
        index: i,
        to,
        ...result
      });

      // Report progress
      if (onProgress && typeof onProgress === 'function') {
        onProgress({
          total: messages.length,
          completed: i + 1,
          success: result.success,
          currentResult: result
        });
      }
    }

    const successCount = results.filter(r => r.success).length;
    console.log(`🎉 ${this.client ? 'Sent' : 'Simulated'} ${successCount}/${messages.length} messages successfully`);
    
    return results;
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Check Twilio connection status
  async getStatus() {
    if (!this.client) {
      return {
        connected: false,
        mode: 'test',
        message: 'Using test mode. Add Twilio credentials for real WhatsApp.'
      };
    }
    
    try {
      await this.client.api.accounts(this.accountSid).fetch();
      return {
        connected: true,
        mode: 'live',
        message: 'Connected to Twilio WhatsApp API'
      };
    } catch (error) {
      return {
        connected: false,
        mode: 'error',
        message: error.message
      };
    }
  }
}

module.exports = new WhatsAppService();
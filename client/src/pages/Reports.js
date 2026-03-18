import React, { useState, useEffect } from 'react';
import { reportAPI, campaignAPI } from '../services/api';
import toast from 'react-hot-toast';
import { 
  FaChartBar, 
  FaDownload, 
  FaFilter, 
  FaCalendarAlt,
  FaWhatsapp,
  FaUsers,
  FaRupeeSign
} from 'react-icons/fa';
import './Reports.css';

const Reports = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await reportAPI.getCampaigns(dateRange);
      setCampaigns(response.data || []);
      setStats(response.stats || {});
    } catch (error) {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await reportAPI.exportCampaigns();
      
      // Convert to CSV
      const headers = ['Campaign ID', 'Campaign Name', 'Event', 'Politicians', 'Messages Sent', 'Status', 'Date'];
      const csvData = [
        headers.join(','),
        ...campaigns.map(c => [
          c._id,
          `"${c.name}"`,
          `"${c.eventId?.name || 'N/A'}"`,
          c.politicians?.length || 0,
          c.whatsappMessages?.filter(m => m.status === 'sent').length || 0,
          c.status,
          new Date(c.createdAt).toISOString().split('T')[0]
        ].join(','))
      ].join('\n');
      
      // Download CSV
      const blob = new Blob([csvData], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `campaigns-report-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Report exported successfully');
    } catch (error) {
      toast.error('Failed to export report');
    }
  };

  const calculateCost = () => {
    if (!stats) return 0;
    
    // Estimate cost: ₹0.50 per WhatsApp message
    const totalMessages = stats.successfulMessages || 0;
    return (totalMessages * 0.50).toFixed(2);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'completed': return '#10B981';
      case 'sending': return '#3B82F6';
      case 'ready': return '#F59E0B';
      case 'draft': return '#6B7280';
      case 'failed': return '#EF4444';
      default: return '#9CA3AF';
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading reports...</p>
      </div>
    );
  }

  return (
    <div className="reports-page">
      <div className="page-header">
        <div className="header-title">
          <FaChartBar className="header-icon" />
          <h1>Reports & Analytics</h1>
        </div>
        <button className="btn btn-primary" onClick={handleExport}>
          <FaDownload /> Export CSV
        </button>
      </div>

      {/* Date Range Filter */}
      <div className="date-filter">
        <div className="filter-group">
          <FaCalendarAlt />
          <input
            type="date"
            value={dateRange.startDate}
            onChange={(e) => setDateRange({...dateRange, startDate: e.target.value})}
            placeholder="Start Date"
          />
        </div>
        <span className="date-separator">to</span>
        <div className="filter-group">
          <input
            type="date"
            value={dateRange.endDate}
            onChange={(e) => setDateRange({...dateRange, endDate: e.target.value})}
            placeholder="End Date"
          />
        </div>
        <button className="btn btn-secondary" onClick={fetchReports}>
          <FaFilter /> Apply
        </button>
        <button 
          className="btn btn-outline" 
          onClick={() => setDateRange({ startDate: '', endDate: '' })}
        >
          Clear
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="reports-stats">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#3B82F6' }}>
              <FaChartBar />
            </div>
            <div className="stat-content">
              <h3>Total Campaigns</h3>
              <p className="stat-value">{stats.total || 0}</p>
              <p className="stat-detail">
                {stats.completed || 0} completed • {stats.failed || 0} failed
              </p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#10B981' }}>
              <FaWhatsapp />
            </div>
            <div className="stat-content">
              <h3>Messages Sent</h3>
              <p className="stat-value">{stats.successfulMessages || 0}</p>
              <p className="stat-detail">
                Success rate: {stats.totalMessages ? 
                  `${Math.round((stats.successfulMessages / stats.totalMessages) * 100)}%` : '0%'}
              </p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#8B5CF6' }}>
              <FaUsers />
            </div>
            <div className="stat-content">
              <h3>Politicians Reached</h3>
              <p className="stat-value">
                {campaigns.reduce((sum, c) => sum + (c.politicians?.length || 0), 0)}
              </p>
              <p className="stat-detail">Unique recipients</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#F59E0B' }}>
              <FaRupeeSign />
            </div>
            <div className="stat-content">
              <h3>Estimated Cost</h3>
              <p className="stat-value">₹{calculateCost()}</p>
              <p className="stat-detail">@ ₹0.50 per message</p>
            </div>
          </div>
        </div>
      )}

      {/* Campaigns Table */}
      <div className="reports-table">
        <h3>Campaign History</h3>
        
        {campaigns.length === 0 ? (
          <div className="empty-state">
            <p>No campaigns found for the selected period.</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Campaign</th>
                  <th>Event</th>
                  <th>Politicians</th>
                  <th>Messages</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map(campaign => (
                  <tr key={campaign._id}>
                    <td>
                      <strong>{campaign.name}</strong>
                    </td>
                    <td>{campaign.eventId?.name || 'N/A'}</td>
                    <td>{campaign.politicians?.length || 0}</td>
                    <td>
                      {campaign.whatsappMessages?.filter(m => m.status === 'sent').length || 0} / 
                      {campaign.whatsappMessages?.length || 0}
                    </td>
                    <td>
                      <span 
                        className="status-badge"
                        style={{ backgroundColor: getStatusColor(campaign.status) }}
                      >
                        {campaign.status}
                      </span>
                    </td>
                    <td>{formatDate(campaign.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary */}
      {campaigns.length > 0 && (
        <div className="reports-summary">
          <h3>Performance Summary</h3>
          <div className="summary-grid">
            <div className="summary-item">
              <h4>Most Active Day</h4>
              <p className="summary-value">
                {(() => {
                  const days = {};
                  campaigns.forEach(c => {
                    const day = new Date(c.createdAt).toLocaleDateString('en-IN', { weekday: 'long' });
                    days[day] = (days[day] || 0) + 1;
                  });
                  
                  const maxDay = Object.entries(days).reduce((max, [day, count]) => 
                    count > max[1] ? [day, count] : max, ['', 0]
                  );
                  
                  return `${maxDay[0]} (${maxDay[1]} campaigns)`;
                })()}
              </p>
            </div>
            
            <div className="summary-item">
              <h4>Average Campaign Size</h4>
              <p className="summary-value">
                {Math.round(campaigns.reduce((sum, c) => sum + (c.politicians?.length || 0), 0) / campaigns.length)} politicians
              </p>
            </div>
            
            <div className="summary-item">
              <h4>Success Rate</h4>
              <p className="summary-value">
                {stats && stats.totalMessages ? 
                  `${Math.round((stats.successfulMessages / stats.totalMessages) * 100)}%` : '0%'
                }
              </p>
            </div>
            
            <div className="summary-item">
              <h4>Total Cost</h4>
              <p className="summary-value">₹{calculateCost()}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
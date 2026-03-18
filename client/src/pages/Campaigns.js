import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { campaignAPI } from '../services/api';
import toast from 'react-hot-toast';
import { 
  FaRocket, 
  FaPlus, 
  FaEye, 
  FaPlay, 
  FaDownload, 
  FaTrash,
  FaFilter,
  FaChartLine
} from 'react-icons/fa';
import './Campaigns.css';

const Campaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: ''
  });

  useEffect(() => {
    fetchCampaigns();
  }, [filters]);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const response = await campaignAPI.getAll(filters);
      setCampaigns(response.data || []);
    } catch (error) {
      toast.error('Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (id) => {
    try {
      await campaignAPI.sendWhatsApp(id);
      toast.success('Campaign sent successfully');
      fetchCampaigns();
    } catch (error) {
      toast.error(error.message || 'Failed to send campaign');
    }
  };

  const handleDownload = async (id) => {
    try {
      const response = await campaignAPI.download(id);
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `campaign-${id}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Download started');
    } catch (error) {
      toast.error(error.message || 'Failed to download');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this campaign?')) return;
    
    try {
      await campaignAPI.cancel(id);
      toast.success('Campaign deleted');
      fetchCampaigns();
    } catch (error) {
      toast.error(error.message || 'Failed to delete');
    }
  };

  const getStatusInfo = (status) => {
    switch(status) {
      case 'draft':
        return { label: 'Draft', color: '#6B7280', icon: '📝' };
      case 'ready':
        return { label: 'Ready', color: '#3B82F6', icon: '✅' };
      case 'generating':
        return { label: 'Generating', color: '#F59E0B', icon: '⚡' };
      case 'sending':
        return { label: 'Sending', color: '#8B5CF6', icon: '📤' };
      case 'completed':
        return { label: 'Completed', color: '#10B981', icon: '🎉' };
      case 'failed':
        return { label: 'Failed', color: '#EF4444', icon: '❌' };
      default:
        return { label: status, color: '#9CA3AF', icon: '❓' };
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getSuccessRate = (campaign) => {
    if (!campaign.whatsappMessages || campaign.whatsappMessages.length === 0) {
      return 'N/A';
    }
    
    const sent = campaign.whatsappMessages.filter(m => m.status === 'sent').length;
    const total = campaign.whatsappMessages.length;
    return `${Math.round((sent / total) * 100)}%`;
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading campaigns...</p>
      </div>
    );
  }

  return (
    <div className="campaigns-page">
      <div className="page-header">
        <div className="header-title">
          <FaRocket className="header-icon" />
          <h1>Campaigns</h1>
        </div>
        <Link to="/campaigns/new" className="btn btn-primary">
          <FaPlus /> Create Campaign
        </Link>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="filter-group">
          <FaFilter className="filter-icon" />
          <select 
            value={filters.status} 
            onChange={(e) => setFilters({...filters, status: e.target.value})}
          >
            <option value="">All Status</option>
            <option value="draft">Draft</option>
            <option value="ready">Ready</option>
            <option value="generating">Generating</option>
            <option value="sending">Sending</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
          </select>
        </div>
        
        <button 
          className="btn btn-secondary" 
          onClick={() => setFilters({ status: '' })}
        >
          Clear Filters
        </button>
      </div>

      {/* Campaigns Stats */}
      <div className="campaigns-stats">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#3B82F6' }}>
            <FaRocket />
          </div>
          <div className="stat-content">
            <h3>Total Campaigns</h3>
            <p className="stat-value">{campaigns.length}</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#10B981' }}>
            <FaChartLine />
          </div>
          <div className="stat-content">
            <h3>Completed</h3>
            <p className="stat-value">
              {campaigns.filter(c => c.status === 'completed').length}
            </p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#F59E0B' }}>
            📤
          </div>
          <div className="stat-content">
            <h3>Total Sent</h3>
            <p className="stat-value">
              {campaigns.reduce((sum, c) => 
                sum + (c.whatsappMessages?.filter(m => m.status === 'sent').length || 0), 0
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Campaigns List */}
      <div className="campaigns-list">
        {campaigns.length === 0 ? (
          <div className="empty-state">
            <FaRocket size={64} />
            <h3>No campaigns found</h3>
            <p>Create your first campaign to get started</p>
            <Link to="/campaigns/new" className="btn btn-primary">
              <FaPlus /> Create Campaign
            </Link>
          </div>
        ) : (
          campaigns.map(campaign => {
            const statusInfo = getStatusInfo(campaign.status);
            
            return (
              <div key={campaign._id} className="campaign-card">
                <div className="campaign-header">
                  <div className="campaign-title">
                    <h3>{campaign.name}</h3>
                    <span 
                      className="status-badge"
                      style={{ backgroundColor: statusInfo.color }}
                    >
                      {statusInfo.icon} {statusInfo.label}
                    </span>
                  </div>
                  
                  <div className="campaign-meta">
                    <span className="meta-item">
                      <strong>Event:</strong> {campaign.eventId?.name || 'N/A'}
                    </span>
                    <span className="meta-item">
                      <strong>Politicians:</strong> {campaign.politicians?.length || 0}
                    </span>
                    <span className="meta-item">
                      <strong>Created:</strong> {formatDate(campaign.createdAt)}
                    </span>
                    {campaign.completedAt && (
                      <span className="meta-item">
                        <strong>Completed:</strong> {formatDate(campaign.completedAt)}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="campaign-stats">
                  <div className="stat-item">
                    <span className="stat-label">Images Generated:</span>
                    <span className="stat-value">
                      {campaign.generatedImages?.filter(img => img.status === 'generated').length || 0}
                    </span>
                  </div>
                  
                  <div className="stat-item">
                    <span className="stat-label">Messages Sent:</span>
                    <span className="stat-value">
                      {campaign.whatsappMessages?.filter(m => m.status === 'sent').length || 0}
                    </span>
                  </div>
                  
                  <div className="stat-item">
                    <span className="stat-label">Success Rate:</span>
                    <span className="stat-value">
                      {getSuccessRate(campaign)}
                    </span>
                  </div>
                </div>
                
                <div className="campaign-actions">
                  <Link 
                    to={`/campaigns/${campaign._id}`} 
                    className="btn-icon"
                    title="View Details"
                  >
                    <FaEye />
                  </Link>
                  
                  {campaign.status === 'ready' && (
                    <button 
                      className="btn-icon btn-success" 
                      onClick={() => handleSend(campaign._id)}
                      title="Send WhatsApp"
                    >
                      <FaPlay />
                    </button>
                  )}
                  
                  {campaign.status === 'completed' && (
                    <button 
                      className="btn-icon" 
                      onClick={() => handleDownload(campaign._id)}
                      title="Download Images"
                    >
                      <FaDownload />
                    </button>
                  )}
                  
                  {['draft', 'failed'].includes(campaign.status) && (
                    <button 
                      className="btn-icon btn-danger" 
                      onClick={() => handleDelete(campaign._id)}
                      title="Delete Campaign"
                    >
                      <FaTrash />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
      
      {/* Summary */}
      {campaigns.length > 0 && (
        <div className="campaigns-summary">
          <p>
            Showing {campaigns.length} campaigns • 
            <span className="completed-count">
              Completed: {campaigns.filter(c => c.status === 'completed').length}
            </span>
          </p>
        </div>
      )}
    </div>
  );
};

export default Campaigns;
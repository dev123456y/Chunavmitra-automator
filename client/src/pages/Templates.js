import React, { useState, useEffect } from 'react';
import { templateAPI, eventAPI } from '../services/api';
import toast from 'react-hot-toast';
import { 
  FaImage, 
  FaPlus, 
  FaTrash, 
  FaSearch, 
  FaFilter,
  FaEye,
  FaDownload
} from 'react-icons/fa';
import './Templates.css';

const Templates = () => {
  const [templates, setTemplates] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [filters, setFilters] = useState({
    eventId: '',
    search: ''
  });
  
  const [uploadData, setUploadData] = useState({
    name: '',
    eventId: '',
    tags: '',
    language: 'Hindi',
    images: []
  });

  useEffect(() => {
    fetchData();
  }, [filters]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [templatesRes, eventsRes] = await Promise.all([
        templateAPI.getAll(filters),
        eventAPI.getAll()
      ]);
      setTemplates(templatesRes.data || []);
      setEvents(eventsRes.data || []);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setUploadData({ ...uploadData, images: files });
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    
    if (uploadData.images.length === 0) {
      toast.error('Please select at least one image');
      return;
    }
    
    if (!uploadData.eventId) {
      toast.error('Please select an event');
      return;
    }
    
    const formData = new FormData();
    formData.append('name', uploadData.name);
    formData.append('eventId', uploadData.eventId);
    formData.append('tags', uploadData.tags);
    formData.append('language', uploadData.language);
    
    uploadData.images.forEach((file, index) => {
      formData.append('templateImages', file);
    });
    
    try {
      await templateAPI.create(formData);
      toast.success('Template uploaded successfully');
      resetUploadForm();
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Upload failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this template?')) return;
    
    try {
      await templateAPI.delete(id);
      toast.success('Template deleted');
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Delete failed');
    }
  };

  const resetUploadForm = () => {
    setUploadData({
      name: '',
      eventId: '',
      tags: '',
      language: 'Hindi',
      images: []
    });
    setShowUploadForm(false);
  };

  const languages = ['Hindi', 'English', 'Regional', 'Multilingual'];

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading templates...</p>
      </div>
    );
  }

  return (
    <div className="templates-page">
      <div className="page-header">
        <div className="header-title">
          <FaImage className="header-icon" />
          <h1>Template Gallery</h1>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={() => setShowUploadForm(true)}
        >
          <FaPlus /> Upload Template
        </button>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <FaSearch />
          <input
            type="text"
            placeholder="Search templates by name or tags..."
            value={filters.search}
            onChange={(e) => setFilters({...filters, search: e.target.value})}
          />
        </div>
        
        <div className="filter-group">
          <FaFilter />
          <select 
            value={filters.eventId} 
            onChange={(e) => setFilters({...filters, eventId: e.target.value})}
          >
            <option value="">All Events</option>
            {events.map(event => (
              <option key={event._id} value={event._id}>
                {event.name}
              </option>
            ))}
          </select>
        </div>
        
        <button 
          className="btn btn-secondary" 
          onClick={() => setFilters({ eventId: '', search: '' })}
        >
          Clear Filters
        </button>
      </div>

      {/* Upload Modal */}
      {showUploadForm && (
        <div className="modal-overlay">
          <div className="modal wide-modal">
            <div className="modal-header">
              <h2>Upload Template</h2>
              <button className="close-btn" onClick={resetUploadForm}>×</button>
            </div>
            
            <form onSubmit={handleUpload} className="modal-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Template Name *</label>
                  <input
                    type="text"
                    value={uploadData.name}
                    onChange={(e) => setUploadData({...uploadData, name: e.target.value})}
                    placeholder="e.g., Republic Day Special"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Event *</label>
                  <select
                    value={uploadData.eventId}
                    onChange={(e) => setUploadData({...uploadData, eventId: e.target.value})}
                    required
                  >
                    <option value="">Select Event</option>
                    {events.map(event => (
                      <option key={event._id} value={event._id}>
                        {event.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Tags</label>
                  <input
                    type="text"
                    value={uploadData.tags}
                    onChange={(e) => setUploadData({...uploadData, tags: e.target.value})}
                    placeholder="patriotic, flag, celebration (comma separated)"
                  />
                  <small>Separate tags with commas</small>
                </div>
                
                <div className="form-group">
                  <label>Language</label>
                  <select
                    value={uploadData.language}
                    onChange={(e) => setUploadData({...uploadData, language: e.target.value})}
                  >
                    {languages.map(lang => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="form-group">
                <label>Template Images *</label>
                <div className="file-upload-area">
                  <div className="upload-instructions">
                    <FaImage size={48} />
                    <p>Click or drag & drop images here</p>
                    <p className="upload-hint">Supported: JPG, PNG | Max: 10MB each</p>
                  </div>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="file-input"
                    required
                  />
                  
                  {uploadData.images.length > 0 && (
                    <div className="selected-files">
                      <h4>Selected Files:</h4>
                      <ul>
                        {uploadData.images.map((file, index) => (
                          <li key={index}>
                            {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                          </li>
                        ))}
                      </ul>
                      <p>Total: {uploadData.images.length} file(s)</p>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="upload-tips">
                <h4>📝 Template Guidelines:</h4>
                <ul>
                  <li>Image size: 1080x1080 pixels (square)</li>
                  <li>Leave bottom 20% empty for footer</li>
                  <li>Use high-quality images only</li>
                  <li>Keep text within safe area</li>
                </ul>
              </div>
              
              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={resetUploadForm}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Upload Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewTemplate && (
        <div className="preview-overlay" onClick={() => setPreviewTemplate(null)}>
          <div className="preview-modal" onClick={(e) => e.stopPropagation()}>
            <div className="preview-header">
              <h3>{previewTemplate.name}</h3>
              <button 
                className="close-btn" 
                onClick={() => setPreviewTemplate(null)}
              >
                ×
              </button>
            </div>
            <div className="preview-content">
              {previewTemplate.images && previewTemplate.images[0] && (
                <img 
                  src={previewTemplate.images[0].path} 
                  alt={previewTemplate.name} 
                />
              )}
              <div className="preview-details">
                <p><strong>Event:</strong> {previewTemplate.eventId?.name}</p>
                <p><strong>Language:</strong> {previewTemplate.language}</p>
                <p><strong>Usage Count:</strong> {previewTemplate.usageCount || 0}</p>
                {previewTemplate.tags && previewTemplate.tags.length > 0 && (
                  <div className="preview-tags">
                    <strong>Tags:</strong>
                    {previewTemplate.tags.map(tag => (
                      <span key={tag} className="tag">{tag}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Templates Grid */}
      <div className="templates-grid">
        {templates.length === 0 ? (
          <div className="empty-state">
            <FaImage size={64} />
            <h3>No templates found</h3>
            <p>Upload your first template to get started</p>
            <button 
              className="btn btn-primary" 
              onClick={() => setShowUploadForm(true)}
            >
              <FaPlus /> Upload Template
            </button>
          </div>
        ) : (
          templates.map(template => (
            <div key={template._id} className="template-card">
              <div className="template-image">
                {template.images && template.images[0] && (
                  <>
                    <img 
                      src={template.images[0].thumbnail || template.images[0].path} 
                      alt={template.name} 
                      onClick={() => setPreviewTemplate(template)}
                    />
                    <button 
                      className="preview-btn"
                      onClick={() => setPreviewTemplate(template)}
                    >
                      <FaEye /> Preview
                    </button>
                  </>
                )}
              </div>
              
              <div className="template-info">
                <h3>{template.name}</h3>
                <div className="template-meta">
                  <span className="event-badge">
                    {template.eventId?.name || 'Unknown Event'}
                  </span>
                  <span className="language-badge">{template.language}</span>
                  <span className="usage-badge">
                    Used: {template.usageCount || 0} times
                  </span>
                </div>
                
                {template.tags && template.tags.length > 0 && (
                  <div className="template-tags">
                    {template.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="tag">{tag}</span>
                    ))}
                    {template.tags.length > 3 && (
                      <span className="tag-more">+{template.tags.length - 3}</span>
                    )}
                  </div>
                )}
                
                <div className="template-actions">
                  <button 
                    className="btn-icon btn-danger" 
                    onClick={() => handleDelete(template._id)}
                    title="Delete"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      
      {/* Templates Summary */}
      {templates.length > 0 && (
        <div className="templates-summary">
          <p>Showing {templates.length} templates</p>
          <div className="summary-stats">
            <span className="stat-item">
              <strong>Hindi:</strong> {templates.filter(t => t.language === 'Hindi').length}
            </span>
            <span className="stat-item">
              <strong>English:</strong> {templates.filter(t => t.language === 'English').length}
            </span>
            <span className="stat-item">
              <strong>Total Usage:</strong> {templates.reduce((sum, t) => sum + (t.usageCount || 0), 0)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Templates;
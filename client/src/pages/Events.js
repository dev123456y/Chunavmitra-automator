import React, { useState, useEffect } from 'react';
import { eventAPI } from '../services/api';
import toast from 'react-hot-toast';
import { 
  FaCalendarAlt, 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaFilter,
  FaSearch 
} from 'react-icons/fa';
import './Events.css';

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [filters, setFilters] = useState({
    month: '',
    party: '',
    category: ''
  });
  
  const [formData, setFormData] = useState({
    name: '',
    day: '',
    month: '',
    party: 'All',
    category: 'National Holiday',
    description: '',
    yearlyRepeat: true
  });

  const months = [
    { value: '', label: 'All Months' },
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
    { value: '4', label: 'April' },
    { value: '5', label: 'May' },
    { value: '6', label: 'June' },
    { value: '7', label: 'July' },
    { value: '8', label: 'August' },
    { value: '9', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' }
  ];

  const parties = ['All', 'BJP', 'Congress', 'AAP', 'SP', 'BSP', 'Other'];
  
  const categories = [
    'National Holiday',
    'Religious Festival', 
    'Party Event', 
    'Personal',
    'Achievement',
    'Announcement',
    'Campaign'
  ];

  useEffect(() => {
    fetchEvents();
  }, [filters]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await eventAPI.getAll(filters);
      setEvents(response.data || []);
    } catch (error) {
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingEvent) {
        await eventAPI.update(editingEvent._id, formData);
        toast.success('Event updated successfully');
      } else {
        await eventAPI.create(formData);
        toast.success('Event added successfully');
      }
      
      resetForm();
      fetchEvents();
    } catch (error) {
      toast.error(error.message || 'Failed to save event');
    }
  };

  const handleEdit = (event) => {
    setEditingEvent(event);
    setFormData({
      name: event.name,
      day: event.day,
      month: event.month,
      party: event.party,
      category: event.category,
      description: event.description || '',
      yearlyRepeat: event.yearlyRepeat
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    
    try {
      await eventAPI.delete(id);
      toast.success('Event deleted successfully');
      fetchEvents();
    } catch (error) {
      toast.error(error.message || 'Failed to delete event');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      day: '',
      month: '',
      party: 'All',
      category: 'National Holiday',
      description: '',
      yearlyRepeat: true
    });
    setEditingEvent(null);
    setShowForm(false);
  };

  const formatDate = (event) => {
    const monthNames = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    return `${event.day} ${monthNames[event.month - 1]}`;
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading events...</p>
      </div>
    );
  }

  return (
    <div className="events-page">
      <div className="page-header">
        <div className="header-title">
          <FaCalendarAlt className="header-icon" />
          <h1>Events Calendar</h1>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={() => setShowForm(true)}
        >
          <FaPlus /> Add Event
        </button>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="filter-group">
          <FaFilter className="filter-icon" />
          <select 
            value={filters.month} 
            onChange={(e) => setFilters({...filters, month: e.target.value})}
          >
            {months.map(month => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </select>
        </div>
        
        <div className="filter-group">
          <select 
            value={filters.party} 
            onChange={(e) => setFilters({...filters, party: e.target.value})}
          >
            {parties.map(party => (
              <option key={party} value={party}>
                {party}
              </option>
            ))}
          </select>
        </div>
        
        <div className="filter-group">
          <select 
            value={filters.category} 
            onChange={(e) => setFilters({...filters, category: e.target.value})}
          >
            <option value="">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
        
        <button 
          className="btn btn-secondary" 
          onClick={() => setFilters({ month: '', party: '', category: '' })}
        >
          Clear Filters
        </button>
      </div>

      {/* Add/Edit Event Modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{editingEvent ? 'Edit Event' : 'Add New Event'}</h2>
              <button className="close-btn" onClick={resetForm}>×</button>
            </div>
            
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Event Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g., Republic Day"
                  required
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Month *</label>
                  <select
                    value={formData.month}
                    onChange={(e) => setFormData({...formData, month: e.target.value})}
                    required
                  >
                    <option value="">Select Month</option>
                    {months.slice(1).map(month => (
                      <option key={month.value} value={month.value}>
                        {month.label}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Day (1-31) *</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={formData.day}
                    onChange={(e) => setFormData({...formData, day: e.target.value})}
                    placeholder="Day"
                    required
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Party</label>
                  <select
                    value={formData.party}
                    onChange={(e) => setFormData({...formData, party: e.target.value})}
                  >
                    {parties.map(party => (
                      <option key={party} value={party}>
                        {party}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    required
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Event description..."
                  rows="3"
                />
              </div>
              
              <div className="form-group checkbox-group">
                <input
                  type="checkbox"
                  id="yearlyRepeat"
                  checked={formData.yearlyRepeat}
                  onChange={(e) => setFormData({...formData, yearlyRepeat: e.target.checked})}
                />
                <label htmlFor="yearlyRepeat">Repeat yearly</label>
              </div>
              
              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={resetForm}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingEvent ? 'Update Event' : 'Add Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Events Grid */}
      <div className="events-grid">
        {events.length === 0 ? (
          <div className="empty-state">
            <FaCalendarAlt size={64} />
            <h3>No events found</h3>
            <p>Add your first event to get started</p>
            <button 
              className="btn btn-primary" 
              onClick={() => setShowForm(true)}
            >
              <FaPlus /> Add Event
            </button>
          </div>
        ) : (
          events.map(event => (
            <div key={event._id} className="event-card">
              <div className="event-date">
                <span className="event-day">{event.day}</span>
                <span className="event-month">
                  {months[event.month]?.label?.slice(0, 3) || '---'}
                </span>
              </div>
              
              <div className="event-content">
                <div className="event-header">
                  <h3>{event.name}</h3>
                  <div className="event-tags">
                    <span className={`party-tag party-${event.party.toLowerCase()}`}>
                      {event.party}
                    </span>
                    <span className="category-tag">{event.category}</span>
                    {event.yearlyRepeat && (
                      <span className="repeat-tag">🔁 Yearly</span>
                    )}
                  </div>
                </div>
                
                {event.description && (
                  <p className="event-description">{event.description}</p>
                )}
                
                <div className="event-actions">
                  <button 
                    className="btn-icon" 
                    onClick={() => handleEdit(event)}
                    title="Edit"
                  >
                    <FaEdit />
                  </button>
                  <button 
                    className="btn-icon btn-danger" 
                    onClick={() => handleDelete(event._id)}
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
      
      {/* Events Summary */}
      {events.length > 0 && (
        <div className="events-summary">
          <p>Showing {events.length} events</p>
          <div className="summary-stats">
            <span className="stat-item">
              <strong>BJP:</strong> {events.filter(e => e.party === 'BJP').length}
            </span>
            <span className="stat-item">
              <strong>Congress:</strong> {events.filter(e => e.party === 'Congress').length}
            </span>
            <span className="stat-item">
              <strong>All Parties:</strong> {events.filter(e => e.party === 'All').length}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Events;
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  campaignAPI, 
  eventAPI, 
  templateAPI, 
  politicianAPI 
} from '../services/api';
import toast from 'react-hot-toast';
import { 
  FaArrowRight, 
  FaArrowLeft, 
  FaCheck, 
  FaUsers,
  FaCalendarAlt,
  FaImage,
  FaWhatsapp
} from 'react-icons/fa';
import './CampaignWizard.css';

const CampaignWizard = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [campaignId, setCampaignId] = useState(null);
  
  // Step 1: Event & Template Selection
  const [events, setEvents] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  
  // Step 2: Politician Selection
  const [politicians, setPoliticians] = useState([]);
  const [selectedPoliticians, setSelectedPoliticians] = useState([]);
  const [filters, setFilters] = useState({
    party: '',
    category: ''
  });
  
  // Step 3: Preview & Generate
  const [generating, setGenerating] = useState(false);
  const [generatedCount, setGeneratedCount] = useState(0);
  
  // Step 4: Send WhatsApp
  const [sending, setSending] = useState(false);
  const [sentCount, setSentCount] = useState(0);

  useEffect(() => {
    if (step === 1) {
      fetchEvents();
    }
    if (step === 2) {
      fetchPoliticians();
    }
  }, [step]);

  useEffect(() => {
    if (selectedEvent) {
      fetchTemplates(selectedEvent._id);
    }
  }, [selectedEvent]);

  const fetchEvents = async () => {
    try {
      const response = await eventAPI.getAll();
      setEvents(response.data || []);
    } catch (error) {
      toast.error('Failed to load events');
    }
  };

  const fetchTemplates = async (eventId) => {
    try {
      const response = await templateAPI.getAll({ eventId });
      setTemplates(response.data || []);
    } catch (error) {
      toast.error('Failed to load templates');
    }
  };

  const fetchPoliticians = async () => {
    try {
      const response = await politicianAPI.getAll(filters);
      setPoliticians(response.data || []);
    } catch (error) {
      toast.error('Failed to load politicians');
    }
  };

  // Step 1: Create Campaign
  const handleStep1Submit = async () => {
    if (!selectedEvent || !selectedTemplate) {
      toast.error('Please select an event and template');
      return;
    }

    try {
      setLoading(true);
      const response = await campaignAPI.create({
        name: `${selectedEvent.name} Campaign`,
        eventId: selectedEvent._id,
        templateId: selectedTemplate._id
      });
      
      setCampaignId(response.data._id);
      setStep(2);
      toast.success('Campaign created!');
    } catch (error) {
      toast.error(error.message || 'Failed to create campaign');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Select Politicians
  const handleStep2Submit = async () => {
    if (selectedPoliticians.length === 0) {
      toast.error('Please select at least one politician');
      return;
    }

    try {
      setLoading(true);
      await campaignAPI.addPoliticians(campaignId, {
        politicianIds: selectedPoliticians.map(p => p._id)
      });
      setStep(3);
      toast.success(`Added ${selectedPoliticians.length} politicians`);
    } catch (error) {
      toast.error(error.message || 'Failed to add politicians');
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Generate Images
  const handleStep3Submit = async () => {
    try {
      setGenerating(true);
      const response = await campaignAPI.generateImages(campaignId);
      
      // Simulate progress
      const total = selectedPoliticians.length;
      for (let i = 0; i <= total; i++) {
        setTimeout(() => {
          setGeneratedCount(i);
          if (i === total) {
            toast.success(`Generated ${total} images`);
            setStep(4);
            setGenerating(false);
          }
        }, i * 100);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to generate images');
      setGenerating(false);
    }
  };

  // Step 4: Send WhatsApp
  const handleStep4Submit = async () => {
    try {
      setSending(true);
      const response = await campaignAPI.sendWhatsApp(campaignId);
      
      // Simulate sending progress
      const total = selectedPoliticians.length;
      for (let i = 0; i <= total; i++) {
        setTimeout(() => {
          setSentCount(i);
          if (i === total) {
            toast.success(`Sent ${total} WhatsApp messages`);
            setSending(false);
            navigate('/campaigns');
          }
        }, i * 200);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to send messages');
      setSending(false);
    }
  };

  const togglePolitician = (politician) => {
    if (selectedPoliticians.some(p => p._id === politician._id)) {
      setSelectedPoliticians(selectedPoliticians.filter(p => p._id !== politician._id));
    } else {
      setSelectedPoliticians([...selectedPoliticians, politician]);
    }
  };

  const selectAllPoliticians = () => {
    if (selectedPoliticians.length === politicians.length) {
      setSelectedPoliticians([]);
    } else {
      setSelectedPoliticians([...politicians]);
    }
  };

  const renderStep1 = () => (
    <div className="wizard-step">
      <div className="step-header">
        <div className="step-icon">
          <FaCalendarAlt />
        </div>
        <div>
          <h2>Step 1: Select Event & Template</h2>
          <p>Choose an event and select a template for your campaign</p>
        </div>
      </div>

      <div className="step-content">
        {/* Event Selection */}
        <div className="selection-section">
          <h3>Select Event</h3>
          <div className="events-grid">
            {events.map(event => (
              <div
                key={event._id}
                className={`event-option ${selectedEvent?._id === event._id ? 'selected' : ''}`}
                onClick={() => setSelectedEvent(event)}
              >
                <div className="event-date">
                  <span className="day">{event.day}</span>
                  <span className="month">
                    {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][event.month - 1]}
                  </span>
                </div>
                <div className="event-info">
                  <h4>{event.name}</h4>
                  <span className="event-party">{event.party}</span>
                  <span className="event-category">{event.category}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Template Selection */}
        {selectedEvent && (
          <div className="selection-section">
            <h3>Select Template</h3>
            {templates.length === 0 ? (
              <div className="empty-templates">
                <p>No templates found for this event.</p>
                <p>Upload templates from Templates page first.</p>
              </div>
            ) : (
              <div className="templates-grid">
                {templates.map(template => (
                  <div
                    key={template._id}
                    className={`template-option ${selectedTemplate?._id === template._id ? 'selected' : ''}`}
                    onClick={() => setSelectedTemplate(template)}
                  >
                    {template.images && template.images[0] && (
                      <img src={template.images[0].thumbnail || template.images[0].path} alt={template.name} />
                    )}
                    <div className="template-info">
                      <h4>{template.name}</h4>
                      <span className="template-language">{template.language}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="step-actions">
        <button className="btn btn-secondary" onClick={() => navigate('/campaigns')}>
          Cancel
        </button>
        <button 
          className="btn btn-primary" 
          onClick={handleStep1Submit}
          disabled={!selectedEvent || !selectedTemplate || loading}
        >
          {loading ? 'Creating...' : 'Next'} <FaArrowRight />
        </button>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="wizard-step">
      <div className="step-header">
        <div className="step-icon">
          <FaUsers />
        </div>
        <div>
          <h2>Step 2: Select Politicians</h2>
          <p>Choose politicians to include in this campaign</p>
          <p className="selected-count">
            Selected: {selectedPoliticians.length} politicians
          </p>
        </div>
      </div>

      <div className="step-content">
        {/* Filters */}
        <div className="filters-section">
          <div className="filter-group">
            <select 
              value={filters.party} 
              onChange={(e) => setFilters({...filters, party: e.target.value})}
            >
              <option value="">All Parties</option>
              <option value="BJP">BJP</option>
              <option value="Congress">Congress</option>
              <option value="AAP">AAP</option>
            </select>
          </div>
          
          <div className="filter-group">
            <select 
              value={filters.category} 
              onChange={(e) => setFilters({...filters, category: e.target.value})}
            >
              <option value="">All Categories</option>
              <option value="National Level">National Level</option>
              <option value="State Level">State Level</option>
              <option value="Local Level">Local Level</option>
            </select>
          </div>
          
          <button 
            className="btn btn-secondary" 
            onClick={fetchPoliticians}
          >
            Apply Filters
          </button>
        </div>

        {/* Selection Controls */}
        <div className="selection-controls">
          <button className="btn btn-secondary" onClick={selectAllPoliticians}>
            {selectedPoliticians.length === politicians.length ? 'Deselect All' : 'Select All'}
          </button>
          <span className="selection-info">
            Showing {politicians.length} politicians
          </span>
        </div>

        {/* Politicians List */}
        <div className="politicians-grid">
          {politicians.map(politician => {
            const isSelected = selectedPoliticians.some(p => p._id === politician._id);
            
            return (
              <div
                key={politician._id}
                className={`politician-option ${isSelected ? 'selected' : ''}`}
                onClick={() => togglePolitician(politician)}
              >
                <div className="politician-checkbox">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => {}}
                  />
                </div>
                <div className="politician-info">
                  <h4>{politician.name}</h4>
                  <p>{politician.designation}</p>
                  <div className="politician-meta">
                    <span className={`party-badge party-${politician.party.toLowerCase()}`}>
                      {politician.party}
                    </span>
                    <span className="category-badge">{politician.category}</span>
                  </div>
                  <p className="whatsapp-number">📱 {politician.whatsapp}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="step-actions">
        <button className="btn btn-secondary" onClick={() => setStep(1)}>
          <FaArrowLeft /> Back
        </button>
        <button 
          className="btn btn-primary" 
          onClick={handleStep2Submit}
          disabled={selectedPoliticians.length === 0 || loading}
        >
          {loading ? 'Adding...' : 'Next'} <FaArrowRight />
        </button>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="wizard-step">
      <div className="step-header">
        <div className="step-icon">
          <FaImage />
        </div>
        <div>
          <h2>Step 3: Generate Posters</h2>
          <p>Creating personalized posters for each politician</p>
        </div>
      </div>

      <div className="step-content">
        <div className="generation-preview">
          <div className="preview-info">
            <h3>Ready to Generate</h3>
            <ul className="preview-list">
              <li>Event: <strong>{selectedEvent?.name}</strong></li>
              <li>Template: <strong>{selectedTemplate?.name}</strong></li>
              <li>Politicians: <strong>{selectedPoliticians.length}</strong></li>
            </ul>
            
            <div className="preview-images">
              <div className="preview-template">
                <h4>Template Preview</h4>
                {selectedTemplate?.images && selectedTemplate.images[0] && (
                  <img src={selectedTemplate.images[0].path} alt="Template" />
                )}
              </div>
              
              <div className="preview-sample">
                <h4>Sample Output</h4>
                <div className="sample-output">
                  <div className="sample-template"></div>
                  <div className="sample-footer"></div>
                </div>
                <p>Template + Footer = Final Poster</p>
              </div>
            </div>
          </div>

          {/* Generation Progress */}
          {generating && (
            <div className="generation-progress">
              <h3>Generating Posters...</h3>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${(generatedCount / selectedPoliticians.length) * 100}%` }}
                ></div>
              </div>
              <p>{generatedCount} / {selectedPoliticians.length} generated</p>
              
              <div className="generating-list">
                {selectedPoliticians.slice(0, 5).map((pol, index) => (
                  <div 
                    key={pol._id} 
                    className={`generating-item ${index < generatedCount ? 'completed' : 'pending'}`}
                  >
                    <span className="status-dot"></span>
                    <span>{pol.name}</span>
                  </div>
                ))}
                {selectedPoliticians.length > 5 && (
                  <div className="generating-more">
                    + {selectedPoliticians.length - 5} more
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="step-actions">
        <button className="btn btn-secondary" onClick={() => setStep(2)}>
          <FaArrowLeft /> Back
        </button>
        <button 
          className="btn btn-primary" 
          onClick={handleStep3Submit}
          disabled={generating}
        >
          {generating ? 'Generating...' : 'Generate Posters'} <FaArrowRight />
        </button>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="wizard-step">
      <div className="step-header">
        <div className="step-icon">
          <FaWhatsapp />
        </div>
        <div>
          <h2>Step 4: Send WhatsApp Messages</h2>
          <p>Send generated posters to politicians via WhatsApp</p>
        </div>
      </div>

      <div className="step-content">
        <div className="whatsapp-preview">
          <div className="preview-message">
            <h3>Message Preview</h3>
            <div className="message-box">
              <p className="message-text">
                Hello {selectedPoliticians[0]?.name || 'Politician'} Ji,<br/>
                Your {selectedEvent?.name} creative is attached here.<br/>
                Thanks
              </p>
              <div className="message-attachment">
                <FaImage /> poster.jpg
              </div>
            </div>
            <p className="preview-note">
              This message will be personalized for each politician
            </p>
          </div>

          {/* Sending Progress */}
          {sending && (
            <div className="sending-progress">
              <h3>Sending Messages...</h3>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${(sentCount / selectedPoliticians.length) * 100}%` }}
                ></div>
              </div>
              <p>{sentCount} / {selectedPoliticians.length} sent</p>
              
              <div className="sending-stats">
                <div className="stat-card">
                  <h4>Success Rate</h4>
                  <p>{Math.round((sentCount / selectedPoliticians.length) * 100)}%</p>
                </div>
                <div className="stat-card">
                  <h4>Estimated Time</h4>
                  <p>{Math.ceil((selectedPoliticians.length - sentCount) * 0.5)}s remaining</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="step-actions">
        <button className="btn btn-secondary" onClick={() => setStep(3)}>
          <FaArrowLeft /> Back
        </button>
        <button 
          className="btn btn-success" 
          onClick={handleStep4Submit}
          disabled={sending}
        >
          {sending ? 'Sending...' : 'Send WhatsApp Messages'} <FaCheck />
        </button>
      </div>
    </div>
  );

  const renderStepIndicator = () => {
    const steps = [
      { number: 1, label: 'Event', icon: <FaCalendarAlt /> },
      { number: 2, label: 'Politicians', icon: <FaUsers /> },
      { number: 3, label: 'Generate', icon: <FaImage /> },
      { number: 4, label: 'Send', icon: <FaWhatsapp /> }
    ];

    return (
      <div className="step-indicator">
        {steps.map((s, index) => (
          <React.Fragment key={s.number}>
            <div className={`step-indicator-item ${step >= s.number ? 'active' : ''}`}>
              <div className="step-number">{step > s.number ? <FaCheck /> : s.number}</div>
              <span className="step-label">{s.label}</span>
            </div>
            {index < steps.length - 1 && (
              <div className={`step-line ${step > s.number ? 'active' : ''}`}></div>
            )}
          </React.Fragment>
        ))}
      </div>
    );
  };

  return (
    <div className="campaign-wizard">
      {renderStepIndicator()}
      
      <div className="wizard-container">
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        {step === 4 && renderStep4()}
      </div>
    </div>
  );
};

export default CampaignWizard;
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaFilter } from 'react-icons/fa';
import './Politicians.css';

const Politicians = () => {
  const [politicians, setPoliticians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [party, setParty] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    designation: '',
    party: 'BJP',
    whatsapp: '',
    category: '',
    subcategory: '',
    profilePic: null,
    footerImage: null
  });

  useEffect(() => {
    fetchPoliticians();
  }, []);

  const fetchPoliticians = async () => {
    try {
      const response = await axios.get('/api/politicians', {
        params: { search, party }
      });
      setPoliticians(response.data.data || []);
    } catch (error) {
      toast.error('Failed to load politicians');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const formDataObj = new FormData();
    Object.keys(formData).forEach(key => {
      if (formData[key] !== null) {
        formDataObj.append(key, formData[key]);
      }
    });

    try {
      const response = await axios.post('/api/politicians', formDataObj, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      toast.success('Politician added successfully');
      setShowForm(false);
      setFormData({
        name: '',
        designation: '',
        party: 'BJP',
        whatsapp: '',
        category: '',
        subcategory: '',
        profilePic: null,
        footerImage: null
      });
      fetchPoliticians();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to add politician');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this politician?')) return;
    
    try {
      await axios.delete(`/api/politicians/${id}`);
      toast.success('Politician deleted');
      fetchPoliticians();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete');
    }
  };

  const parties = ['BJP', 'Congress', 'AAP', 'SP', 'BSP', 'Other'];

  if (loading) return <div className="loading">Loading politicians...</div>;

  return (
    <div className="politicians-page">
      <div className="page-header">
        <h1>Politicians Management</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <FaPlus /> Add Politician
        </button>
      </div>

      {/* Filters */}
      <div className="filters">
        <div className="search-box">
          <FaSearch />
          <input
            type="text"
            placeholder="Search by name, designation..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && fetchPoliticians()}
          />
        </div>
        
        <div className="filter-group">
          <FaFilter />
          <select value={party} onChange={(e) => setParty(e.target.value)}>
            <option value="All">All Parties</option>
            {parties.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <button onClick={fetchPoliticians} className="btn btn-primary">
            Apply Filters
          </button>
        </div>
      </div>

      {/* Add Politician Form */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Add New Politician</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                />
                <input
                  type="text"
                  placeholder="Designation"
                  value={formData.designation}
                  onChange={(e) => setFormData({...formData, designation: e.target.value})}
                  required
                />
              </div>
              
              <div className="form-row">
                <select
                  value={formData.party}
                  onChange={(e) => setFormData({...formData, party: e.target.value})}
                  required
                >
                  {parties.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
                <input
                  type="tel"
                  placeholder="WhatsApp Number"
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({...formData, whatsapp: e.target.value})}
                  required
                  pattern="[0-9]{10}"
                />
              </div>
              
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Category"
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  required
                />
                <input
                  type="text"
                  placeholder="Sub-category"
                  value={formData.subcategory}
                  onChange={(e) => setFormData({...formData, subcategory: e.target.value})}
                  required
                />
              </div>
              
              <div className="form-row">
                <div className="file-upload">
                  <label>Profile Picture</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFormData({...formData, profilePic: e.target.files[0]})}
                  />
                </div>
                <div className="file-upload">
                  <label>Footer Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFormData({...formData, footerImage: e.target.files[0]})}
                    required
                  />
                </div>
              </div>
              
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Add Politician
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Politicians Table */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Designation</th>
              <th>Party</th>
              <th>WhatsApp</th>
              <th>Category</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {politicians.length > 0 ? (
              politicians.map((pol) => (
                <tr key={pol._id}>
                  <td>
                    <div className="politician-info">
                      {pol.profilePic && (
                        <img src={pol.profilePic} alt={pol.name} className="profile-pic" />
                      )}
                      <div>
                        <strong>{pol.name}</strong>
                        <small>{pol.subcategory}</small>
                      </div>
                    </div>
                  </td>
                  <td>{pol.designation}</td>
                  <td>
                    <span className={`party-badge party-${pol.party.toLowerCase()}`}>
                      {pol.party}
                    </span>
                  </td>
                  <td>{pol.whatsapp}</td>
                  <td>{pol.category}</td>
                  <td>
                    <div className="actions">
                      <button className="btn-icon" title="Edit">
                        <FaEdit />
                      </button>
                      <button 
                        className="btn-icon btn-danger" 
                        title="Delete"
                        onClick={() => handleDelete(pol._id)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="no-data">
                  No politicians found. Add your first politician!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      <div className="table-footer">
        <p>Total: {politicians.length} politicians</p>
      </div>
    </div>
  );
};

export default Politicians;
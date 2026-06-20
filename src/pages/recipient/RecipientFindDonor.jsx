import React, { useState, useEffect } from 'react';
import { Heart, Filter, X, Phone, Mail, MessageSquare, Map as MapIcon, List as ListIcon } from 'lucide-react';
import { recipientService } from '../../services/recipientService';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Sri Lankan district coordinates mapping
const districtCoords = {
  'Ampara': [7.3018, 81.6747],
  'Anuradhapura': [8.3114, 80.4037],
  'Badulla': [6.9934, 81.0550],
  'Batticaloa': [7.7310, 81.6747],
  'Colombo': [6.9271, 79.8612],
  'Galle': [6.0535, 80.2210],
  'Gampaha': [7.0873, 80.0144],
  'Hambantota': [6.1248, 81.1185],
  'Jaffna': [9.6615, 80.0255],
  'Kalutara': [6.5854, 79.9607],
  'Kandy': [7.2906, 80.6337],
  'Kegalle': [7.2513, 80.3464],
  'Kilinochchi': [9.3803, 80.3792],
  'Kurunegala': [7.4863, 80.3647],
  'Mannar': [8.9810, 79.9044],
  'Matale': [7.4675, 80.6234],
  'Matara': [5.9549, 80.5550],
  'Monaragala': [6.8703, 81.3507],
  'Mullaitivu': [9.2671, 80.8142],
  'Nuwara Eliya': [6.9497, 80.7891],
  'Polonnaruwa': [7.9403, 81.0188],
  'Puttalam': [8.0362, 79.8283],
  'Ratnapura': [6.6828, 80.3992],
  'Trincomalee': [8.5873, 81.2152],
  'Vavuniya': [8.7542, 80.4982]
};

const donorPinIcon = L.divIcon({
  html: `<div class="donor-map-pin">
           <div class="pin-pulse"></div>
           <svg viewBox="0 0 24 24" width="28" height="28" fill="#dc2626" stroke="#ffffff" stroke-width="2">
             <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
           </svg>
         </div>`,
  className: 'custom-div-icon',
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -30]
});

const recipientIcon = L.divIcon({
  html: `<div class="recipient-map-pin">
           <div class="pin-pulse blue"></div>
           <svg viewBox="0 0 24 24" width="28" height="28" fill="#2563eb" stroke="#ffffff" stroke-width="2">
             <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
           </svg>
         </div>`,
  className: 'custom-div-icon',
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -30]
});

function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, 9);
      setTimeout(() => {
        map.invalidateSize();
      }, 250);
    }
  }, [center, map]);
  return null;
}

const RecipientFindDonor = () => {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [selectedDonor, setSelectedDonor] = useState(null);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  
  const [recipientProfile, setRecipientProfile] = useState(null);
  const [compatibleBloodGroups, setCompatibleBloodGroups] = useState([]);
  
  const [mapCenter, setMapCenter] = useState([7.8731, 80.7718]);
  const [recipientCenter, setRecipientCenter] = useState(null);
  const [viewMode, setViewMode] = useState('list');
  
  const [filters, setFilters] = useState({
    district: '',
    bloodGroup: '',
    availability: ''
  });

  const [appliedFilters, setAppliedFilters] = useState({
    district: '',
    bloodGroup: '',
    availability: ''
  });

  // Sri Lankan districts
  const districts = [
    'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
    'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
    'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
    'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
    'Moneragala', 'Ratnapura', 'Kegalle'
  ];

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    if (recipientProfile) {
      fetchDonors();
    }
  }, [appliedFilters, recipientProfile]);

  useEffect(() => {
    if (appliedFilters.district && districtCoords[appliedFilters.district]) {
      setMapCenter(districtCoords[appliedFilters.district]);
    } else if (recipientCenter) {
      setMapCenter(recipientCenter);
    }
  }, [appliedFilters.district, recipientCenter]);

  const fetchProfile = async () => {
    try {
      const profile = await recipientService.getProfile();
      setRecipientProfile(profile);
      setCompatibleBloodGroups(profile.compatibleDonors || []);
      
      if (profile.latitude && profile.longitude) {
        const coords = [profile.latitude, profile.longitude];
        setRecipientCenter(coords);
        setMapCenter(coords);
      } else if (profile.district && districtCoords[profile.district]) {
        const coords = districtCoords[profile.district];
        setRecipientCenter(coords);
        setMapCenter(coords);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const fetchDonors = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await recipientService.findCompatibleDonors(appliedFilters);
      setDonors(data.donors || []);
    } catch (error) {
      console.error('Error fetching donors:', error);
      setError('Failed to load compatible donors. Please try again later.');
      setDonors([]);
    } finally {
      setLoading(false);
    }
  };

const handleContact = async (donor) => {
  try {
    console.log('Fetching contact for donor:', donor.id); // Debug
    const contactInfo = await recipientService.getDonorContact(donor.id);
    console.log('Contact info received:', contactInfo); // Debug
    setSelectedDonor({ ...donor, ...contactInfo });
    setShowContactModal(true);
  } catch (error) {
    console.error('Error fetching contact:', error);
    console.error('Error response:', error.response?.data); // More details
    alert(`Failed to load contact information: ${error.response?.data?.message || error.message}`);
  }
};

  const handleSendMessage = (donor) => {
    setSelectedDonor(donor);
    setMessage('');
    setShowMessageModal(true);
  };

  const submitMessage = async () => {
    if (!message.trim()) {
      alert('Please enter a message');
      return;
    }

    try {
      setSending(true);
      await recipientService.sendMessageToDonor(selectedDonor.id, message);
      alert('Message sent successfully!');
      setShowMessageModal(false);
      setMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleApplyFilters = () => {
    setAppliedFilters({ ...filters });
    setShowFilterModal(false);
  };

  const handleResetFilters = () => {
    const defaultFilters = {
      district: recipientProfile?.district || '',
      bloodGroup: '',
      availability: ''
    };
    setFilters(defaultFilters);
    setAppliedFilters(defaultFilters);
    setShowFilterModal(false);
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (appliedFilters.bloodGroup) count++;
    if (appliedFilters.availability) count++;
    // Don't count district if it's the default (user's district)
    if (appliedFilters.district && appliedFilters.district !== recipientProfile?.district) count++;
    return count;
  };

  if (loading && !donors.length) {
    return (
      <div className="find-donors">
        <div className="loading">Loading compatible donors...</div>
      </div>
    );
  }

  return (
    <div className="find-donors">
      <div className="page-header">
        <div>
          <h1>Compatible Donors Nearby</h1>
          {recipientProfile && (
            <p className="subtitle">Your Blood Group: <strong>{recipientProfile.bloodGroup}</strong></p>
          )}
        </div>
        <div className="header-actions">
          <button 
            className={`toggle-view-btn ${viewMode === 'list' ? 'active' : ''}`} 
            onClick={() => setViewMode('list')}
            title="List View"
          >
            <ListIcon size={16} />
            <span>List</span>
          </button>
          <button 
            className={`toggle-view-btn ${viewMode === 'map' ? 'active' : ''}`} 
            onClick={() => setViewMode('map')}
            title="Map View"
          >
            <MapIcon size={16} />
            <span>Map</span>
          </button>

          <button className="filter-btn" onClick={() => setShowFilterModal(true)}>
            <Filter size={16} />
            Filter
            {getActiveFiltersCount() > 0 && (
              <span className="filter-badge">{getActiveFiltersCount()}</span>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="find-donors-content">
        <div className={`donors-list-section ${viewMode === 'list' ? 'visible' : ''}`}>
          <div className="donors-count">
            <p>{donors.length} compatible donor{donors.length !== 1 ? 's' : ''} found
              {appliedFilters.district && ` in ${appliedFilters.district}`}
            </p>
          </div>

          <div className="donors-list">
            {donors.length === 0 ? (
              <div className="no-donors">
                <Heart size={48} className="no-donors-icon" />
                <h3>No compatible donors found</h3>
                <p>Try adjusting your search criteria or check back later.</p>
              </div>
            ) : (
              donors.map(donor => (
                <div key={donor.id} className="donor-card">
                  <div className="donor-avatar">
                    <Heart size={24} />
                  </div>
                  
                  <div className="donor-info">
                    <h3>{donor.name}</h3>
                    <div className="donor-details">
                      <span className="blood-group">Blood Group: <strong>{donor.bloodGroup}</strong></span>
                      <span className="district">District: {donor.district}</span>
                      
                      <span className="last-donation">Last Donation: {donor.lastDonation}</span>
                    </div>
                    {donor.eligibleToDonate && (
                      <span className="eligible-badge">Eligible to Donate</span>
                    )}
                    {!donor.eligibleToDonate && (
                      <span className="not-eligible-badge">Not Currently Eligible</span>
                    )}
                  </div>

                  <div className="donor-actions">
                    {donor.contactAvailable ? (
                      <>
                        <button 
                          className="contact-btn"
                          onClick={() => handleContact(donor)}
                        >
                          <Phone size={16} />
                          Contact
                        </button>
                        <button 
                          className="message-btn"
                          onClick={() => handleSendMessage(donor)}
                        >
                          <MessageSquare size={16} />
                          Message
                        </button>
                      </>
                    ) : (
                      <button className="contact-btn disabled" disabled>
                        Contact Not Available
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className={`donors-map-section ${viewMode === 'map' ? 'visible' : ''}`}>
          <div className="map-wrapper glass-morphism">
            <MapContainer center={mapCenter} zoom={9} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapRecenter center={mapCenter} />
              
              {recipientProfile && recipientCenter && (
                <Marker position={recipientCenter} icon={recipientIcon}>
                  <Popup>
                    <div className="map-popup recipient">
                      <h4>You (Recipient)</h4>
                      <p>District: {recipientProfile.district}</p>
                      <p>Blood Group: {recipientProfile.bloodGroup}</p>
                    </div>
                  </Popup>
                </Marker>
              )}

              {donors.map(donor => {
                const donorCoords = donor.latitude && donor.longitude 
                  ? [donor.latitude, donor.longitude] 
                  : (donor.district && districtCoords[donor.district] ? districtCoords[donor.district] : null);

                if (!donorCoords) return null;

                const displayCoords = donor.latitude && donor.longitude 
                  ? donorCoords 
                  : [donorCoords[0] + (Math.random() - 0.5) * 0.04, donorCoords[1] + (Math.random() - 0.5) * 0.04];

                return (
                  <Marker key={donor.id} position={displayCoords} icon={donorPinIcon}>
                    <Popup>
                      <div className="map-popup donor">
                        <h4>{donor.name}</h4>
                        <p>Blood Group: <strong>{donor.bloodGroup}</strong></p>
                        <p>District: {donor.district}</p>
                        <p>Last Donation: {donor.lastDonation}</p>
                        <span className={donor.eligibleToDonate ? 'status-eligible' : 'status-ineligible'}>
                          {donor.eligibleToDonate ? 'Eligible to Donate' : 'Not Currently Eligible'}
                        </span>
                        
                        <div className="popup-actions" style={{ marginTop: '10px', display: 'flex', gap: '5px' }}>
                          {donor.contactAvailable ? (
                            <>
                              <button 
                                className="popup-action-btn contact"
                                onClick={() => handleContact(donor)}
                                style={{
                                  padding: '4px 8px',
                                  background: '#dc2626',
                                  color: 'white',
                                  border: 'none',
                                  borderRadius: '4px',
                                  fontSize: '11px',
                                  cursor: 'pointer'
                                }}
                              >
                                Contact
                              </button>
                              <button 
                                className="popup-action-btn message"
                                onClick={() => handleSendMessage(donor)}
                                style={{
                                  padding: '4px 8px',
                                  background: '#475569',
                                  color: 'white',
                                  border: 'none',
                                  borderRadius: '4px',
                                  fontSize: '11px',
                                  cursor: 'pointer'
                                }}
                              >
                                Message
                              </button>
                            </>
                          ) : (
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>Contact unavailable</span>
                          )}
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>
        </div>
      </div>

      {/* Filter Modal */}
      {showFilterModal && (
        <div className="modal-overlay" onClick={() => setShowFilterModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Filter Donors</h2>
              <button className="close-btn" onClick={() => setShowFilterModal(false)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label>District</label>
                <select 
                  value={filters.district}
                  onChange={(e) => setFilters({...filters, district: e.target.value})}
                >
                  <option value="">All Districts</option>
                  {districts.map(district => (
                    <option key={district} value={district}>{district}</option>
                  ))}
                </select>
                {recipientProfile?.district && filters.district === recipientProfile.district && (
                  <small className="helper-text">Your district (default)</small>
                )}
              </div>

              <div className="form-group">
                <label>Blood Group</label>
                <select 
                  value={filters.bloodGroup}
                  onChange={(e) => setFilters({...filters, bloodGroup: e.target.value})}
                >
                  <option value="">All Compatible Types</option>
                  {compatibleBloodGroups.map(bg => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
                <small className="helper-text">Only showing blood types compatible with yours</small>
              </div>

              <div className="form-group">
                <label>Availability</label>
                <select 
                  value={filters.availability}
                  onChange={(e) => setFilters({...filters, availability: e.target.value})}
                >
                  <option value="">All Donors</option>
                  <option value="eligible">Eligible to Donate</option>
                  <option value="not-eligible">Not Currently Eligible</option>
                </select>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={handleResetFilters}>
                Reset
              </button>
              <button className="btn-primary" onClick={handleApplyFilters}>
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contact Modal */}
      {showContactModal && selectedDonor && (
        <div className="modal-overlay" onClick={() => setShowContactModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Contact Information</h2>
              <button className="close-btn" onClick={() => setShowContactModal(false)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-body">
              <div className="contact-info">
                <div className="contact-item">
                  <strong>Name:</strong>
                  <span>{selectedDonor.name}</span>
                </div>
                <div className="contact-item">
                  <strong>Blood Group:</strong>
                  <span className="blood-type">{selectedDonor.bloodGroup}</span>
                </div>
                <div className="contact-item">
                  <strong>District:</strong>
                  <span>{selectedDonor.district}</span>
                </div>
                {selectedDonor.phone && (
                  <div className="contact-item">
                    <Phone size={16} />
                    <a href={`tel:${selectedDonor.phone}`}>{selectedDonor.phone}</a>
                  </div>
                )}
                {selectedDonor.email && (
                  <div className="contact-item">
                    <Mail size={16} />
                    <a href={`mailto:${selectedDonor.email}`}>{selectedDonor.email}</a>
                  </div>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-primary" onClick={() => setShowContactModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Message Modal */}
      {showMessageModal && selectedDonor && (
        <div className="modal-overlay" onClick={() => setShowMessageModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Send Message to {selectedDonor.name}</h2>
              <button className="close-btn" onClick={() => setShowMessageModal(false)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label>Your Message</label>
                <textarea 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Hello, I need blood urgently. Can you help?"
                  rows="5"
                  disabled={sending}
                />
                <small className="helper-text">
                  The donor will be notified about your message
                </small>
              </div>
            </div>

            <div className="modal-footer">
              <button 
                className="btn-secondary" 
                onClick={() => setShowMessageModal(false)}
                disabled={sending}
              >
                Cancel
              </button>
              <button 
                className="btn-primary" 
                onClick={submitMessage}
                disabled={sending || !message.trim()}
              >
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style >{`
        .find-donors {
          max-width: 1000px;
          padding: 2rem;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1.5rem;
        }

        .page-header h1 {
          font-size: 1.5rem;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 0.5rem;
        }

        .subtitle {
          font-size: 0.875rem;
          color: #64748b;
        }

        .subtitle strong {
          color: #dc2626;
          font-weight: 600;
        }

        .header-actions {
          display: flex;
          gap: 1rem;
        }

        .filter-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: white;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          cursor: pointer;
          transition: background-color 0.2s;
          font-size: 0.875rem;
          color: #374151;
          position: relative;
        }

        .filter-btn:hover {
          background: #f9fafb;
        }

        .filter-badge {
          position: absolute;
          top: -8px;
          right: -8px;
          background: #dc2626;
          color: white;
          border-radius: 50%;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .error-message {
          background: #fee2e2;
          color: #dc2626;
          padding: 1rem;
          border-radius: 8px;
          text-align: center;
          margin-bottom: 1.5rem;
        }

        .donors-count {
          margin-bottom: 2rem;
        }

        .donors-count p {
          color: #64748b;
          font-size: 0.875rem;
        }

        .donors-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .no-donors {
          text-align: center;
          padding: 3rem;
          background: white;
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .no-donors-icon {
          color: #d1d5db;
          margin-bottom: 1rem;
        }

        .no-donors h3 {
          font-size: 1.125rem;
          font-weight: 600;
          color: #374151;
          margin-bottom: 0.5rem;
        }

        .no-donors p {
          color: #64748b;
          font-size: 0.875rem;
        }

        .donor-card {
          background: white;
          border-radius: 8px;
          padding: 1.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          display: flex;
          align-items: center;
          gap: 1.5rem;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .donor-card:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .donor-avatar {
          width: 48px;
          height: 48px;
          background: #fee2e2;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #dc2626;
          flex-shrink: 0;
        }

        .donor-info {
          flex: 1;
        }

        .donor-info h3 {
          font-size: 1.125rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
          color: #1f2937;
        }

        .donor-details {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }

        .donor-details span {
          font-size: 0.875rem;
          color: #64748b;
        }

        .blood-group {
          font-weight: 500;
        }

        .blood-group strong {
          color: #dc2626;
        }

        .eligible-badge {
          background: #dcfce7;
          color: #16a34a;
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 500;
          display: inline-block;
        }

        .not-eligible-badge {
          background: #fee2e2;
          color: #dc2626;
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 500;
          display: inline-block;
        }

        .donor-actions {
          display: flex;
          gap: 0.5rem;
          flex-shrink: 0;
        }

        .contact-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: #dc2626;
          color: white;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 6px;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .contact-btn:hover:not(.disabled) {
          background: #b91c1c;
        }

        .contact-btn.disabled {
          background: #9ca3af;
          cursor: not-allowed;
        }

        .message-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: white;
          color: #64748b;
          border: 1px solid #d1d5db;
          padding: 0.5rem 1rem;
          border-radius: 6px;
          font-size: 0.875rem;
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .message-btn:hover {
          background: #f9fafb;
        }

        .loading {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 200px;
          font-size: 1.125rem;
          color: #64748b;
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1rem;
        }

        .modal-content {
          background: white;
          border-radius: 12px;
          max-width: 500px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem;
          border-bottom: 1px solid #e5e7eb;
        }

        .modal-header h2 {
          font-size: 1.25rem;
          font-weight: 600;
          color: #1f2937;
        }

        .close-btn {
          background: none;
          border: none;
          color: #9ca3af;
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 6px;
          transition: background-color 0.2s;
        }

        .close-btn:hover {
          background: #f3f4f6;
          color: #6b7280;
        }

        .modal-body {
          padding: 1.5rem;
        }

        .modal-footer {
          display: flex;
          gap: 0.75rem;
          justify-content: flex-end;
          padding: 1.5rem;
          border-top: 1px solid #e5e7eb;
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-group:last-child {
          margin-bottom: 0;
        }

        .form-group label {
          display: block;
          font-size: 0.875rem;
          font-weight: 500;
          color: #374151;
          margin-bottom: 0.5rem;
        }

        .form-group select,
        .form-group textarea {
          width: 100%;
          padding: 0.625rem;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 0.875rem;
          color: #1f2937;
          transition: border-color 0.2s;
        }

        .form-group select:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: #dc2626;
          box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1);
        }

        .form-group textarea {
          resize: vertical;
          font-family: inherit;
        }

        .helper-text {
          display: block;
          font-size: 0.75rem;
          color: #9ca3af;
          margin-top: 0.25rem;
        }

        .contact-info {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .contact-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem;
          background: #f9fafb;
          border-radius: 6px;
        }

        .contact-item strong {
          color: #374151;
          min-width: 100px;
        }

        .contact-item span {
          color: #1f2937;
        }

        .contact-item .blood-type {
          color: #dc2626;
          font-weight: 600;
        }

        .contact-item a {
          color: #3b82f6;
          text-decoration: none;
        }

        .contact-item a:hover {
          text-decoration: underline;
        }

        .btn-primary {
          background: #dc2626;
          color: white;
          border: none;
          padding: 0.625rem 1.25rem;
          border-radius: 6px;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .btn-primary:hover:not(:disabled) {
          background: #b91c1c;
        }

        .btn-primary:disabled {
          background: #9ca3af;
          cursor: not-allowed;
        }

        .btn-secondary {
          background: white;
          color: #374151;
          border: 1px solid #d1d5db;
          padding: 0.625rem 1.25rem;
          border-radius: 6px;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .btn-secondary:hover:not(:disabled) {
          background: #f9fafb;
        }

        .btn-secondary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* Split-screen map and list grid */
        .find-donors-content {
          display: flex;
          gap: 2rem;
          margin-top: 1rem;
          min-height: 600px;
        }

        .donors-list-section {
          flex: 1.2;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .donors-map-section {
          flex: 1.5;
          position: sticky;
          top: 2rem;
          height: calc(100vh - 120px);
          min-height: 500px;
        }

        .map-wrapper {
          height: 100%;
          width: 100%;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 10px 30px -10px rgba(0,0,0,0.1);
          border: 1px solid rgba(226, 232, 240, 0.8);
        }

        .toggle-view-btn {
          display: none;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: white;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.875rem;
          color: #374151;
          transition: all 0.2s;
        }

        .toggle-view-btn.active {
          background: #dc2626;
          color: white;
          border-color: #dc2626;
        }

        /* Map Pin Styles */
        .donor-map-pin, .recipient-map-pin {
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }

        .pin-pulse {
          position: absolute;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(220, 38, 38, 0.4);
          animation: mapPinPulse 1.5s infinite ease-out;
          pointer-events: none;
        }

        .pin-pulse.blue {
          background: rgba(37, 99, 235, 0.4);
        }

        @keyframes mapPinPulse {
          0% { transform: scale(0.5); opacity: 1; }
          100% { transform: scale(2); opacity: 0; }
        }

        .map-popup h4 {
          margin: 0 0 5px 0;
          font-size: 14px;
          font-weight: 700;
          color: #1e293b;
        }

        .map-popup p {
          margin: 0 0 3px 0;
          font-size: 12px;
          color: #475569;
        }

        .status-eligible {
          display: inline-block;
          font-size: 10px;
          font-weight: 600;
          color: #16a34a;
          background: #dcfce7;
          padding: 2px 6px;
          border-radius: 4px;
          margin-top: 4px;
        }

        .status-ineligible {
          display: inline-block;
          font-size: 10px;
          font-weight: 600;
          color: #dc2626;
          background: #fee2e2;
          padding: 2px 6px;
          border-radius: 4px;
          margin-top: 4px;
        }

        @media (max-width: 768px) {
          .toggle-view-btn {
            display: flex;
          }

          .find-donors-content {
            flex-direction: column;
            min-height: auto;
          }

          .donors-list-section, .donors-map-section {
            display: none;
            width: 100%;
          }

          .donors-list-section.visible {
            display: flex;
          }

          .donors-map-section.visible {
            display: flex;
            height: 500px;
            position: relative;
            top: 0;
          }

          .find-donors {
            padding: 1rem;
          }

          .page-header {
            flex-direction: column;
            gap: 1rem;
            align-items: flex-start;
          }

          .header-actions {
            align-self: stretch;
            display: flex;
            justify-content: space-between;
            gap: 0.5rem;
          }

          .header-actions button {
            flex: 1;
            justify-content: center;
          }

          .filter-btn {
            width: auto;
          }

          .donor-card {
            flex-direction: column;
            text-align: center;
            gap: 1rem;
          }

          .donor-details {
            grid-template-columns: 1fr;
            text-align: left;
          }

          .donor-actions {
            flex-direction: column;
            align-self: stretch;
          }

          .donor-actions button {
            width: 100%;
            justify-content: center;
          }

          .modal-content {
            margin: 1rem;
          }

          .modal-footer {
            flex-direction: column-reverse;
          }

          .modal-footer button {
            width: 100%;
          }

          .contact-item {
            flex-direction: column;
            align-items: flex-start;
            text-align: left;
          }

          .contact-item strong {
            min-width: auto;
          }
        }
      `}</style>
    </div>
  );
};

export default RecipientFindDonor;
import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Users, Eye, Edit, Plus, X, CheckCircle, XCircle } from 'lucide-react';
import { organizationService } from '../../services/organizationService';
import { useUser } from '../../context/UserContext';

const OrganizationEvents = () => {
  const { user } = useUser();
  const userId = user?.userId;
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showDetailsPopup, setShowDetailsPopup] = useState(false);
  const [showManagePopup, setShowManagePopup] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [registeredDonors, setRegisteredDonors] = useState([]);
  const [loadingDonors, setLoadingDonors] = useState(false);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (!userId) {
        throw new Error('User not authenticated');
      }
      
      const data = await organizationService.getEvents(userId);
      setEvents(data.events || []);
    } catch (err) {
      console.error('Error fetching events:', err);
      setError(err.response?.data?.message || err.message || 'Failed to load events.');
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchEvents();
    }
  }, [userId]);

const fetchRegisteredDonors = async (eventId) => {
    setLoadingDonors(true);
    try {
      const data = await organizationService.getEventRegistrations(eventId);
      setRegisteredDonors(data.registrations || []);
    } catch (err) {
      console.error('Error fetching donors:', err);
      alert('Failed to load registered donors');
      setRegisteredDonors([]);
    } finally {
      setLoadingDonors(false);
    }
  };


  const handleViewDetails = (event) => {
    setSelectedEvent(event);
    setShowDetailsPopup(true);
  };

  const handleManageEvent = async (event) => {
    setSelectedEvent(event);
    await fetchRegisteredDonors(event.id);
    setShowManagePopup(true);
  };

const handleAcceptDonor = async (donorId) => {

  try {

    await organizationService.acceptDonor(selectedEvent.id, donorId);

    

    setRegisteredDonors(prev =>

      prev.map(donor =>

        donor.id === donorId ? { ...donor, status: 'accepted' } : donor

      )

    );

  } catch (err) {

    console.error('Error accepting donor:', err);

    alert('Failed to accept donor');

  }

};

const handleDeclineDonor = async (donorId) => {

  try {

    await organizationService.declineDonor(selectedEvent.id, donorId);

    

    setRegisteredDonors(prev => prev.filter(donor => donor.id !== donorId));

  } catch (err) {

    console.error('Error declining donor:', err);

    alert('Failed to decline donor');

  }

};

const handleAcceptAll = async () => {

  try {

    await organizationService.acceptAllDonors(selectedEvent.id);

    

    setRegisteredDonors(prev =>

      prev.map(donor => ({ ...donor, status: 'accepted' }))

    );

  } catch (err) {

    console.error('Error accepting all donors:', err);

    alert('Failed to accept all donors');

  }

};

const handleDeclineAll = async () => {

  if (!window.confirm('Are you sure you want to decline all donors?')) return;

  

  try {

    await organizationService.declineAllDonors(selectedEvent.id);

    

    setRegisteredDonors([]);

  } catch (err) {

    console.error('Error declining all donors:', err);

    alert('Failed to decline all donors');

  }

};





    const handleCompleteEvent = async () => {
    const acceptedCount = registeredDonors.filter(d => d.status === 'accepted').length;
    if (acceptedCount === 0) {
  alert('Please accept at least one donor before completing the event.');
  return;
}


   if (!window.confirm(`Complete event with ${acceptedCount} accepted donors? This action cannot be undone.`)) {
      return;
    }

    try {
      const result = await organizationService.completeEvent(selectedEvent.id);
      
      alert(`Event completed successfully! ${result.actualDonors} donations recorded.`);
      setShowManagePopup(false);
      fetchEvents();
    } catch (err) {
      console.error('Error completing event:', err);
      alert(err.response?.data?.message || 'Failed to complete event');
    }
  };

    const handleCancelEvent = async () => {
    const reason = window.prompt('Please provide a reason for cancelling this event:');
    if (!reason || reason.trim() === '') return;

    try {
      await organizationService.cancelEvent(selectedEvent.id, { reason });
      
      alert('Event cancelled successfully');
      setShowManagePopup(false);
      fetchEvents();
    } catch (err) {
      console.error('Error cancelling event:', err);
      alert(err.response?.data?.message || 'Failed to cancel  event');
    }
  };

const filteredEvents = events.filter(event => {
  const statusLower = event.status.toLowerCase();
  
  // First, exclude completed and cancelled events from ALL filters
  if (statusLower === 'completed' || statusLower === 'cancelled' || statusLower === 'rejected') {
    return false;
  }
  
  // Then apply specific filters
  if (filter === 'approved') return statusLower === 'approved';
  if (filter === 'submitted') return statusLower === 'submitted';
  return true; // 'all' filter shows approved, submitted, rejected only
});

  const getStatusBadgeStyle = (status) => {
    const baseStyle = {
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: '500',
      display: 'inline-block'
    };

    switch (status.toLowerCase()) {
      case 'approved':
        return { ...baseStyle, backgroundColor: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0' };
      case 'submitted':
        return { ...baseStyle, backgroundColor: '#fef3c7', color: '#92400e', border: '1px solid #fed7aa' };
      case 'completed':
        return { ...baseStyle, backgroundColor: '#e0f2fe', color: '#0c4a6e', border: '1px solid #bae6fd' };
      case 'rejected':
        return { ...baseStyle, backgroundColor: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca' };
      case 'cancelled':
       return { ...baseStyle, backgroundColor: '#f3f4f6', color: '#374151', border: '1px solid #d1d5db' };
        default:
        return baseStyle;
    }
  };

  const CreateEventForm = () => {
    const [formData, setFormData] = useState({
      title: '', description: '', date: '', startTime: '', endTime: '',
      location: '', district: '', expectedDonors: '', requirements: '',
      contactPerson: '', contactPhone: '', contactEmail: ''
    });
    const [submitting, setSubmitting] = useState(false);

    const sriLankanDistricts = [
      'Ampara', 'Anuradhapura', 'Badulla', 'Batticaloa', 'Colombo', 'Galle', 'Gampaha',
      'Hambantota', 'Jaffna', 'Kalutara', 'Kandy', 'Kegalle', 'Kilinochchi', 'Kurunegala',
      'Mannar', 'Matale', 'Matara', 'Monaragala', 'Mullaitivu', 'Nuwara Eliya', 'Polonnaruwa',
      'Puttalam', 'Ratnapura', 'Trincomalee', 'Vavuniya'
    ];

    const handleChange = (e) => {
      const { name, value } = e.target;
      setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
  e.preventDefault();
  if (submitting) return;
  
  try {
    setSubmitting(true);
    const eventData = {
      ...formData,
      organizerId: userId,
      expectedDonors: formData.expectedDonors ? parseInt(formData.expectedDonors) : 0
    };
    
    console.log('Sending event data:', eventData); 
    console.log('userId:', userId); 
    
    await organizationService.createEvent(eventData);
    alert('Event created successfully! It will be reviewed by administrators.');
    setShowCreateForm(false);
    fetchEvents();
  } catch (err) {
    console.error('Error creating event:', err);
    console.error('Error response:', err.response?.data); 
    alert(err.response?.data?.message || 'Failed to create event. Please try again.');
  } finally {
    setSubmitting(false);
  }
};

    const formStyles = {
      overlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000
      },
      modal: {
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '24px',
        maxWidth: '600px',
        width: '90%',
        maxHeight: '90vh',
        overflowY: 'auto'
      },
      title: {
        fontSize: '20px',
        fontWeight: '600',
        marginBottom: '20px',
        color: '#111827'
      },
      formContainer: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      },
      formGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '4px'
      },
      label: {
        fontSize: '14px',
        fontWeight: '500',
        color: '#374151'
      },
      input: {
        padding: '8px 12px',
        border: '1px solid #d1d5db',
        borderRadius: '6px',
        fontSize: '14px'
      },
      textarea: {
        padding: '8px 12px',
        border: '1px solid #d1d5db',
        borderRadius: '6px',
        fontSize: '14px',
        minHeight: '80px',
        resize: 'vertical'
      },
      select: {
        padding: '8px 12px',
        border: '1px solid #d1d5db',
        borderRadius: '6px',
        fontSize: '14px',
        backgroundColor: 'white',
        cursor: 'pointer'
      },
      timeGroup: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '12px'
      },
      buttonGroup: {
        display: 'flex',
        gap: '12px',
        justifyContent: 'flex-end',
        marginTop: '20px'
      },
      cancelButton: {
        padding: '8px 16px',
        border: '1px solid #d1d5db',
        borderRadius: '6px',
        backgroundColor: 'white',
        cursor: 'pointer',
        fontSize: '14px'
      },
      submitButton: {
        padding: '8px 16px',
        border: 'none',
        borderRadius: '6px',
        backgroundColor: '#dc2626',
        color: 'white',
        cursor: submitting ? 'not-allowed' : 'pointer',
        fontSize: '14px',
        fontWeight: '500',
        opacity: submitting ? 0.6 : 1
      }
    };

    return (
      <div style={formStyles.overlay} onClick={() => !submitting && setShowCreateForm(false)}>
        <div style={formStyles.modal} onClick={(e) => e.stopPropagation()}>
          <h2 style={formStyles.title}>Create New Event</h2>
          <form onSubmit={handleSubmit}>
            <div style={formStyles.formContainer}>
              <div style={formStyles.formGroup}>
                <label style={formStyles.label}>Event Title*</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  style={formStyles.input}
                  required
                  disabled={submitting}
                />
              </div>
              
              <div style={formStyles.formGroup}>
                <label style={formStyles.label}>Description*</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  style={formStyles.textarea}
                  required
                  disabled={submitting}
                />
              </div>

              <div style={formStyles.formGroup}>
                <label style={formStyles.label}>Date*</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  style={formStyles.input}
                  required
                  disabled={submitting}
                />
              </div>

              <div style={formStyles.timeGroup}>
                <div style={formStyles.formGroup}>
                  <label style={formStyles.label}>Start Time*</label>
                  <input
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                    style={formStyles.input}
                    required
                    disabled={submitting}
                  />
                </div>
                <div style={formStyles.formGroup}>
                  <label style={formStyles.label}>End Time*</label>
                  <input
                    type="time"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleChange}
                    style={formStyles.input}
                    required
                    disabled={submitting}
                  />
                </div>
              </div>

              <div style={formStyles.formGroup}>
                <label style={formStyles.label}>Location*</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  style={formStyles.input}
                  placeholder="Specific venue address"
                  required
                  disabled={submitting}
                />
              </div>

              <div style={formStyles.formGroup}>
                <label style={formStyles.label}>District*</label>
                <select
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  style={formStyles.select}
                  required
                  disabled={submitting}
                >
                  <option value="">Select District</option>
                  {sriLankanDistricts.map(district => (
                    <option key={district} value={district}>{district}</option>
                  ))}
                </select>
              </div>

              <div style={formStyles.formGroup}>
                <label style={formStyles.label}>Expected Donors</label>
                <input
                  type="number"
                  name="expectedDonors"
                  value={formData.expectedDonors}
                  onChange={handleChange}
                  style={formStyles.input}
                  min="1"
                  disabled={submitting}
                />
              </div>

              <div style={formStyles.formGroup}>
                <label style={formStyles.label}>Special Requirements</label>
                <textarea
                  name="requirements"
                  value={formData.requirements}
                  onChange={handleChange}
                  style={formStyles.textarea}
                  placeholder="Any special requirements or notes..."
                  disabled={submitting}
                />
              </div>

              <div style={formStyles.formGroup}>
                <label style={formStyles.label}>Contact Person*</label>
                <input
                  type="text"
                  name="contactPerson"
                  value={formData.contactPerson}
                  onChange={handleChange}
                  style={formStyles.input}
                  required
                  disabled={submitting}
                />
              </div>

              <div style={formStyles.formGroup}>
                <label style={formStyles.label}>Contact Phone*</label>
                <input
                  type="tel"
                  name="contactPhone"
                  value={formData.contactPhone}
                  onChange={handleChange}
                  style={formStyles.input}
                  required
                  disabled={submitting}
                />
              </div>

              <div style={formStyles.formGroup}>
                <label style={formStyles.label}>Contact Email*</label>
                <input
                  type="email"
                  name="contactEmail"
                  value={formData.contactEmail}
                  onChange={handleChange}
                  style={formStyles.input}
                  required
                  disabled={submitting}
                />
              </div>

              <div style={formStyles.buttonGroup}>
                <button
                  type="button"
                  style={formStyles.cancelButton}
                  onClick={() => setShowCreateForm(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  style={formStyles.submitButton}
                  disabled={submitting}
                >
                  {submitting ? 'Creating...' : 'Create Event'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // View Details Popup Component
  const ViewDetailsPopup = () => {
    if (!showDetailsPopup || !selectedEvent) return null;

    return (
      <div style={popupStyles.overlay} onClick={() => setShowDetailsPopup(false)}>
        <div style={popupStyles.modal} onClick={(e) => e.stopPropagation()}>
          <div style={popupStyles.header}>
            <h2 style={popupStyles.title}>Event Details</h2>
            <button style={popupStyles.closeBtn} onClick={() => setShowDetailsPopup(false)}>
              <X size={24} />
            </button>
          </div>
          
          <div style={popupStyles.content}>
            <div style={popupStyles.detailGrid}>
              <div style={popupStyles.detailItem}>
                <label>Event Title</label>
                <span>{selectedEvent.title}</span>
              </div>
              <div style={popupStyles.detailItem}>
                <label>Status</label>
                <span style={getStatusBadgeStyle(selectedEvent.status)}>{selectedEvent.status}</span>
              </div>
              <div style={{...popupStyles.detailItem, gridColumn: '1 / -1'}}>
                <label>Description</label>
                <span>{selectedEvent.description}</span>
              </div>
              <div style={popupStyles.detailItem}>
                <label>Date</label>
                <span>{selectedEvent.date}</span>
              </div>
              <div style={popupStyles.detailItem}>
                <label>Time</label>
                <span>{selectedEvent.time}</span>
              </div>
              <div style={{...popupStyles.detailItem, gridColumn: '1 / -1'}}>
                <label>Location</label>
                <span>{selectedEvent.location}</span>
              </div>
              <div style={popupStyles.detailItem}>
                <label>Expected Donors</label>
                <span>{selectedEvent.expectedDonors}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Manage Event Popup Component
  const ManageEventPopup = () => {
    if (!showManagePopup || !selectedEvent) return null;
    const isEventCompleted = selectedEvent.status.toLowerCase() === 'completed';
    const isEventCancelled = selectedEvent.status.toLowerCase() === 'cancelled';
    const canManage = !isEventCompleted && !isEventCancelled;
    
    return (
      <div style={popupStyles.overlay} onClick={() => setShowManagePopup(false)}>
        <div style={{...popupStyles.modal, maxWidth: '900px'}} onClick={(e) => e.stopPropagation()}>
          <div style={popupStyles.header}>
            <h2 style={popupStyles.title}>Manage Event - {selectedEvent.title}</h2>
            <button style={popupStyles.closeBtn} onClick={() => setShowManagePopup(false)}>
              <X size={24} />
            </button>
          </div>
          
          <div style={popupStyles.content}>
            {/* Event Actions */}
            {canManage && (
  <div style={manageStyles.actionBar}>
    <button style={manageStyles.completeBtn} onClick={handleCompleteEvent}>
      <CheckCircle size={16} />
      Complete Event
    </button>
    <button style={manageStyles.cancelBtn} onClick={handleCancelEvent}>
      <XCircle size={16} />
      Cancel Event
    </button>
  </div>
)}

{(isEventCompleted || isEventCancelled) && (
  <div style={{
    padding: '12px',
    backgroundColor: '#f3f4f6',
    borderRadius: '8px',
    marginBottom: '20px',
    textAlign: 'center',
    color: '#6b7280',
    fontSize: '14px',
    fontWeight: '500'
  }}>
    This event has been {isEventCompleted ? 'completed' : 'cancelled'} and cannot be modified.
  </div>
)}

            {(isEventCompleted || isEventCancelled) && (
                <div style={{
                  padding: '12px',
                  backgroundColor: '#f3f4f6',
                  borderRadius: '8px',
                  marginBottom: '20px',
                  textAlign: 'center',
                  color: '#6b7280',
                  fontSize: '14px',
                  fontWeight: '500'
                }}>
                  This event has been {isEventCompleted ? 'completed' : 'cancelled'} and cannot be modified.
                </div>
              )}

            {/* Donor Management Section */}
            <div style={manageStyles.donorSection}>
              <div style={manageStyles.donorHeader}>
                <h3 style={manageStyles.donorTitle}>
                  Registered Donors ({registeredDonors.length})
                </h3>
{canManage && registeredDonors.length > 0 && (
  <div style={manageStyles.bulkActions}>
    <button style={manageStyles.acceptAllBtn} onClick={handleAcceptAll}>
      Accept All
    </button>
    <button style={manageStyles.declineAllBtn} onClick={handleDeclineAll}>
      Decline All
    </button>
  </div>
)}
              </div>

              {loadingDonors ? (
                <div style={manageStyles.loading}>Loading donors...</div>
              ) : registeredDonors.length === 0 ? (
                <div style={manageStyles.noDonors}>No donors registered yet</div>
              ) : (
                <div style={manageStyles.donorList}>
                  {registeredDonors.map(donor => (
                    <div key={donor.id} style={manageStyles.donorRow}>
                      <div style={manageStyles.donorInfo}>
                        <div style={manageStyles.donorName}>{donor.name}</div>
                        <div style={manageStyles.donorDetails}>
                          {donor.bloodGroup} • {donor.phone} • {donor.email}
                        </div>
                      </div>
                      <div style={manageStyles.donorActions}>
                        {donor.status === 'accepted' || !canManage ? (
  <span style={manageStyles.acceptedBadge}>✓ Accepted</span>
) : (
                          <>
                            <button
                              style={manageStyles.acceptBtn}
                              onClick={() => handleAcceptDonor(donor.id)}
                            >
                              <CheckCircle size={14} />
                              Accept
                            </button>
                            <button
                              style={manageStyles.declineBtn}
                              onClick={() => handleDeclineDonor(donor.id)}
                            >
                              <XCircle size={14} />
                              Decline
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const popupStyles = {
    overlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    },
    modal: {
      backgroundColor: 'white',
      borderRadius: '12px',
      maxWidth: '600px',
      width: '100%',
      maxHeight: '90vh',
      overflow: 'hidden',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '20px 24px',
      borderBottom: '1px solid #e5e7eb'
    },
    title: {
      fontSize: '20px',
      fontWeight: '600',
      color: '#111827',
      margin: 0
    },
    closeBtn: {
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      color: '#6b7280',
      padding: '4px'
    },
    content: {
      padding: '24px',
      overflowY: 'auto',
      maxHeight: 'calc(90vh - 80px)'
    },
    detailGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '20px'
    },
    detailItem: {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px'
    }
  };

  const manageStyles = {
    actionBar: {
      display: 'flex',
      gap: '12px',
      marginBottom: '24px',
      paddingBottom: '20px',
      borderBottom: '2px solid #e5e7eb'
    },
    completeBtn: {
      flex: 1,
      padding: '12px',
      backgroundColor: '#10b981',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px'
    },
    cancelBtn: {
      flex: 1,
      padding: '12px',
      backgroundColor: '#ef4444',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px'
    },
    donorSection: {
      marginTop: '20px'
    },
    donorHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '16px'
    },
    donorTitle: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#111827',
      margin: 0
    },
    bulkActions: {
      display: 'flex',
      gap: '8px'
    },
    acceptAllBtn: {
      padding: '6px 12px',
      backgroundColor: '#dcfce7',
      color: '#166534',
      border: '1px solid #bbf7d0',
      borderRadius: '6px',
      fontSize: '12px',
      fontWeight: '500',
      cursor: 'pointer'
    },
    declineAllBtn: {
      padding: '6px 12px',
      backgroundColor: '#fee2e2',
      color: '#dc2626',
      border: '1px solid #fecaca',
      borderRadius: '6px',
      fontSize: '12px',
      fontWeight: '500',
      cursor: 'pointer'
    },
    donorList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '12px'
    },
    donorRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '16px',
      backgroundColor: '#f9fafb',
      borderRadius: '8px',
      border: '1px solid #e5e7eb'
    },
    donorInfo: {
      flex: 1
    },
    donorName: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#111827',
      marginBottom: '4px'
    },
    donorDetails: {
      fontSize: '12px',
      color: '#6b7280'
    },
    donorActions: {
      display: 'flex',
      gap: '8px'
    },
    acceptBtn: {
      padding: '6px 12px',
      backgroundColor: '#10b981',
      color: 'white',
      border: 'none',
      borderRadius: '6px',
      fontSize: '12px',
      fontWeight: '500',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '4px'
    },
    declineBtn: {
      padding: '6px 12px',
      backgroundColor: '#ef4444',
      color: 'white',
      border: 'none',
      borderRadius: '6px',
      fontSize: '12px',
      fontWeight: '500',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '4px'
    },
    acceptedBadge: {
      padding: '6px 12px',
      backgroundColor: '#dcfce7',
      color: '#166534',
      borderRadius: '6px',
      fontSize: '12px',
      fontWeight: '500'
    },
    loading: {
      textAlign: 'center',
      padding: '40px',
      color: '#6b7280'
    },
    noDonors: {
      textAlign: 'center',
      padding: '40px',
      color: '#6b7280',
      fontStyle: 'italic'
    }
  };

  // Main component styles and render remain the same as before...
  // I'll include the essential render code here

  const styles = {
    container: {
      minHeight: '100vh',
      backgroundColor: '#f9fafb',
      padding: '24px'
    },
    maxWidth: {
      maxWidth: '1200px',
      margin: '0 auto'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '24px',
      flexWrap: 'wrap',
      gap: '16px'
    },
    title: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#111827',
      marginBottom: '8px'
    },
    subtitle: {
      fontSize: '14px',
      color: '#6b7280'
    },
    createButton: {
      backgroundColor: '#dc2626',
      color: 'white',
      border: 'none',
      padding: '10px 16px',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    filtersContainer: {
      display: 'flex',
      gap: '8px',
      marginBottom: '24px',
      flexWrap: 'wrap'
    },
    filterButton: {
      padding: '8px 16px',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      backgroundColor: 'white',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500'
    },
    activeFilter: {
      backgroundColor: '#dc2626',
      color: 'white',
      borderColor: '#dc2626'
    },
    eventsGrid: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    },
    eventCard: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
      border: '1px solid #e5e7eb',
      padding: '24px'
    },
    eventHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '12px',
      gap: '12px'
    },
    eventTitle: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#111827',
      marginBottom: '8px'
    },
    eventDescription: {
      fontSize: '14px',
      color: '#6b7280',
      marginBottom: '16px',
      lineHeight: '1.5'
    },
    eventDetails: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '12px',
      marginBottom: '20px'
    },
    detailItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '14px',
      color: '#4b5563'
    },
    actionButtons: {
      display: 'flex',
      gap: '12px',
      justifyContent: 'flex-end',
      flexWrap: 'wrap'
    },
    viewButton: {
      backgroundColor: 'transparent',
      color: '#6b7280',
      border: '1px solid #d1d5db',
      padding: '8px 16px',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    manageButton: {
      backgroundColor: '#dc2626',
      color: 'white',
      border: 'none',
      padding: '8px 16px',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    icon: {
      width: '16px',
      height: '16px',
      flexShrink: 0
    },
    noResults: {
      textAlign: 'center',
      padding: '40px',
      color: '#6b7280',
      fontSize: '16px'
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.maxWidth}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
            Loading events...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.maxWidth}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>My Events</h1>
            <p style={styles.subtitle}>Manage your organization's blood donation events</p>
          </div>
          <button style={styles.createButton} onClick={() => setShowCreateForm(true)}>
            <Plus size={16} />
            Create Event
          </button>
        </div>

        <div style={styles.filtersContainer}>
         {['all', 'approved', 'submitted' ].map(f => (
            <button
              key={f}
              style={{...styles.filterButton, ...(filter === f ? styles.activeFilter : {})}}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)} Events
            </button>
          ))}
        </div>

        <div style={styles.eventsGrid}>
          {filteredEvents.length === 0 ? (
            <div style={styles.noResults}>No events found matching your criteria.</div>
          ) : (
            filteredEvents.map((event) => (
              <div key={event.id} style={styles.eventCard}>
                <div style={styles.eventHeader}>
                  <div>
                    <h3 style={styles.eventTitle}>{event.title}</h3>
                    <span style={getStatusBadgeStyle(event.status)}>{event.status}</span>
                  </div>
                </div>
                <p style={styles.eventDescription}>{event.description}</p>
                <div style={styles.eventDetails}>
                  <div style={styles.detailItem}>
                    <Calendar style={styles.icon} />
                    <span>{event.date} • {event.time}</span>
                  </div>
                  <div style={styles.detailItem}>
                    <MapPin style={styles.icon} />
                    <span>{event.location}</span>
                  </div>
                  <div style={styles.detailItem}>
                    <Users style={styles.icon} />
                    <span>Expected: {event.expectedDonors} donors</span>
                  </div>
                </div>
                <div style={styles.actionButtons}>
                  <button style={styles.viewButton} onClick={() => handleViewDetails(event)}>
                    <Eye style={styles.icon} />
                    View Details
                  </button>
                  <button style={styles.manageButton} onClick={() => handleManageEvent(event)}>
                    <Edit style={styles.icon} />
                    Manage Event
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <ViewDetailsPopup />
      <ManageEventPopup />
      {showCreateForm && <CreateEventForm />}
    </div>
  );
};

export default OrganizationEvents;
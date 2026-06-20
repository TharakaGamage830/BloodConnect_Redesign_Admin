import React, { useState, useEffect } from 'react';
import { Eye, Calendar, CheckCircle, Users, X } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { toast } from 'react-toastify';


const PopupView = ({ 
  isOpen, 
  onClose, 
  title, 
  event, 
  onApprove, 
  onReject,
}) => {
  const [rejectionNote, setRejectionNote] = useState('');
  const [approvalNote, setApprovalNote] = useState('');
  const [showRejectionInput, setShowRejectionInput] = useState(false);
  const [processing, setProcessing] = useState(false);

  if (!isOpen || !event) return null;
  
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !processing) {
      onClose();
    }
  };

  const handleApprove = async () => {
    setProcessing(true);
    await onApprove(event._id, approvalNote);
    setProcessing(false);
  };

  const handleReject = async () => {
    if (!rejectionNote.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }
    setProcessing(true);
    await onReject(event._id, rejectionNote);
    setProcessing(false);
  };

  const popupStyles = {
    overlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '1rem'
    },
    modal: {
      background: 'white',
      borderRadius: '12px',
      width: 'calc(100% - 2rem)',
      maxWidth: '700px',
      maxHeight: '90vh',
      overflow: 'hidden',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1.5rem 2rem',
      borderBottom: '1px solid #e5e7eb',
      background: '#fafafa'
    },
    headerTitle: {
      fontSize: '1.25rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0
    },
    closeButton: {
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      color: '#6b7280',
      padding: '0.5rem'
    },
    content: {
      padding: '2rem',
      overflowY: 'auto',
      maxHeight: '60vh'
    },
    detailsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '1.5rem',
      marginBottom: '1.5rem'
    },
    detailItem: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5rem'
    },
    label: {
      fontSize: '0.875rem',
      fontWeight: '500',
      color: '#6b7280'
    },
    value: {
      fontSize: '0.875rem',
      color: '#1f2937',
      lineHeight: '1.5'
    },
    noteSection: {
      marginTop: '1.5rem'
    },
    textarea: {
      width: '100%',
      padding: '0.75rem',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '0.875rem',
      minHeight: '80px',
      resize: 'vertical',
      fontFamily: 'inherit'
    },
    actions: {
      display: 'flex',
      gap: '1rem',
      padding: '1.5rem 2rem',
      borderTop: '1px solid #e5e7eb',
      background: '#fafafa'
    },
    approveButton: {
      flex: 1,
      padding: '0.75rem 1.5rem',
      borderRadius: '8px',
      fontSize: '0.875rem',
      fontWeight: '500',
      cursor: 'pointer',
      border: 'none',
      background: '#10b981',
      color: 'white',
      transition: 'all 0.2s'
    },
    rejectButton: {
      flex: 1,
      padding: '0.75rem 1.5rem',
      borderRadius: '8px',
      fontSize: '0.875rem',
      fontWeight: '500',
      cursor: 'pointer',
      border: 'none',
      background: '#ef4444',
      color: 'white',
      transition: 'all 0.2s'
    },
    cancelButton: {
      flex: 1,
      padding: '0.75rem 1.5rem',
      borderRadius: '8px',
      fontSize: '0.875rem',
      fontWeight: '500',
      cursor: 'pointer',
      border: '1px solid #d1d5db',
      background: 'white',
      color: '#374151',
      transition: 'all 0.2s'
    }
    
  };

  return (
    <div style={popupStyles.overlay} onClick={handleBackdropClick}>
      <div style={popupStyles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={popupStyles.header}>
          <h2 style={popupStyles.headerTitle}>{title}</h2>
          <button style={popupStyles.closeButton} onClick={onClose} disabled={processing}>
            <X size={24} />
          </button>
        </div>
        
        <div style={popupStyles.content}>
          <div style={popupStyles.detailsGrid}>
            <div style={popupStyles.detailItem}>
              <label style={popupStyles.label}>Event Title</label>
              <span style={popupStyles.value}>{event.title}</span>
            </div>
            <div style={popupStyles.detailItem}>
              <label style={popupStyles.label}>Organizer</label>
              <span style={popupStyles.value}>{event.organizerId?.name || 'Unknown'}</span>
            </div>
            <div style={popupStyles.detailItem}>
              <label style={popupStyles.label}>Contact Email</label>
              <span style={popupStyles.value}>{event.contactEmail}</span>
            </div>
            <div style={popupStyles.detailItem}>
              <label style={popupStyles.label}>Contact Phone</label>
              <span style={popupStyles.value}>{event.contactPhone}</span>
            </div>
            <div style={popupStyles.detailItem}>
              <label style={popupStyles.label}>Contact Person</label>
              <span style={popupStyles.value}>{event.contactPerson}</span>
            </div>
            <div style={popupStyles.detailItem}>
              <label style={popupStyles.label}>Expected Donors</label>
              <span style={popupStyles.value}>{event.expectedDonors}</span>
            </div>
            <div style={popupStyles.detailItem}>
              <label style={popupStyles.label}>Date</label>
              <span style={popupStyles.value}>{new Date(event.date).toLocaleDateString()}</span>
            </div>
            <div style={popupStyles.detailItem}>
              <label style={popupStyles.label}>Time</label>
              <span style={popupStyles.value}>{event.startTime} - {event.endTime}</span>
            </div>
            <div style={popupStyles.detailItem}>
              <label style={popupStyles.label}>District</label>
              <span style={popupStyles.value}>{event.district}</span>
            </div>
            <div style={popupStyles.detailItem}>
              <label style={popupStyles.label}>Submitted Date</label>
              <span style={popupStyles.value}>{new Date(event.submittedDate).toLocaleDateString()}</span>
            </div>
            <div style={{...popupStyles.detailItem, gridColumn: '1 / -1'}}>
              <label style={popupStyles.label}>Location</label>
              <span style={popupStyles.value}>{event.location}</span>
            </div>
            <div style={{...popupStyles.detailItem, gridColumn: '1 / -1'}}>
              <label style={popupStyles.label}>Description</label>
              <span style={popupStyles.value}>{event.description}</span>
            </div>
            {event.requirements && (
              <div style={{...popupStyles.detailItem, gridColumn: '1 / -1'}}>
                <label style={popupStyles.label}>Special Requirements</label>
                <span style={popupStyles.value}>{event.requirements}</span>
              </div>
            )}
          </div>

          {!showRejectionInput && (
            <div style={popupStyles.noteSection}>
              <label style={popupStyles.label}>Approval Note (Optional)</label>
              <textarea
                style={popupStyles.textarea}
                value={approvalNote}
                onChange={(e) => setApprovalNote(e.target.value)}
                placeholder="Add a note for the organizer..."
                disabled={processing}
              />
            </div>
          )}

          {showRejectionInput && (
            <div style={popupStyles.noteSection}>
              <label style={popupStyles.label}>Rejection Reason (Required)*</label>
              <textarea
                style={popupStyles.textarea}
                value={rejectionNote}
                onChange={(e) => setRejectionNote(e.target.value)}
                placeholder="Provide a reason for rejection..."
                disabled={processing}
                required
              />
            </div>
          )}
        </div>
        
        <div style={popupStyles.actions}>
          {!showRejectionInput ? (
            <>
              <button 
                style={popupStyles.approveButton} 
                onClick={handleApprove}
                disabled={processing}
              >
                {processing ? 'Processing...' : 'Approve Event'}
              </button>
              <button 
                style={popupStyles.rejectButton} 
                onClick={() => setShowRejectionInput(true)}
                disabled={processing}
              >
                Reject Event
              </button>
            </>
          ) : (
            <>
              <button 
                style={popupStyles.cancelButton} 
                onClick={() => {
                  setShowRejectionInput(false);
                  setRejectionNote('');
                }}
                disabled={processing}
              >
                Cancel
              </button>
              <button 
                style={popupStyles.rejectButton} 
                onClick={handleReject}
                disabled={processing}
              >
                {processing ? 'Processing...' : 'Confirm Rejection'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const AdminEventManagement = () => {
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({
    pendingEvents: 0,
    approvedEvents: 0,
    activeOrganizations: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showEventPopup, setShowEventPopup] = useState(false);

  const fetchEventData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [eventsData, statsData] = await Promise.all([
        adminService.getPendingEvents(),
        adminService.getEventStats()
      ]);

      setEvents(eventsData.events || []);
      setStats(statsData);
    } catch (err) {
      console.error('Error fetching event data:', err);
      setError(err.response?.data?.message || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventData();
  }, []);

  const handleViewEvent = (event) => {
    setSelectedEvent(event);
    setShowEventPopup(true);
  };

  const handleApproveEvent = async (eventId, note) => {
    try {
      await adminService.approveEvent(eventId, note);
      setEvents(events.filter(event => event._id !== eventId));
      setStats(prev => ({
        ...prev,
        pendingEvents: prev.pendingEvents - 1,
        approvedEvents: prev.approvedEvents + 1
      }));
      setShowEventPopup(false);
      toast.success('Event approved successfully!');
    } catch (err) {
      console.error('Error approving event:', err);
      toast.error(err.response?.data?.message || 'Failed to approve event');
    }
  };

  const handleRejectEvent = async (eventId, note) => {
    try {
      await adminService.rejectEvent(eventId, note);
      setEvents(events.filter(event => event._id !== eventId));
      setStats(prev => ({
        ...prev,
        pendingEvents: prev.pendingEvents - 1
      }));
      setShowEventPopup(false);
      toast.success('Event rejected successfully!');
    } catch (err) {
      console.error('Error rejecting event:', err);
      toast.error(err.response?.data?.message || 'Failed to reject event');
    }
  };

  const styles = {
    container: {
      padding: 'clamp(1rem, 5vw, 2rem)',
      maxWidth: '1400px',
      margin: '0 auto',
      minHeight: '100vh',
      backgroundColor: '#f9fafb'
    },
    loading: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '300px',
      textAlign: 'center'
    },
    spinner: {
      width: '40px',
      height: '40px',
      border: '4px solid #f3f4f6',
      borderTop: '4px solid #dc2626',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
      marginBottom: '1rem'
    },
    header: {
      marginBottom: '2rem'
    },
    title: {
      fontSize: '1.5rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: '0 0 0.5rem 0'
    },
    subtitle: {
      color: '#6b7280',
      fontSize: '0.875rem',
      margin: 0
    },
    errorContainer: {
      backgroundColor: '#fef2f2',
      border: '1px solid #fecaca',
      borderRadius: '8px',
      padding: '1rem',
      marginBottom: '2rem',
      textAlign: 'center'
    },
    errorText: {
      color: '#dc2626',
      marginBottom: '0.5rem'
    },
    retryButton: {
      backgroundColor: '#dc2626',
      color: 'white',
      border: 'none',
      padding: '0.5rem 1rem',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '0.875rem'
    },
    tableContainer: {
      background: 'white',
      borderRadius: '12px',
      overflow: 'hidden',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e5e7eb',
      marginBottom: '2rem'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse'
    },
    th: {
      background: '#f8fafc',
      padding: '1rem',
      textAlign: 'left',
      fontWeight: '600',
      color: '#374151',
      fontSize: '0.875rem',
      borderBottom: '1px solid #e5e7eb'
    },
    td: {
      padding: '1rem',
      borderBottom: '1px solid #f3f4f6',
      fontSize: '0.875rem',
      color: '#1f2937'
    },
    eventTitle: {
      fontWeight: '500',
      color: '#1f2937'
    },
    viewButton: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      background: '#f3f4f6',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      padding: '0.5rem 1rem',
      fontSize: '0.875rem',
      color: '#374151',
      cursor: 'pointer',
      transition: 'all 0.2s'
    },
    statsSection: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '1.5rem'
    },
    statCard: {
      background: 'white',
      borderRadius: '12px',
      padding: '2rem',
      display: 'flex',
      alignItems: 'center',
      gap: '1.5rem',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e5e7eb'
    },
    statIcon: {
      width: '60px',
      height: '60px',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0
    },
    pendingIcon: {
      background: '#dbeafe',
      color: '#3b82f6'
    },
    approvedIcon: {
      background: '#dcfce7',
      color: '#10b981'
    },
    organizationsIcon: {
      background: '#f3e8ff',
      color: '#8b5cf6'
    },
    statNumber: {
      fontSize: '2rem',
      fontWeight: 'bold',
      color: '#1f2937',
      marginBottom: '0.25rem'
    },
    statLabel: {
      fontSize: '1rem',
      fontWeight: '500',
      color: '#374151',
      marginBottom: '0.25rem'
    },
    statSublabel: {
      fontSize: '0.875rem',
      color: '#6b7280'
    },
    noEvents: {
      textAlign: 'center',
      padding: '3rem',
      color: '#6b7280',
      fontSize: '1rem'
    },
    overlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '1rem'
    },
    modal: {
      background: 'white',
      borderRadius: '12px',
      width: '100%',
      maxWidth: '700px',
      maxHeight: '90vh',
      overflow: 'hidden',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
    },
    headerTitle: {
      fontSize: '1.25rem',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0
    },
    closeButton: {
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      color: '#6b7280',
      padding: '0.5rem'
    },
    content: {
      padding: '2rem',
      overflowY: 'auto',
      maxHeight: '60vh'
    },
    detailsGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '1.5rem',
      marginBottom: '1.5rem'
    },
    detailItem: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5rem'
    },
    label: {
      fontSize: '0.875rem',
      fontWeight: '500',
      color: '#6b7280'
    },
    value: {
      fontSize: '0.875rem',
      color: '#1f2937',
      lineHeight: '1.5'
    },
    noteSection: {
      marginTop: '1.5rem'
    },
    textarea: {
      width: '100%',
      padding: '0.75rem',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '0.875rem',
      minHeight: '80px',
      resize: 'vertical',
      fontFamily: 'inherit'
    },
    actions: {
      display: 'flex',
      gap: '1rem',
      padding: '1.5rem 2rem',
      borderTop: '1px solid #e5e7eb',
      background: '#fafafa'
    },
    approveButton: {
      flex: 1,
      padding: '0.75rem 1.5rem',
      borderRadius: '8px',
      fontSize: '0.875rem',
      fontWeight: '500',
      cursor: 'pointer',
      border: 'none',
      background: '#10b981',
      color: 'white',
      transition: 'all 0.2s'
    },
    rejectButton: {
      flex: 1,
      padding: '0.75rem 1.5rem',
      borderRadius: '8px',
      fontSize: '0.875rem',
      fontWeight: '500',
      cursor: 'pointer',
      border: 'none',
      background: '#ef4444',
      color: 'white',
      transition: 'all 0.2s'
    },
    cancelButton: {
      flex: 1,
      padding: '0.75rem 1.5rem',
      borderRadius: '8px',
      fontSize: '0.875rem',
      fontWeight: '500',
      cursor: 'pointer',
      border: '1px solid #d1d5db',
      background: 'white',
      color: '#374151',
      transition: 'all 0.2s'
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>
          <div style={styles.spinner}></div>
          <p>Loading events...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Pending Event Approvals</h1>
        <p style={styles.subtitle}>Review and approve organization event requests</p>
      </div>

      {error && (
        <div style={styles.errorContainer}>
          <div style={styles.errorText}>{error}</div>
          <button style={styles.retryButton} onClick={fetchEventData}>
            Retry
          </button>
        </div>
      )}

      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Event Title</th>
              <th style={styles.th}>Organizer</th>
              <th style={styles.th}>Date</th>
              <th style={styles.th}>Location</th>
              <th style={styles.th}>Expected Donors</th>
              <th style={styles.th}>Submitted</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.length === 0 ? (
              <tr>
                <td colSpan="7" style={styles.noEvents}>
                  No pending events to review
                </td>
              </tr>
            ) : (
              events.map((event) => (
                <tr key={event._id}>
                  <td data-label="Event Title" style={{...styles.td, ...styles.eventTitle}}>
                    {event.title}
                  </td>
                  <td data-label="Organizer" style={styles.td}>
                    {event.organizerId?.name || 'Unknown'}
                  </td>
                  <td data-label="Date" style={styles.td}>
                    {new Date(event.date).toLocaleDateString()}
                  </td>
                  <td data-label="Location" style={styles.td}>
                    {event.location}
                  </td>
                  <td data-label="Expected Donors" style={styles.td}>
                    {event.expectedDonors}
                  </td>
                  <td data-label="Submitted" style={styles.td}>
                    {new Date(event.submittedDate).toLocaleDateString()}
                  </td>
                  <td data-label="Actions" style={styles.td}>
                    <button
                      style={styles.viewButton}
                      onClick={() => handleViewEvent(event)}
                    >
                      <Eye size={16} />
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div style={styles.statsSection}>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, ...styles.pendingIcon}}>
            <Calendar size={24} />
          </div>
          <div>
            <div style={styles.statNumber}>{stats.pendingEvents}</div>
            <div style={styles.statLabel}>Pending Events</div>
            <div style={styles.statSublabel}>Awaiting review</div>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={{...styles.statIcon, ...styles.approvedIcon}}>
            <CheckCircle size={24} />
          </div>
          <div>
            <div style={styles.statNumber}>{stats.approvedEvents}</div>
            <div style={styles.statLabel}>Approved Events</div>
            <div style={styles.statSublabel}>This month</div>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={{...styles.statIcon, ...styles.organizationsIcon}}>
            <Users size={24} />
          </div>
          <div>
            <div style={styles.statNumber}>{stats.activeOrganizations}</div>
            <div style={styles.statLabel}>Active Organizations</div>
            <div style={styles.statSublabel}>Hosting events</div>
          </div>
        </div>
      </div>

      {selectedEvent && (
        <PopupView
          isOpen={showEventPopup}
          onClose={() => setShowEventPopup(false)}
          title={`Event Details - ${selectedEvent.title}`}
          event={selectedEvent}
          onApprove={handleApproveEvent}
          onReject={handleRejectEvent}
        />
      )}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        table tbody tr:hover {
          background: #f9fafb;
        }
        
        button:hover:not(:disabled) {
          opacity: 0.9;
        }
        
        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* ADD THESE NEW MEDIA QUERIES */
        @media (max-width: 768px) {
          table, thead, tbody, th, td, tr {
            display: block;
          }
          
          thead tr {
            position: absolute;
            top: -9999px;
            left: -9999px;
          }
          
          tr {
            margin-bottom: 1rem;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 1rem;
            background: white;
          }
          
          td {
            border: none;
            position: relative;
            padding-left: 50% !important;
            text-align: right;
          }
          
          td:before {
            content: attr(data-label);
            position: absolute;
            left: 1rem;
            font-weight: 600;
            color: #374151;
            text-align: left;
          }
        }
      `}</style>

    </div>
  );
};

export default AdminEventManagement;
import React, { useState, useEffect } from 'react';
import { Plus, Edit, X, Calendar, AlertCircle, Users, Check, XCircle, CheckCircle } from 'lucide-react';
import { bloodBankService } from '../../services/bloodBankService';

const BloodBankRequestBlood = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showManageModal, setShowManageModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [assignedDonors, setAssignedDonors] = useState([]);
  const [donorUnits, setDonorUnits] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    patientName: '',
    bloodGroup: 'A+',
    unitsNeeded: 1,
    urgencyLevel: 'normal',
    neededBy: '',
    medicalCondition: '',
    additionalNotes: ''
  });

  const userId = localStorage.getItem('userId') || '1';

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await bloodBankService.getBloodRequests(userId);
      setRequests(data.requests || []);
    } catch (err) {
      console.error('Error fetching requests:', err);
      setError('Failed to load blood requests. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleCreateRequest = async () => {
    if (!formData.patientName || !formData.neededBy) {
      alert('Please fill in all required fields');
      return;
    }
    
    try {
      setSubmitting(true);
      
      await bloodBankService.createBloodRequest({
        requesterId: userId,
        ...formData
      });
      
      setShowCreateForm(false);
      setFormData({
        patientName: '',
        bloodGroup: 'A+',
        unitsNeeded: 1,
        urgencyLevel: 'normal',
        neededBy: '',
        medicalCondition: '',
        additionalNotes: ''
      });
      
      await fetchRequests();
    } catch (err) {
      console.error('Error creating request:', err);
      alert('Failed to create blood request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelRequest = async (requestId) => {
    if (window.confirm('Are you sure you want to cancel this request?')) {
      try {
        await bloodBankService.cancelBloodRequest(requestId);
        await fetchRequests();
      } catch (err) {
        console.error('Error cancelling request:', err);
        alert('Failed to cancel request. Please try again.');
      }
    }
  };

  const handleManageRequest = async (request) => {
    try {
      setSelectedRequest(request);
      setShowManageModal(true);
      
      const data = await bloodBankService.getAssignedDonors(request.id);
      setAssignedDonors(data.donors || []);
      
      const unitsState = {};
      data.donors?.forEach(donor => {
        unitsState[donor.id] = 0;
      });
      setDonorUnits(unitsState);
    } catch (err) {
      console.error('Error fetching assigned donors:', err);
      setAssignedDonors([]);
    }
  };

const handleAcceptDonor = async (donorId) => {
  const units = donorUnits[donorId] || 0;
  
  if (units <= 0) {
    alert('Please enter a valid blood unit amount (greater than 0)');
    return;
  }
  
  try {
    await bloodBankService.acceptDonor(selectedRequest.id, donorId, units);
    
    setAssignedDonors(prev => 
      prev.map(donor => 
        donor.id === donorId 
          ? { ...donor, status: 'accepted', acceptedUnits: units }
          : donor
      )
    );
  } catch (err) {
    console.error('Error accepting donor:', err);
    alert('Failed to accept donor. Please try again.');
  }
};

const handleRejectDonor = async (donorId) => {
  if (window.confirm('Are you sure you want to reject this donor?')) {
    try {
      await bloodBankService.rejectDonor(selectedRequest.id, donorId);
      
      setAssignedDonors(prev => 
        prev.map(donor => 
          donor.id === donorId 
            ? { ...donor, status: 'rejected' }
            : donor
        )
      );
    } catch (err) {
      console.error('Error rejecting donor:', err);
      alert('Failed to reject donor. Please try again.');
    }
  }
};

 const handleCompleteRequest = async () => {
  const totalUnits = getTotalAcceptedUnits();
  
  if (totalUnits === 0) {
    alert('Please accept at least one donor before completing the request.');
    return;
  }
  
  if (window.confirm(`Complete this request with ${totalUnits} units of blood?`)) {
    try {
      await bloodBankService.completeRequest(selectedRequest.id, totalUnits);
      
      setShowManageModal(false);
      await fetchRequests();
    } catch (err) {
      console.error('Error completing request:', err);
      alert('Failed to complete request. Please try again.');
    }
  }
};


  const getTotalAcceptedUnits = () => {
    return assignedDonors
      .filter(donor => donor.status === 'accepted')
      .reduce((sum, donor) => sum + (donor.acceptedUnits || 0), 0);
  };

  const getStatusBadgeStyle = (status, priority) => {
    const baseStyle = {
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: '500',
      display: 'inline-block'
    };

    if (priority === 'urgent' || status === 'urgent') {
      return {
        ...baseStyle,
        backgroundColor: '#fed7aa',
        color: '#ea580c',
        border: '1px solid #fdba74'
      };
    }

    switch (status) {
      case 'active':
      case 'pending':
        return {
          ...baseStyle,
          backgroundColor: '#e0e7ff',
          color: '#3730a3',
          border: '1px solid #c7d2fe'
        };
      case 'assigned':
        return {
          ...baseStyle,
          backgroundColor: '#fef3c7',
          color: '#92400e',
          border: '1px solid #fde68a'
        };
      case 'completed':
        return {
          ...baseStyle,
          backgroundColor: '#dcfce7',
          color: '#166534',
          border: '1px solid #bbf7d0'
        };
      default:
        return baseStyle;
    }
  };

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
    button: {
      border: 'none',
      padding: '10px 16px',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      transition: 'background-color 0.2s'
    },
    primaryButton: {
      backgroundColor: '#dc2626',
      color: 'white'
    },
    requestsGrid: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    },
    requestCard: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      border: '1px solid #e5e7eb',
      padding: '20px'
    },
    requestHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '16px',
      flexWrap: 'wrap',
      gap: '12px'
    },
    bloodGroupTitle: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#111827',
      marginBottom: '4px'
    },
    requestDetails: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px',
      marginBottom: '16px'
    },
    detailItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '14px',
      color: '#4b5563'
    },
    reasonText: {
      fontSize: '14px',
      color: '#6b7280',
      marginBottom: '16px',
      fontStyle: 'italic'
    },
    actionButtons: {
      display: 'flex',
      gap: '12px',
      flexWrap: 'wrap'
    },
    secondaryButton: {
      backgroundColor: 'transparent',
      color: '#6b7280',
      border: '1px solid #d1d5db'
    },
    manageButton: {
      backgroundColor: '#3b82f6',
      color: 'white'
    },
    cancelButton: {
      backgroundColor: '#dc2626',
      color: 'white'
    },
    modal: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
      padding: '20px'
    },
    modalContent: {
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '24px',
      maxWidth: '600px',
      width: '100%',
      maxHeight: '90vh',
      overflow: 'auto'
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '24px',
      paddingBottom: '16px',
      borderBottom: '2px solid #e5e7eb'
    },
    modalTitle: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#111827'
    },
    closeButton: {
      backgroundColor: 'transparent',
      border: 'none',
      cursor: 'pointer',
      color: '#6b7280',
      padding: '4px'
    },
    formGroup: {
      marginBottom: '16px'
    },
    label: {
      display: 'block',
      fontSize: '14px',
      fontWeight: '500',
      color: '#374151',
      marginBottom: '6px'
    },
    input: {
      width: '100%',
      padding: '8px 12px',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '14px',
      outline: 'none',
      boxSizing: 'border-box'
    },
    select: {
      width: '100%',
      padding: '8px 12px',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '14px',
      outline: 'none',
      backgroundColor: 'white',
      boxSizing: 'border-box'
    },
    textarea: {
      width: '100%',
      padding: '8px 12px',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '14px',
      outline: 'none',
      minHeight: '80px',
      resize: 'vertical',
      boxSizing: 'border-box'
    },
    modalFooter: {
      display: 'flex',
      gap: '12px',
      justifyContent: 'flex-end',
      paddingTop: '16px',
      borderTop: '2px solid #e5e7eb',
      marginTop: '24px'
    },
    donorsList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      marginBottom: '16px'
    },
    donorCard: {
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      padding: '12px',
      backgroundColor: '#f9fafb'
    },
    donorHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '8px'
    },
    donorName: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#111827'
    },
    donorInfo: {
      fontSize: '14px',
      color: '#6b7280',
      marginBottom: '8px'
    },
    donorActions: {
      display: 'flex',
      gap: '8px',
      alignItems: 'center',
      flexWrap: 'wrap'
    },
    unitsInput: {
      width: '100px',
      padding: '6px 10px',
      border: '1px solid #d1d5db',
      borderRadius: '4px',
      fontSize: '14px'
    },
    acceptButton: {
      backgroundColor: '#10b981',
      color: 'white',
      border: 'none',
      padding: '6px 12px',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '13px',
      display: 'flex',
      alignItems: 'center',
      gap: '4px'
    },
    rejectButton: {
      backgroundColor: '#ef4444',
      color: 'white',
      border: 'none',
      padding: '6px 12px',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '13px',
      display: 'flex',
      alignItems: 'center',
      gap: '4px'
    },
    statusBadge: {
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: '500'
    },
    acceptedBadge: {
      backgroundColor: '#d1fae5',
      color: '#065f46'
    },
    rejectedBadge: {
      backgroundColor: '#fee2e2',
      color: '#991b1b'
    },
    totalUnits: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#111827',
      padding: '12px',
      backgroundColor: '#f3f4f6',
      borderRadius: '6px',
      marginBottom: '16px',
      textAlign: 'center'
    },
    loadingContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '400px',
      fontSize: '18px',
      color: '#6b7280'
    },
    errorContainer: {
      backgroundColor: '#fef2f2',
      border: '1px solid #fecaca',
      borderRadius: '8px',
      padding: '16px',
      marginBottom: '24px',
      textAlign: 'center'
    },
    errorText: {
      color: '#dc2626',
      marginBottom: '12px'
    },
    noRequests: {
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
          <div style={styles.loadingContainer}>
            Loading blood requests...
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
            <h1 style={styles.title}>Blood Requests</h1>
            <p style={styles.subtitle}>Manage your blood bank's active requests</p>
          </div>
          <button 
            style={{...styles.button, ...styles.primaryButton}}
            onClick={() => setShowCreateForm(true)}
            onMouseOver={(e) => e.target.style.backgroundColor = '#b91c1c'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#dc2626'}
          >
            <Plus size={16} />
            New Request
          </button>
        </div>

        {error && (
          <div style={styles.errorContainer}>
            <div style={styles.errorText}>{error}</div>
          </div>
        )}

        <div style={styles.requestsGrid}>
          {requests.length === 0 ? (
            <div style={styles.noRequests}>
              No active blood requests found.
            </div>
          ) : (
            requests.map((request) => (
              <div key={request.id} style={styles.requestCard}>
                <div style={styles.requestHeader}>
                  <div>
                    <div style={styles.bloodGroupTitle}>
                      Blood Group: {request.bloodGroup}
                    </div>
                    <span style={getStatusBadgeStyle(request.status, request.priority)}>
                      {request.priority || request.status}
                    </span>
                  </div>
                </div>

                <div style={styles.requestDetails}>
                  <div style={styles.detailItem}>
                    <Users size={14} />
                    <span>Units Needed: {request.unitsNeeded}</span>
                  </div>
                  <div style={styles.detailItem}>
                    <Calendar size={14} />
                    <span>Needed by: {request.neededBy}</span>
                  </div>
                </div>

                {request.reason && (
                  <div style={styles.reasonText}>
                    {request.reason}
                  </div>
                )}

                <div style={styles.actionButtons}>
                  <button 
                    style={{...styles.button, ...styles.manageButton}}
                    onClick={() => handleManageRequest(request)}
                    onMouseOver={(e) => e.target.style.backgroundColor = '#2563eb'}
                    onMouseOut={(e) => e.target.style.backgroundColor = '#3b82f6'}
                  >
                    <Edit size={14} />
                    Manage Request
                  </button>
                  <button 
                    style={{...styles.button, ...styles.cancelButton}}
                    onClick={() => handleCancelRequest(request.id)}
                    onMouseOver={(e) => e.target.style.backgroundColor = '#b91c1c'}
                    onMouseOut={(e) => e.target.style.backgroundColor = '#dc2626'}
                  >
                    <X size={14} />
                    Cancel Request
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showCreateForm && (
        <div style={styles.modal} onClick={() => setShowCreateForm(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>Create Blood Request</h3>
              <button 
                style={styles.closeButton}
                onClick={() => setShowCreateForm(false)}
              >
                <X size={24} />
              </button>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Patient Name *</label>
              <input 
                type="text"
                style={styles.input}
                value={formData.patientName}
                onChange={(e) => setFormData({...formData, patientName: e.target.value})}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Blood Group</label>
              <select 
                style={styles.select}
                value={formData.bloodGroup}
                onChange={(e) => setFormData({...formData, bloodGroup: e.target.value})}
              >
                <option value="A+">A+</option>
                <option value="A">A</option>
                <option value="B+">B+</option>
                <option value="B">B</option>
                <option value="AB+">AB+</option>
                <option value="AB">AB</option>
                <option value="O+">O+</option>
                <option value="O">O</option>
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Units Needed</label>
              <input 
                type="number"
                style={styles.input}
                value={formData.unitsNeeded}
                onChange={(e) => setFormData({...formData, unitsNeeded: parseInt(e.target.value) || 1})}
                min="1"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Urgency Level</label>
              <select 
                style={styles.select}
                value={formData.urgencyLevel}
                onChange={(e) => setFormData({...formData, urgencyLevel: e.target.value})}
              >
                <option value="normal">Normal</option>
                <option value="urgent">Urgent</option>
                <option value="emergency">Emergency</option>
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Needed By Date *</label>
              <input 
                type="date"
                style={styles.input}
                value={formData.neededBy}
                onChange={(e) => setFormData({...formData, neededBy: e.target.value})}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Medical Condition</label>
              <textarea 
                style={styles.textarea}
                value={formData.medicalCondition}
                onChange={(e) => setFormData({...formData, medicalCondition: e.target.value})}
                placeholder="Describe the medical condition..."
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Additional Notes</label>
              <textarea 
                style={styles.textarea}
                value={formData.additionalNotes}
                onChange={(e) => setFormData({...formData, additionalNotes: e.target.value})}
                placeholder="Any additional information..."
              />
            </div>

            <div style={styles.modalFooter}>
              <button 
                style={{...styles.button, ...styles.secondaryButton}}
                onClick={() => setShowCreateForm(false)}
                disabled={submitting}
              >
                Cancel
              </button>
              <button 
                style={{...styles.button, ...styles.primaryButton}}
                onClick={handleCreateRequest}
                disabled={submitting}
                onMouseOver={(e) => !submitting && (e.target.style.backgroundColor = '#b91c1c')}
                onMouseOut={(e) => !submitting && (e.target.style.backgroundColor = '#dc2626')}
              >
                {submitting ? 'Creating...' : 'Create Request'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showManageModal && selectedRequest && (
        <div style={styles.modal} onClick={() => setShowManageModal(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>
                Manage Request - {selectedRequest.bloodGroup}
              </h3>
              <button 
                style={styles.closeButton}
                onClick={() => setShowManageModal(false)}
              >
                <X size={24} />
              </button>
            </div>

            <div style={styles.donorsList}>
              {assignedDonors.length === 0 ? (
                <div style={{textAlign: 'center', padding: '20px', color: '#6b7280'}}>
                  No donors assigned yet.
                </div>
              ) : (
                assignedDonors.map((donor) => (
                  <div key={donor.id} style={styles.donorCard}>
                    <div style={styles.donorHeader}>
                      <span style={styles.donorName}>{donor.name}</span>
                      {donor.status === 'accepted' && (
                        <span style={{...styles.statusBadge, ...styles.acceptedBadge}}>
                          Accepted
                        </span>
                      )}
                      {donor.status === 'rejected' && (
                        <span style={{...styles.statusBadge, ...styles.rejectedBadge}}>
                          Rejected
                        </span>
                      )}
                    </div>
                    <div style={styles.donorInfo}>
                      Blood Type: {donor.bloodType} | Contact: {donor.contact}
                    </div>
                    
                    {donor.status !== 'accepted' && donor.status !== 'rejected' && (
                      <div style={styles.donorActions}>
                        <input 
                          type="number"
                          style={styles.unitsInput}
                          placeholder="Units"
                          value={donorUnits[donor.id] || ''}
                          onChange={(e) => setDonorUnits({
                            ...donorUnits,
                            [donor.id]: parseInt(e.target.value) || 0
                          })}
                          min="1"
                        />
                        <button 
                          style={styles.acceptButton}
                          onClick={() => handleAcceptDonor(donor.id)}
                          onMouseOver={(e) => e.target.style.backgroundColor = '#059669'}
                          onMouseOut={(e) => e.target.style.backgroundColor = '#10b981'}
                        >
                          <Check size={14} />
                          Accept
                        </button>
                        <button 
                          style={styles.rejectButton}
                          onClick={() => handleRejectDonor(donor.id)}
                          onMouseOver={(e) => e.target.style.backgroundColor = '#dc2626'}
                          onMouseOut={(e) => e.target.style.backgroundColor = '#ef4444'}
                        >
                          <XCircle size={14} />
                          Reject
                        </button>
                      </div>
                    )}
                    
                    {donor.status === 'accepted' && (
                      <div style={styles.donorInfo}>
                        Accepted Units: {donor.acceptedUnits}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <div style={styles.totalUnits}>
              Total Accepted Units: {getTotalAcceptedUnits()} / {selectedRequest.unitsNeeded}
            </div>

            <div style={styles.modalFooter}>
              <button 
                style={{...styles.button, ...styles.secondaryButton}}
                onClick={() => setShowManageModal(false)}
              >
                Close
              </button>
              <button 
                style={{...styles.button, backgroundColor: '#10b981', color: 'white'}}
                onClick={handleCompleteRequest}
                onMouseOver={(e) => e.target.style.backgroundColor = '#059669'}
                onMouseOut={(e) => e.target.style.backgroundColor = '#10b981'}
              >
                <CheckCircle size={16} />
                Complete Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BloodBankRequestBlood;
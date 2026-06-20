import React, { useState, useEffect } from 'react';
import { MapPin, Calendar, Droplets, AlertCircle, X } from 'lucide-react';
import { donorService } from '../../services/donorService';
import { useUser } from '../../context/UserContext';

const DonorBloodRequests = () => {
  const { user } = useUser();
  const [bloodRequests, setBloodRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchLocation, setSearchLocation] = useState('');
  const [eligibilityInfo, setEligibilityInfo] = useState({
    canAssign: true, // Can user click assign on ANY blood request?
    hasActiveBloodRequest: false,
    hasActiveEventRegistration: false,
    assignedRequestId: null,
    blockReason: null
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const userId = user?.userId || localStorage.getItem('userId');
        
        if (!userId) {
          setError('User not authenticated. Please log in again.');
          return;
        }

        // Fetch eligibility status and donor blood type
        const dashboardData = await donorService.getDashboard(userId);
        const donorBloodType = dashboardData.bloodType;
        
        // Fetch blood requests
        const requestsData = await donorService.getBloodRequests(userId);
        
        // Filter requests to show only EXACT blood type matches
        const filteredRequests = requestsData.requests?.filter(req => 
          req.bloodGroupNeeded === donorBloodType
        ) || [];
        
        // Fetch events to check for active registrations
        let hasActiveEvent = false;
        try {
          const eventsData = await donorService.getEvents(userId);
          hasActiveEvent = eventsData.events?.some(event => event.isRegistered) || false;
        } catch (eventErr) {
          console.warn('Could not fetch events:', eventErr.message);
        }

        // Check if user has any active blood request assignments
        const assignedRequest = filteredRequests.find(req => req.status === 'assigned');
        
        // Determine eligibility
        const notEligibleDueToLastDonation = !dashboardData.donationStatus.isEligible;
        const hasActiveBloodRequest = !!assignedRequest;
        
        // User can ONLY assign if:
        // 1. Last donation was more than 3 months ago
        // 2. NO active blood request assignment
        // 3. NO active event registration
        const canAssign = !notEligibleDueToLastDonation && !hasActiveBloodRequest && !hasActiveEvent;
        
        let blockReason = null;
        if (notEligibleDueToLastDonation) {
          blockReason = 'lastDonation';
        } else if (hasActiveBloodRequest) {
          blockReason = 'bloodRequest';
        } else if (hasActiveEvent) {
          blockReason = 'eventRegistration';
        }

        setEligibilityInfo({
          canAssign,
          hasActiveBloodRequest,
          hasActiveEventRegistration: hasActiveEvent,
          assignedRequestId: assignedRequest?.id || null,
          blockReason
        });

        setBloodRequests(filteredRequests);
        setError(null);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.response?.data?.message || 'Failed to load blood requests. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleAssignToMe = async (requestId) => {
    if (!eligibilityInfo.canAssign) {
      let message = 'You are not eligible to assign to blood requests at this time.';
      
      if (eligibilityInfo.blockReason === 'lastDonation') {
        message = 'You must wait 3 months (90 days) from your last donation before you can donate again.';
      } else if (eligibilityInfo.blockReason === 'bloodRequest') {
        message = 'You already have an active blood request assignment. Please complete or cancel it first.';
      } else if (eligibilityInfo.blockReason === 'eventRegistration') {
        message = 'You have an active event registration. Please cancel it before assigning to blood requests.';
      }
      
      alert(message);
      return;
    }

    try {
      const userId = user?.userId || localStorage.getItem('userId');
      await donorService.assignToRequest(requestId, userId);
      
      // Update local state
      setBloodRequests(prev => 
        prev.map(request => 
          request.id === requestId 
            ? { ...request, status: 'assigned' }
            : request
        )
      );
      
      // Update eligibility - NOW user CANNOT assign to anything else
      setEligibilityInfo(prev => ({
        ...prev,
        canAssign: false,
        hasActiveBloodRequest: true,
        assignedRequestId: requestId,
        blockReason: 'bloodRequest'
      }));

      alert('Successfully assigned to blood request! All other assign and register buttons are now disabled.');
    } catch (err) {
      console.error('Error assigning to blood request:', err);
      alert(err.response?.data?.message || 'Failed to assign to blood request. Please try again.');
    }
  };

  const handleCancelAssignment = async (requestId) => {
    if (!window.confirm('Are you sure you want to cancel this blood request assignment? After cancellation, you will be able to register for other requests or events.')) {
      return;
    }

    try {
      const userId = user?.userId || localStorage.getItem('userId');
      
      // ✅ NOW CALLING BACKEND API
      await donorService.cancelBloodRequestAssignment(requestId, userId);
      
      // Update local state
      setBloodRequests(prev => 
        prev.map(request => 
          request.id === requestId 
            ? { ...request, status: 'active' }
            : request
        )
      );
      
      // Re-enable assignment capability
      setEligibilityInfo(prev => ({
        ...prev,
        canAssign: true,
        hasActiveBloodRequest: false,
        assignedRequestId: null,
        blockReason: null
      }));

      alert('Assignment cancelled successfully. You are now eligible to register for other requests or events.');
    } catch (err) {
      console.error('Error cancelling assignment:', err);
      alert(err.response?.data?.message || 'Failed to cancel assignment. Please try again.');
    }
  };

  const filteredRequests = bloodRequests.filter(request => {
    const matchesLocation = searchLocation === '' || 
      request.location.toLowerCase().includes(searchLocation.toLowerCase()) ||
      request.bloodBankName.toLowerCase().includes(searchLocation.toLowerCase());
    
    return matchesLocation;
  });

  const styles = {
    container: {
      minHeight: '100vh',
      backgroundColor: '#f9fafb',
      padding: '24px'
    },
    maxWidth: {
      maxWidth: '1152px',
      margin: '0 auto'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '24px'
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
    banner: {
      borderRadius: '8px',
      padding: '16px',
      marginBottom: '24px',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '12px'
    },
    bannerRed: {
      backgroundColor: '#fef2f2',
      border: '1px solid #fecaca'
    },
    bannerYellow: {
      backgroundColor: '#fef3c7',
      border: '1px solid #fed7aa'
    },
    bannerBlue: {
      backgroundColor: '#eff6ff',
      border: '1px solid #bfdbfe'
    },
    bannerContent: {
      flex: 1
    },
    bannerTitle: {
      fontSize: '16px',
      fontWeight: '600',
      marginBottom: '4px'
    },
    bannerTitleRed: {
      color: '#dc2626'
    },
    bannerTitleYellow: {
      color: '#d97706'
    },
    bannerTitleBlue: {
      color: '#2563eb'
    },
    bannerText: {
      fontSize: '14px',
      lineHeight: '1.5'
    },
    bannerTextRed: {
      color: '#991b1b'
    },
    bannerTextYellow: {
      color: '#92400e'
    },
    bannerTextBlue: {
      color: '#1e40af'
    },
    filtersContainer: {
      display: 'flex',
      gap: '16px',
      marginBottom: '24px',
      flexWrap: 'wrap'
    },
    searchInput: {
      padding: '8px 12px',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '14px',
      minWidth: '200px'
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
    retryButton: {
      backgroundColor: '#dc2626',
      color: 'white',
      border: 'none',
      padding: '8px 16px',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '14px'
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
      padding: '20px',
      position: 'relative'
    },
    requestCardAssigned: {
      border: '2px solid #10b981'
    },
    requestCardDisabled: {
      opacity: 0.6,
      backgroundColor: '#f9fafb'
    },
    requestHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '16px'
    },
    requestTitle: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#111827',
      marginBottom: '8px'
    },
    urgencyBadge: {
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: '500',
      textTransform: 'uppercase'
    },
    criticalBadge: {
      backgroundColor: '#fef2f2',
      color: '#dc2626',
      border: '1px solid #fecaca'
    },
    urgentBadge: {
      backgroundColor: '#fef3c7',
      color: '#d97706',
      border: '1px solid #fed7aa'
    },
    requestDetails: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '12px',
      marginBottom: '16px'
    },
    detailItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '14px',
      color: '#6b7280'
    },
    bloodTypeHighlight: {
      fontWeight: '600',
      color: '#dc2626'
    },
    description: {
      fontSize: '14px',
      color: '#4b5563',
      lineHeight: '1.5',
      marginBottom: '16px',
      backgroundColor: '#f8fafc',
      padding: '12px',
      borderRadius: '6px',
      borderLeft: '3px solid #3b82f6'
    },
    actionButtons: {
      display: 'flex',
      gap: '12px',
      justifyContent: 'flex-end'
    },
    assignButton: {
      backgroundColor: '#dc2626',
      color: 'white',
      border: 'none',
      padding: '8px 16px',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'background-color 0.2s'
    },
    assignButtonDisabled: {
      backgroundColor: '#9ca3af',
      color: '#ffffff',
      border: 'none',
      padding: '8px 16px',
      borderRadius: '6px',
      cursor: 'not-allowed',
      fontSize: '14px',
      fontWeight: '500',
      opacity: 0.6
    },
    assignedButton: {
      backgroundColor: '#10b981',
      color: 'white',
      border: 'none',
      padding: '8px 16px',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    cancelButton: {
      backgroundColor: '#ef4444',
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
    alertIcon: {
      width: '20px',
      height: '20px',
      flexShrink: 0
    },
    noResults: {
      textAlign: 'center',
      padding: '40px',
      color: '#6b7280',
      fontSize: '16px'
    }
  };

  const handleRetry = () => {
    window.location.reload();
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
            <h1 style={styles.title}>Blood Bank Requests</h1>
            <p style={styles.subtitle}>Showing requests compatible with your blood type</p>
          </div>
        </div>

        {error && (
          <div style={styles.errorContainer}>
            <div style={styles.errorText}>{error}</div>
            <button style={styles.retryButton} onClick={handleRetry}>
              Retry
            </button>
          </div>
        )}

        {/* Eligibility Banners */}
        {eligibilityInfo.blockReason === 'lastDonation' && (
          <div style={{...styles.banner, ...styles.bannerRed}}>
            <AlertCircle style={{...styles.alertIcon, color: '#dc2626'}} />
            <div style={styles.bannerContent}>
              <div style={{...styles.bannerTitle, ...styles.bannerTitleRed}}>Not Eligible - Recent Donation</div>
              <div style={{...styles.bannerText, ...styles.bannerTextRed}}>
                You are currently not eligible to assign to blood requests or register for events. You must wait 3 months (90 days) from your last donation before you can donate again. All assign buttons are disabled.
              </div>
            </div>
          </div>
        )}

        {eligibilityInfo.blockReason === 'bloodRequest' && (
          <div style={{...styles.banner, ...styles.bannerYellow}}>
            <AlertCircle style={{...styles.alertIcon, color: '#d97706'}} />
            <div style={styles.bannerContent}>
              <div style={{...styles.bannerTitle, ...styles.bannerTitleYellow}}>Active Blood Request Assignment</div>
              <div style={{...styles.bannerText, ...styles.bannerTextYellow}}>
                You have an active blood request assignment. You cannot assign to other requests or register for events until you complete or cancel this assignment. All other assign and register buttons are disabled.
              </div>
            </div>
          </div>
        )}

        {eligibilityInfo.blockReason === 'eventRegistration' && (
          <div style={{...styles.banner, ...styles.bannerBlue}}>
            <AlertCircle style={{...styles.alertIcon, color: '#2563eb'}} />
            <div style={styles.bannerContent}>
              <div style={{...styles.bannerTitle, ...styles.bannerTitleBlue}}>Active Event Registration</div>
              <div style={{...styles.bannerText, ...styles.bannerTextBlue}}>
                You are currently registered for an event. You cannot assign to blood requests until you cancel your event registration. All assign buttons are disabled.
              </div>
            </div>
          </div>
        )}

        <div style={styles.filtersContainer}>
          <input
            type="text"
            placeholder="Search by location or blood bank name..."
            value={searchLocation}
            onChange={(e) => setSearchLocation(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        <div style={styles.requestsGrid}>
          {filteredRequests.length === 0 ? (
            <div style={styles.noResults}>
              No blood requests found matching your criteria.
            </div>
          ) : (
            filteredRequests.map((request) => {
              const isThisRequestAssigned = request.status === 'assigned' && request.id === eligibilityInfo.assignedRequestId;
              const shouldShowDisabled = !eligibilityInfo.canAssign && !isThisRequestAssigned;

              return (
                <div 
                  key={request.id} 
                  style={{
                    ...styles.requestCard,
                    ...(isThisRequestAssigned ? styles.requestCardAssigned : {}),
                    ...(shouldShowDisabled ? styles.requestCardDisabled : {})
                  }}
                >
                  <div style={styles.requestHeader}>
                    <h3 style={styles.requestTitle}>{request.bloodBankName}</h3>
                    <span 
                      style={{
                        ...styles.urgencyBadge,
                        ...(request.urgencyLevel === 'emergency' ? styles.criticalBadge : styles.urgentBadge)
                      }}
                    >
                      {request.urgencyLevel}
                    </span>
                  </div>

                  <div style={styles.requestDetails}>
                    <div style={styles.detailItem}>
                      <Droplets style={styles.icon} />
                      <span>Blood Group: <span style={styles.bloodTypeHighlight}>{request.bloodGroupNeeded}</span></span>
                    </div>
                    <div style={styles.detailItem}>
                      <MapPin style={styles.icon} />
                      <span>{request.location} • {request.distance}</span>
                    </div>
                    <div style={styles.detailItem}>
                      <Calendar style={styles.icon} />
                      <span>Requested: {request.requestedDate}</span>
                    </div>
                  </div>

                  <div style={styles.description}>
                    {request.description}
                  </div>

                  <div style={styles.actionButtons}>
                    {isThisRequestAssigned ? (
                      <>
                        <button style={styles.assignedButton}>
                          Assigned to You
                        </button>
                        <button 
                          style={styles.cancelButton}
                          onClick={() => handleCancelAssignment(request.id)}
                        >
                          <X style={{width: '14px', height: '14px'}} />
                          Cancel Assignment
                        </button>
                      </>
                    ) : (
                      <button 
                        style={eligibilityInfo.canAssign ? styles.assignButton : styles.assignButtonDisabled}
                        onClick={() => handleAssignToMe(request.id)}
                        disabled={!eligibilityInfo.canAssign}
                        onMouseEnter={(e) => {
                          if (eligibilityInfo.canAssign) {
                            e.target.style.backgroundColor = '#b91c1c';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (eligibilityInfo.canAssign) {
                            e.target.style.backgroundColor = '#dc2626';
                          }
                        }}
                        title={!eligibilityInfo.canAssign ? 'You cannot assign at this time' : 'Assign to me'}
                      >
                        {eligibilityInfo.canAssign ? 'Assign to Me' : 'Not Available'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default DonorBloodRequests;
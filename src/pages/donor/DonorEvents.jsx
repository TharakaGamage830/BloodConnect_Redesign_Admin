import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Users, Clock, CheckCircle, AlertCircle, X } from 'lucide-react';
import { donorService } from '../../services/donorService';
import { useUser } from '../../context/UserContext';

const DonorEvents = () => {
  const { user } = useUser();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [eligibilityInfo, setEligibilityInfo] = useState({
    canRegister: true, // Can user click register on ANY event/blood request?
    hasActiveBloodRequest: false,
    hasActiveEventRegistration: false,
    activeEventId: null,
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

        // Fetch dashboard data to get eligibility status
        const dashboardData = await donorService.getDashboard(userId);
        
        // Fetch events
        const eventsData = await donorService.getEvents(userId);
        const fetchedEvents = eventsData.events || [];
        
        // Fetch blood requests to check for active assignments
        let hasActiveBloodRequest = false;
        try {
          const bloodRequestsData = await donorService.getBloodRequests(userId);
          hasActiveBloodRequest = bloodRequestsData.requests?.some(
            req => req.status === 'assigned'
          ) || false;
        } catch (bloodRequestError) {
          console.warn('Could not fetch blood requests:', bloodRequestError.message);
          // Continue without blood request check - user can still view events
          hasActiveBloodRequest = false;
        }

        // Check if user has any registered events
        const registeredEvent = fetchedEvents.find(event => event.isRegistered);
        
        // Determine if user can register for ANYTHING
        const notEligibleDueToLastDonation = !dashboardData.donationStatus.isEligible;
        const hasActiveEvent = !!registeredEvent;
        
        // User can ONLY register if:
        // 1. Last donation was more than 3 months ago
        // 2. NO active blood request assignment
        // 3. NO active event registration
        const canRegister = !notEligibleDueToLastDonation && !hasActiveBloodRequest && !hasActiveEvent;
        
        let blockReason = null;
        if (notEligibleDueToLastDonation) {
          blockReason = 'lastDonation';
        } else if (hasActiveBloodRequest) {
          blockReason = 'bloodRequest';
        } else if (hasActiveEvent) {
          blockReason = 'eventRegistration';
        }

        setEligibilityInfo({
          canRegister,
          hasActiveBloodRequest,
          hasActiveEventRegistration: hasActiveEvent,
          activeEventId: registeredEvent?.id || null,
          blockReason
        });

        setEvents(fetchedEvents);
        setError(null);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.response?.data?.message || 'Failed to load events. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleRegisterForEvent = async (eventId) => {
    // Check if user can register
    if (!eligibilityInfo.canRegister) {
      let message = 'You are not eligible to register for events at this time.';
      
      if (eligibilityInfo.blockReason === 'lastDonation') {
        message = 'You must wait 3 months (90 days) from your last donation before registering for any event or blood request.';
      } else if (eligibilityInfo.blockReason === 'bloodRequest') {
        message = 'You have an active blood request assignment. Please complete or cancel it before registering for events.';
      } else if (eligibilityInfo.blockReason === 'eventRegistration') {
        message = 'You already have an active event registration. Please cancel it before registering for another event.';
      }
      
      alert(message);
      return;
    }

    try {
      const userId = user?.userId || localStorage.getItem('userId');
      await donorService.registerForEvent(eventId, userId);
      
      // Update local state - mark this event as registered
      setEvents(prev => 
        prev.map(event => 
          event.id === eventId 
            ? { ...event, isRegistered: true }
            : event
        )
      );

      // Update eligibility - NOW user CANNOT register for anything else
      setEligibilityInfo(prev => ({
        ...prev,
        canRegister: false, // DISABLE all other register/assign buttons
        hasActiveEventRegistration: true,
        activeEventId: eventId,
        blockReason: 'eventRegistration'
      }));

      alert('Successfully registered for the event! All other registration buttons are now disabled. You can only cancel this registration or wait 3 months after donation.');
    } catch (err) {
      console.error('Error registering for event:', err);
      alert(err.response?.data?.message || 'Failed to register for event. Please try again.');
    }
  };

const handleCancelRegistration = async (eventId) => {
    if (!window.confirm('Are you sure you want to cancel this event registration? After cancellation, you will be able to register for other events or blood requests.')) {
      return;
    }

    try {
      const userId = user?.userId || localStorage.getItem('userId');
      
      // Call the API to cancel registration
      await donorService.cancelEventRegistration(eventId, userId);
      
      // Update local state
      setEvents(prev => 
        prev.map(event => 
          event.id === eventId 
            ? { ...event, isRegistered: false }
            : event
        )
      );

      // Re-enable registration capability
      setEligibilityInfo(prev => ({
        ...prev,
        canRegister: true, // RE-ENABLE all register/assign buttons
        hasActiveEventRegistration: false,
        activeEventId: null,
        blockReason: null
      }));

      alert('Event registration cancelled successfully. You are now eligible to register for other events or blood requests.');
    } catch (err) {
      console.error('Error cancelling registration:', err);
      alert(err.response?.data?.message || 'Failed to cancel registration. Please try again.');
    }
  };

  const filteredEvents = events.filter(event => {
    if (filter === 'available') return !event.isRegistered;
    if (filter === 'registered') return event.isRegistered;
    return true;
  });

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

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
      gap: '8px',
      marginBottom: '24px'
    },
    filterButton: {
      padding: '8px 16px',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      backgroundColor: 'white',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'all 0.2s'
    },
    activeFilter: {
      backgroundColor: '#dc2626',
      color: 'white',
      border: '1px solid #dc2626'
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
    eventsGrid: {
      display: 'flex',
      flexDirection: 'column',
      gap: '20px'
    },
    eventCard: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      border: '1px solid #e5e7eb',
      padding: '24px',
      position: 'relative'
    },
    eventCardRegistered: {
      border: '2px solid #10b981'
    },
    eventCardDisabled: {
      opacity: 0.6,
      backgroundColor: '#f9fafb'
    },
    eventHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '12px'
    },
    eventTitle: {
      fontSize: '20px',
      fontWeight: '600',
      color: '#111827',
      marginBottom: '8px'
    },
    statusBadge: {
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: '500',
      backgroundColor: '#dcfce7',
      color: '#166534',
      border: '1px solid #bbf7d0'
    },
    eventDescription: {
      fontSize: '14px',
      color: '#6b7280',
      marginBottom: '16px',
      lineHeight: '1.5'
    },
    eventDetails: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '12px',
      marginBottom: '16px'
    },
    detailItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '14px',
      color: '#4b5563'
    },
    approvalNote: {
      backgroundColor: '#f0f9f4',
      border: '1px solid #bbf7d0',
      borderRadius: '6px',
      padding: '12px',
      fontSize: '14px',
      color: '#166534',
      marginBottom: '16px',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '8px'
    },
    actionButtons: {
      display: 'flex',
      gap: '12px',
      justifyContent: 'flex-end'
    },
    registerButton: {
      backgroundColor: '#dc2626',
      color: 'white',
      border: 'none',
      padding: '10px 20px',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'background-color 0.2s'
    },
    registerButtonDisabled: {
      backgroundColor: '#9ca3af', // Gray color
      color: '#ffffff',
      border: 'none',
      padding: '10px 20px',
      borderRadius: '6px',
      cursor: 'not-allowed',
      fontSize: '14px',
      fontWeight: '500',
      opacity: 0.6
    },
    registeredButton: {
      backgroundColor: '#10b981',
      color: 'white',
      border: 'none',
      padding: '10px 20px',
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
      padding: '10px 20px',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    viewButton: {
      backgroundColor: 'transparent',
      color: '#6b7280',
      border: '1px solid #d1d5db',
      padding: '10px 20px',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500'
    },
    icon: {
      width: '16px',
      height: '16px',
      flexShrink: 0
    },
    checkIcon: {
      width: '14px',
      height: '14px'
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
            Loading donation events...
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
            <h1 style={styles.title}>Donation Events</h1>
            <p style={styles.subtitle}>Events approved by administrators - ready for donor registration</p>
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
                You are currently not eligible to register for any donation events or blood requests. You must wait 3 months (90 days) from your last donation before you can donate again. All registration buttons are disabled.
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
                You have an active blood request assignment. You cannot register for any events or other blood requests until you complete or cancel your current assignment. All registration buttons are disabled.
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
                You are currently registered for an event. You can only register for one event or blood request at a time. All other registration buttons are disabled. Cancel your current registration if you want to register for a different event.
              </div>
            </div>
          </div>
        )}

        <div style={styles.filtersContainer}>
          <button
            style={{
              ...styles.filterButton,
              ...(filter === 'all' ? styles.activeFilter : {})
            }}
            onClick={() => setFilter('all')}
          >
            All Events
          </button>
          <button
            style={{
              ...styles.filterButton,
              ...(filter === 'available' ? styles.activeFilter : {})
            }}
            onClick={() => setFilter('available')}
          >
            Available
          </button>
          <button
            style={{
              ...styles.filterButton,
              ...(filter === 'registered' ? styles.activeFilter : {})
            }}
            onClick={() => setFilter('registered')}
          >
            Registered
          </button>
        </div>

        <div style={styles.eventsGrid}>
          {filteredEvents.length === 0 ? (
            <div style={styles.noResults}>
              No events found matching your criteria.
            </div>
          ) : (
            filteredEvents.map((event) => {
              // Check if this specific event card should appear disabled
              const isThisEventRegistered = event.isRegistered;
              const shouldShowDisabled = !eligibilityInfo.canRegister && !isThisEventRegistered;

              return (
                <div 
                  key={event.id} 
                  style={{
                    ...styles.eventCard,
                    ...(isThisEventRegistered ? styles.eventCardRegistered : {}),
                    ...(shouldShowDisabled ? styles.eventCardDisabled : {})
                  }}
                >
                  <div style={styles.eventHeader}>
                    <h3 style={styles.eventTitle}>{event.title}</h3>
                    <span style={styles.statusBadge}>{event.status}</span>
                  </div>

                  <p style={styles.eventDescription}>{event.description}</p>

                  <div style={styles.eventDetails}>
                    <div style={styles.detailItem}>
                      <Users style={styles.icon} />
                      <span>Organized by: {event.organizer}</span>
                    </div>
                    <div style={styles.detailItem}>
                      <Calendar style={styles.icon} />
                      <span>{event.date} • {event.time}</span>
                    </div>
                    <div style={styles.detailItem}>
                      <MapPin style={styles.icon} />
                      <span>{event.location}</span>
                    </div>
                  </div>

                  {event.approvalNote && (
                    <div style={styles.approvalNote}>
                      <CheckCircle style={styles.checkIcon} />
                      <span>{event.approvalNote}</span>
                    </div>
                  )}

                  <div style={styles.actionButtons}>
                    <button style={styles.viewButton}>
                      View Details
                    </button>
                    {isThisEventRegistered ? (
                      <>
                        <button style={styles.registeredButton}>
                          <CheckCircle style={styles.checkIcon} />
                          Registered
                        </button>
                        <button 
                          style={styles.cancelButton}
                          onClick={() => handleCancelRegistration(event.id)}
                        >
                          <X style={styles.checkIcon} />
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button 
                        style={eligibilityInfo.canRegister ? styles.registerButton : styles.registerButtonDisabled}
                        onClick={() => handleRegisterForEvent(event.id)}
                        disabled={!eligibilityInfo.canRegister}
                        onMouseEnter={(e) => {
                          if (eligibilityInfo.canRegister) {
                            e.target.style.backgroundColor = '#b91c1c';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (eligibilityInfo.canRegister) {
                            e.target.style.backgroundColor = '#dc2626';
                          }
                        }}
                        title={!eligibilityInfo.canRegister ? 'You cannot register for this event at this time' : 'Register for this event'}
                      >
                        {eligibilityInfo.canRegister ? 'Register' : 'Not Available'}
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

export default DonorEvents;
import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Users, Eye, Download, FileText, Heart } from 'lucide-react';
import { organizationService } from '../../services/organizationService';
import { useUser } from '../../context/UserContext';

const OrganizationHistory = () => {
  const { user } = useUser();
  const userId = user?.userId;
  
  const [eventHistory, setEventHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  const fetchEventHistory = async () => {
    if (!userId) {
      setError('User not authenticated');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const data = await organizationService.getEventHistory(userId);
      setEventHistory(data.events || []);
    } catch (err) {
      console.error('Error fetching event history:', err);
      setError(err.response?.data?.message || 'Failed to load event history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchEventHistory();
    }
  }, [userId]);

  const handleExportReport = async (eventId) => {
    try {
      const data = await organizationService.exportEventReport(eventId);
      alert(data.message || 'Report export feature is under development');
    } catch (err) {
      console.error('Error exporting report:', err);
      alert(err.response?.data?.message || 'Failed to export report');
    }
  };

  const handleDownloadCertificate = async (eventId) => {
    try {
      const data = await organizationService.getEventCertificate(eventId);
      alert(data.message || 'Certificate download feature is under development');
    } catch (err) {
      console.error('Error downloading certificate:', err);
      alert(err.response?.data?.message || 'Failed to download certificate');
    }
  };

  const handleViewReport = (eventId) => {
    console.log('View report for event:', eventId);
    alert('Detailed report view coming soon!');
  };

  const filteredEvents = eventHistory.filter(event => {
    if (filter === 'completed') return event.status === 'Completed';
    if (filter === 'cancelled') return event.status === 'Cancelled';
    return true;
  });

  const stats = {
    totalEvents: eventHistory.length,
    completedEvents: eventHistory.filter(e => e.status === 'Completed').length,
    totalDonors: eventHistory.reduce((sum, e) => sum + (e.actualDonors || 0), 0),
    totalDonations: eventHistory.reduce((sum, e) => sum + (e.donationsCollected || 0), 0)
  };

  const getProgressColor = (successRate) => {
    const rate = parseInt(successRate.replace('%', ''));
    if (rate >= 80) return '#10b981';
    if (rate >= 60) return '#f59e0b';
    return '#ef4444';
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
    exportButton: {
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
    statsContainer: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px',
      marginBottom: '24px'
    },
    statCard: {
      backgroundColor: 'white',
      borderRadius: '8px',
      padding: '20px',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
      border: '1px solid #e5e7eb',
      textAlign: 'center'
    },
    statValue: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#dc2626',
      marginBottom: '4px'
    },
    statLabel: {
      fontSize: '14px',
      color: '#6b7280'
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
      border: '1px solid #dc2626'
    },
    historyGrid: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    },
    historyCard: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
      border: '1px solid #e5e7eb',
      padding: '24px'
    },
    cardHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '12px',
      flexWrap: 'wrap',
      gap: '12px'
    },
    eventTitle: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#111827',
      marginBottom: '4px'
    },
    eventDate: {
      fontSize: '14px',
      color: '#6b7280',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    statusBadge: {
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: '500'
    },
    completedBadge: {
      backgroundColor: '#dcfce7',
      color: '#166534',
      border: '1px solid #bbf7d0'
    },
    cancelledBadge: {
      backgroundColor: '#fee2e2',
      color: '#dc2626',
      border: '1px solid #fecaca'
    },
    eventDetails: {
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
    progressContainer: {
      marginBottom: '16px'
    },
    progressLabel: {
      fontSize: '14px',
      color: '#374151',
      marginBottom: '8px',
      fontWeight: '500'
    },
    progressBar: {
      width: '100%',
      height: '8px',
      backgroundColor: '#f3f4f6',
      borderRadius: '4px',
      overflow: 'hidden'
    },
    progressFill: {
      height: '100%',
      borderRadius: '4px',
      transition: 'width 0.3s ease'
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
    reportButton: {
      backgroundColor: '#3b82f6',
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
    certificateButton: {
      backgroundColor: '#10b981',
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
      width: '14px',
      height: '14px',
      flexShrink: 0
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
          <div style={styles.loadingContainer}>
            Loading event history...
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
            <h1 style={styles.title}>Event History</h1>
            <p style={styles.subtitle}>Complete history of your organization's blood donation events</p>
          </div>
          <button style={styles.exportButton} onClick={() => alert('Export all reports coming soon!')}>
            <FileText size={16} />
            Export Report
          </button>
        </div>

        {error && (
          <div style={styles.errorContainer}>
            <div style={styles.errorText}>{error}</div>
            <button style={styles.retryButton} onClick={fetchEventHistory}>
              Retry
            </button>
          </div>
        )}

        <div style={styles.statsContainer}>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.totalEvents}</div>
            <div style={styles.statLabel}>Total Events</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.completedEvents}</div>
            <div style={styles.statLabel}>Completed Events</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.totalDonors}</div>
            <div style={styles.statLabel}>Total Donors</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.totalDonations}</div>
            <div style={styles.statLabel}>Total Donations</div>
          </div>
        </div>

        <div style={styles.filtersContainer}>
          <button
            style={{...styles.filterButton, ...(filter === 'all' ? styles.activeFilter : {})}}
            onClick={() => setFilter('all')}
          >
            All Events
          </button>
          <button
            style={{...styles.filterButton, ...(filter === 'completed' ? styles.activeFilter : {})}}
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
          <button
            style={{...styles.filterButton, ...(filter === 'cancelled' ? styles.activeFilter : {})}}
            onClick={() => setFilter('cancelled')}
          >
            Cancelled
          </button>
        </div>

        <div style={styles.historyGrid}>
          {filteredEvents.length === 0 ? (
            <div style={styles.noResults}>
              No events found matching your criteria.
            </div>
          ) : (
            filteredEvents.map((event) => (
              <div key={event.id} style={styles.historyCard}>
                <div style={styles.cardHeader}>
                  <div>
                    <h3 style={styles.eventTitle}>{event.title}</h3>
                    <div style={styles.eventDate}>
                      <Calendar style={styles.icon} />
                      {event.date}
                    </div>
                  </div>
                  <span style={{
                    ...styles.statusBadge,
                    ...(event.status === 'Completed' ? styles.completedBadge : styles.cancelledBadge)
                  }}>
                    {event.status}
                  </span>
                </div>

                <div style={styles.eventDetails}>
                  <div style={styles.detailItem}>
                    <MapPin style={styles.icon} />
                    <span>{event.location}</span>
                  </div>
                  <div style={styles.detailItem}>
                    <Users style={styles.icon} />
                    <span>Target: {event.targetDonors} donors</span>
                  </div>
                  <div style={styles.detailItem}>
                    <Heart style={styles.icon} />
                    <span>Achieved: {event.actualDonors} donations</span>
                  </div>
                </div>

                {event.status === 'Completed' && (
                  <div style={styles.progressContainer}>
                    <div style={styles.progressLabel}>Success Rate: {event.successRate}</div>
                    <div style={styles.progressBar}>
                      <div 
                        style={{
                          ...styles.progressFill,
                          width: event.successRate,
                          backgroundColor: getProgressColor(event.successRate)
                        }}
                      />
                    </div>
                  </div>
                )}

                <div style={styles.actionButtons}>
                  <button style={styles.viewButton} onClick={() => handleViewReport(event.id)}>
                    <Eye style={styles.icon} />
                    View Report
                  </button>
                  {event.status === 'Completed' && (
                    <>
                      <button style={styles.reportButton} onClick={() => handleExportReport(event.id)}>
                        <Download style={styles.icon} />
                        Export Report
                      </button>
                      <button style={styles.certificateButton} onClick={() => handleDownloadCertificate(event.id)}>
                        <Download style={styles.icon} />
                        Certificate
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default OrganizationHistory;
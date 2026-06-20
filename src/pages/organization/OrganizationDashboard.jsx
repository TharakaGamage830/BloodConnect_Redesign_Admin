import React, { useState, useEffect } from 'react';
import { Calendar, Heart, Clock, Users, Plus, Eye } from 'lucide-react';
import { useUser } from '../../context/UserContext';
import { organizationService } from '../../services/organizationService';

const OrganizationDashboard = () => {
  const { user } = useUser();
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalEvents: 0,
      activeEvents: 0,
      pendingApprovals: 0,
      totalDonors: 0
    },
    upcomingEvents: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      // Check if user exists and has valid userId
      if (!user || !user.userId || user.userId === 'undefined' || user.userId === 'null') {
        setError('User not logged in');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data = await organizationService.getDashboard(user.userId);
        setDashboardData(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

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
      marginBottom: '32px'
    },
    title: {
      fontSize: '28px',
      fontWeight: 'bold',
      color: '#111827',
      marginBottom: '8px'
    },
    subtitle: {
      fontSize: '16px',
      color: '#6b7280'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '20px',
      marginBottom: '32px'
    },
    statCard: {
      backgroundColor: 'white',
      borderRadius: '8px',
      padding: '20px',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      border: '1px solid #e5e7eb',
      display: 'flex',
      alignItems: 'center',
      gap: '16px'
    },
    statIcon: {
      width: '48px',
      height: '48px',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    totalEventsIcon: {
      backgroundColor: '#dbeafe',
      color: '#1d4ed8'
    },
    activeEventsIcon: {
      backgroundColor: '#fecaca',
      color: '#dc2626'
    },
    pendingIcon: {
      backgroundColor: '#fef3c7',
      color: '#d97706'
    },
    donorsIcon: {
      backgroundColor: '#dcfce7',
      color: '#16a34a'
    },
    statContent: {
      flex: 1
    },
    statValue: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#111827'
    },
    statLabel: {
      fontSize: '14px',
      color: '#6b7280',
      marginTop: '4px'
    },
    mainContent: {
      display: 'grid',
      gridTemplateColumns: '2fr 1fr',
      gap: '24px'
    },
    upcomingSection: {
      backgroundColor: 'white',
      borderRadius: '8px',
      padding: '24px',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      border: '1px solid #e5e7eb',
      height: 'fit-content'
    },
    upcomingHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '16px'
    },
    sectionTitle: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#111827',
      marginBottom: '16px'
    },
    viewCalendarButton: {
      backgroundColor: 'transparent',
      color: '#6b7280',
      border: '1px solid #d1d5db',
      padding: '6px 12px',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '12px',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    eventCard: {
      padding: '16px',
      border: '1px solid #e5e7eb',
      borderRadius: '6px',
      marginBottom: '12px'
    },
    eventTitle: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#111827',
      marginBottom: '8px'
    },
    eventDetails: {
      fontSize: '14px',
      color: '#6b7280',
      marginBottom: '8px'
    },
    approvedBadge: {
      display: 'inline-block',
      padding: '2px 8px',
      backgroundColor: '#dcfce7',
      color: '#166534',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: '500'
    },
    noEvents: {
      textAlign: 'center',
      color: '#6b7280',
      fontSize: '14px',
      fontStyle: 'italic'
    },
    loadingContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '200px',
      fontSize: '16px',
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
      color: '#dc2626'
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.maxWidth}>
          <div style={styles.loadingContainer}>
            Loading dashboard...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.maxWidth}>
        <div style={styles.header}>
          <h1 style={styles.title}>Organization Dashboard</h1>
          <p style={styles.subtitle}>Manage your blood donation events and campaigns</p>
        </div>

        {error && (
          <div style={styles.errorContainer}>
            <div style={styles.errorText}>{error}</div>
          </div>
        )}

        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={{...styles.statIcon, ...styles.totalEventsIcon}}>
              <Calendar size={24} />
            </div>
            <div style={styles.statContent}>
              <div style={styles.statValue}>{dashboardData.stats.totalEvents}</div>
              <div style={styles.statLabel}>Total Events<br />All time</div>
            </div>
          </div>

          <div style={styles.statCard}>
            <div style={{...styles.statIcon, ...styles.activeEventsIcon}}>
              <Heart size={24} />
            </div>
            <div style={styles.statContent}>
              <div style={styles.statValue}>{dashboardData.stats.activeEvents}</div>
              <div style={styles.statLabel}>Active Events<br />Upcoming/Ongoing</div>
            </div>
          </div>

          <div style={styles.statCard}>
            <div style={{...styles.statIcon, ...styles.pendingIcon}}>
              <Clock size={24} />
            </div>
            <div style={styles.statContent}>
              <div style={styles.statValue}>{dashboardData.stats.pendingApprovals}</div>
              <div style={styles.statLabel}>Pending Approval<br />Awaiting review</div>
            </div>
          </div>

          <div style={styles.statCard}>
            <div style={{...styles.statIcon, ...styles.donorsIcon}}>
              <Users size={24} />
            </div>
            <div style={styles.statContent}>
              <div style={styles.statValue}>{dashboardData.stats.totalDonors}</div>
              <div style={styles.statLabel}>Total Donors<br />Lifetime reach</div>
            </div>
          </div>
        </div>

        <div style={styles.mainContent}>
          <div style={styles.upcomingSection}>
            <div style={styles.upcomingHeader}>
              <h2 style={styles.sectionTitle}>Upcoming Events</h2>
              <button style={styles.viewCalendarButton}>
                <Eye size={14} />
                View Calendar
              </button>
            </div>
            
            {dashboardData.upcomingEvents.length === 0 ? (
              <div style={styles.noEvents}>
                You have 0 upcoming approved event(s).
              </div>
            ) : (
              dashboardData.upcomingEvents.map(event => (
                <div key={event.id} style={styles.eventCard}>
                  <div style={styles.eventTitle}>{event.title}</div>
                  <div style={styles.eventDetails}>
                    {event.date} • {event.time}
                  </div>
                  <div style={styles.eventDetails}>
                    Expected: {event.expectedDonors} donors
                  </div>
                  <span style={styles.approvedBadge}>{event.status}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrganizationDashboard;
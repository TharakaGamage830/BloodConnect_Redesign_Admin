import React, { useState, useEffect } from 'react';
import { Heart, Droplets, Users } from 'lucide-react';
import { donorService } from '../../services/donorService';
import { useUser } from '../../context/UserContext';

const DonorDashboard = () => {
  const { user } = useUser();
  const [dashboardData, setDashboardData] = useState({
    donationStatus: {
      status: 'Loading...',
      isEligible: false,
      donationsThisYear: 0
    },
    totalDonations: 0,
    livesImpacted: 0,
    bloodCompatibility: {
      donorBloodType: '',
      compatibleTypes: []
    },
    badges: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Get user ID from context first, fallback to storage
        const userId = user?.userId || localStorage.getItem('userId');

        if (!userId) {
          setError('User not authenticated. Please log in again.');
          window.location.href = '/login';
          return;
        }

        // Use service layer to fetch dashboard data
        const data = await donorService.getDashboard(userId);
        
        // Map API response to dashboard state
        setDashboardData({
          donationStatus: {
            status: data.donationStatus.isEligible ? 'Eligible to Donate' : 'Not Eligible',
            isEligible: data.donationStatus.isEligible,
            donationsThisYear: data.donationStatus.donationsThisYear || 0,
            daysUntilEligible: data.donationStatus.daysUntilEligible || 0,  
            lastDonationDate: data.donationStatus.lastDonationDate || null 
          },
          totalDonations: data.totalDonations || 0,
          livesImpacted: data.livesImpacted || 0,
          bloodCompatibility: {
            donorBloodType: data.bloodType || 'Unknown',
            compatibleTypes: data.compatibleBloodTypes || []
          },
          badges: data.badges || []
        });

        setError(null);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);

        // Handle different error types
        if (err.response?.status === 403) {
          setError('Access denied. Your donor account may not be approved yet.');
        } else if (err.response?.status === 401) {
          setError('Session expired. Please log in again.');
          setTimeout(() => {
            window.location.href = '/login';
          }, 2000);
        } else if (err.response?.status === 404) {
          setError('Donor profile not found.');
        } else {
          setError(err.response?.data?.message || 'Failed to load dashboard data. Please try again.');
        }

        // Set fallback data on error
        setDashboardData({
          donationStatus: {
            status: 'Unable to load',
            isEligible: false,
            donationsThisYear: 0,
            daysUntilEligible: 0,
            lastDonationDate: null
          },
          totalDonations: 0,
          livesImpacted: 0,
          bloodCompatibility: {
            donorBloodType: 'Unknown',
            compatibleTypes: []
          },
          badges: []
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  const handleRetry = () => {
    window.location.reload();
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
      fontSize: '14px',
      fontWeight: '500'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '24px',
      marginBottom: '32px'
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      border: '1px solid #e5e7eb',
      padding: '24px'
    },
    cardHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '16px'
    },
    statusContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    statusIndicator: {
      width: '32px',
      height: '32px',
      backgroundColor: '#dcfce7',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    statusIndicatorIneligible: {
      width: '32px',
      height: '32px',
      backgroundColor: '#fee2e2',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    statusDot: {
      width: '12px',
      height: '12px',
      backgroundColor: '#10b981',
      borderRadius: '50%'
    },
    statusDotIneligible: {
      width: '12px',
      height: '12px',
      backgroundColor: '#ef4444',
      borderRadius: '50%'
    },
    cardLabel: {
      fontSize: '14px',
      fontWeight: '500',
      color: '#6b7280'
    },
    cardValue: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#111827',
      marginBottom: '4px'
    },
    cardSubtext: {
      fontSize: '14px',
      fontWeight: '500',
      color: '#10b981'
    },
    cardSubtextRed: {
      fontSize: '14px',
      fontWeight: '500',
      color: '#ef4444'
    },
    cardSubtextGray: {
      fontSize: '14px',
      color: '#6b7280'
    },
    bloodSection: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      border: '1px solid #e5e7eb',
      padding: '24px'
    },
    sectionTitle: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#111827',
      marginBottom: '16px'
    },
    bloodDescription: {
      marginBottom: '16px',
      fontSize: '14px'
    },
    bloodGroup: {
      fontWeight: '600',
      color: '#dc2626'
    },
    descriptionText: {
      color: '#6b7280'
    },
    bloodTypesContainer: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '12px'
    },
    bloodType: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '48px',
      height: '48px',
      borderRadius: '8px',
      border: '2px solid #fecaca',
      backgroundColor: '#fef2f2',
      color: '#b91c1c',
      fontWeight: '600',
      fontSize: '14px'
    },
    icon: {
      width: '20px',
      height: '20px'
    },
    heartIcon: {
      color: '#f87171'
    },
    dropletIcon: {
      color: '#ef4444'
    },
    usersIcon: {
      color: '#ec4899'
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.maxWidth}>
          <div style={styles.loadingContainer}>
            Loading dashboard data...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.maxWidth}>
        {error && (
          <div style={styles.errorContainer}>
            <div style={styles.errorText}>{error}</div>
            <button style={styles.retryButton} onClick={handleRetry}>
              Retry
            </button>
          </div>
        )}

        {/* Header Stats */}
        <div style={styles.statsGrid}>
          {/* Donation Status */}
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={styles.statusContainer}>
                <div style={dashboardData.donationStatus.isEligible ? styles.statusIndicator : styles.statusIndicatorIneligible}>
                  <div style={dashboardData.donationStatus.isEligible ? styles.statusDot : styles.statusDotIneligible}></div>
                </div>
                <span style={styles.cardLabel}>Donation Status</span>
              </div>
              <Heart style={{ ...styles.icon, ...styles.heartIcon }} />
            </div>
            <div style={styles.cardValue}>{dashboardData.donationStatus.status}</div>
            <div style={dashboardData.donationStatus.isEligible ? styles.cardSubtext : styles.cardSubtextRed}>
              {dashboardData.donationStatus.donationsThisYear} donation{dashboardData.donationStatus.donationsThisYear !== 1 ? 's' : ''} this year
            </div>
          </div>


          {/* Waiting Period Progress */}
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <span style={styles.cardLabel}>Donation Progress</span>
            </div>
            {dashboardData.donationStatus.isEligible ? (
              <div>
                <div style={{ ...styles.cardValue, color: '#10b981' }}>100% Eligible</div>
                <div style={styles.cardSubtext}>You are ready to save lives today!</div>
                <div style={{
                  width: '100%',
                  height: '8px',
                  backgroundColor: '#dcfce7',
                  borderRadius: '4px',
                  marginTop: '12px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: '100%',
                    height: '100%',
                    backgroundColor: '#10b981'
                  }}></div>
                </div>
              </div>
            ) : (
              <div>
                <div style={styles.cardValue}>
                  {dashboardData.donationStatus.daysUntilEligible || 90} days
                </div>
                <div style={styles.cardSubtextRed}>Cooldown Period</div>

                <div style={{
                  width: '100%',
                  height: '8px',
                  backgroundColor: '#f3f4f6',
                  borderRadius: '4px',
                  marginTop: '12px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${Math.max(5, Math.min(100, ((90 - (dashboardData.donationStatus.daysUntilEligible || 0)) / 90) * 100))}%`,
                    height: '100%',
                    backgroundColor: '#ef4444',
                    transition: 'width 0.3s ease'
                  }}></div>
                </div>

                <div style={{ ...styles.cardSubtextGray, marginTop: '8px', fontSize: '12px' }}>
                  {Math.round(((90 - (dashboardData.donationStatus.daysUntilEligible || 0)) / 90) * 100)}% of cooldown completed
                </div>
              </div>
            )}
          </div>


          {/* Total Donations */}
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <span style={styles.cardLabel}>Total Donations</span>
              <Droplets style={{ ...styles.icon, ...styles.dropletIcon }} />
            </div>
            <div style={styles.cardValue}>{dashboardData.totalDonations}</div>
            <div style={styles.cardSubtextGray}>Lifetime contributions</div>
          </div>
        </div>

        {/* Earned Badges Section */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '24px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          border: '1px solid #e5e7eb',
          marginBottom: '24px'
        }}>
          <h2 style={styles.sectionTitle}>Your Achieved Badges</h2>
          {dashboardData.badges && dashboardData.badges.length > 0 ? (
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              {dashboardData.badges.map(badge => {
                let badgeStyle = {
                  padding: '12px 18px',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                  border: '2px solid'
                };
                let badgeIcon = '🎖️';
                
                if (badge === 'First Drop') {
                  badgeStyle = {
                    ...badgeStyle,
                    backgroundColor: '#fee2e2',
                    borderColor: '#fca5a5',
                    color: '#991b1b'
                  };
                  badgeIcon = '💧';
                } else if (badge === 'Life Saver') {
                  badgeStyle = {
                    ...badgeStyle,
                    backgroundColor: '#eff6ff',
                    borderColor: '#bfdbfe',
                    color: '#1e40af'
                  };
                  badgeIcon = '🛡️';
                } else if (badge === 'Hero') {
                  badgeStyle = {
                    ...badgeStyle,
                    backgroundColor: '#fef3c7',
                    borderColor: '#fcd34d',
                    color: '#92400e'
                  };
                  badgeIcon = '🦸';
                }

                return (
                  <div key={badge} style={badgeStyle}>
                    <span style={{ fontSize: '20px' }}>{badgeIcon}</span>
                    <span>{badge}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ color: '#6b7280', fontSize: '14px' }}>
              Complete your first blood donation to start earning achievement badges!
            </div>
          )}
        </div>

        {/* Blood Compatibility Section */}
        <div style={styles.bloodSection}>
          <h2 style={styles.sectionTitle}>Your Blood Compatibility</h2>
          <div style={styles.bloodDescription}>
            <span style={styles.descriptionText}>Your blood group </span>
            <span style={styles.bloodGroup}>{dashboardData.bloodCompatibility.donorBloodType}</span>
            <span style={styles.descriptionText}> can help patients with:</span>
          </div>

          {dashboardData.bloodCompatibility.compatibleTypes.length > 0 ? (
            <div style={styles.bloodTypesContainer}>
              {dashboardData.bloodCompatibility.compatibleTypes.map((bloodType) => (
                <div key={bloodType} style={styles.bloodType}>
                  {bloodType}
                </div>
              ))}
            </div>
          ) : (
            <div style={styles.descriptionText}>
              No compatibility information available
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DonorDashboard;
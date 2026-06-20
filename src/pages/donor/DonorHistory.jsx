import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Droplets, CheckCircle, Clock } from 'lucide-react';
import { donorService } from '../../services/donorService';
import { useUser } from '../../context/UserContext';
import { jsPDF } from 'jspdf';

const DonorHistory = () => {
  const { user } = useUser();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [eligibilityData, setEligibilityData] = useState({
    lastDonationDate: null,
    daysWaited: 0,
    daysRemaining: 90,
    isEligible: true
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

        // Fetch donation history
        const historyData = await donorService.getDonationHistory(userId);
        setDonations(historyData.donations || []);

        // Fetch dashboard data to get eligibility info
        const dashboardData = await donorService.getDashboard(userId);
        
        // Calculate progress for the waiting period (90 days)
        if (historyData.donations && historyData.donations.length > 0) {
          const lastDonation = historyData.donations[0]; // Most recent (sorted by date desc)
          const lastDonationDate = new Date(lastDonation.date);
          const today = new Date();
          const daysSinceLastDonation = Math.floor((today - lastDonationDate) / (1000 * 60 * 60 * 24));
          const daysRemaining = Math.max(0, 90 - daysSinceLastDonation);
          
          setEligibilityData({
            lastDonationDate: lastDonation.date,
            daysWaited: Math.min(daysSinceLastDonation, 90),
            daysRemaining: daysRemaining,
            isEligible: dashboardData.donationStatus.isEligible
          });
        }

        setError(null);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.response?.data?.message || 'Failed to load donation history. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const filteredDonations = donations.filter(donation => {
    if (filter === 'completed') return donation.status.toLowerCase() === 'completed';
    if (filter === 'pending') return donation.status.toLowerCase() === 'pending';
    if (filter === 'scheduled') return donation.status.toLowerCase() === 'scheduled';
    return true;
  });

  const stats = {
    total: donations.length,
    completed: donations.filter(d => d.status.toLowerCase() === 'completed').length
  };

  const progressPercentage = (eligibilityData.daysWaited / 90) * 100;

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
    progressCard: {
      backgroundColor: 'white',
      borderRadius: '8px',
      padding: '20px',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      border: '1px solid #e5e7eb',
      marginBottom: '24px'
    },
    progressHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '12px'
    },
    progressTitle: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#111827'
    },
    progressStatus: {
      fontSize: '14px',
      fontWeight: '500',
      color: '#dc2626'
    },
    progressStatusEligible: {
      fontSize: '14px',
      fontWeight: '500',
      color: '#10b981'
    },
    progressBarContainer: {
      width: '100%',
      height: '24px',
      backgroundColor: '#f3f4f6',
      borderRadius: '12px',
      overflow: 'hidden',
      position: 'relative',
      marginBottom: '8px'
    },
    progressBarFill: {
      height: '100%',
      backgroundColor: '#dc2626',
      borderRadius: '12px',
      transition: 'width 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end',
      paddingRight: '8px'
    },
    progressBarFillComplete: {
      backgroundColor: '#10b981'
    },
    progressText: {
      fontSize: '12px',
      fontWeight: '600',
      color: 'white'
    },
    progressInfo: {
      fontSize: '13px',
      color: '#6b7280',
      textAlign: 'center'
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
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      border: '1px solid #e5e7eb'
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
    historyGrid: {
      display: 'flex',
      flexDirection: 'column',
      gap: '12px'
    },
    historyCard: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      border: '1px solid #e5e7eb',
      padding: '20px',
      display: 'flex',
      alignItems: 'center',
      gap: '20px'
    },
    statusIndicator: {
      width: '12px',
      height: '12px',
      borderRadius: '50%',
      backgroundColor: '#10b981',
      flexShrink: 0
    },
    pendingIndicator: {
      backgroundColor: '#f59e0b'
    },
    scheduledIndicator: {
      backgroundColor: '#3b82f6'
    },
    donationContent: {
      flex: 1,
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px',
      alignItems: 'center'
    },
    donationTitle: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#111827',
      marginBottom: '4px'
    },
    donationLocation: {
      fontSize: '14px',
      color: '#6b7280',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    donationDate: {
      fontSize: '14px',
      color: '#6b7280',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    donationDetails: {
      fontSize: '14px',
      color: '#6b7280'
    },
    bloodType: {
      fontWeight: '600',
      color: '#dc2626'
    },
    statusBadge: {
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: '500',
      backgroundColor: '#dcfce7',
      color: '#166534',
      display: 'flex',
      alignItems: 'center',
      gap: '4px'
    },
    pendingBadge: {
      backgroundColor: '#fef3c7',
      color: '#92400e'
    },
    scheduledBadge: {
      backgroundColor: '#dbeafe',
      color: '#1e40af'
    },
    icon: {
      width: '14px',
      height: '14px',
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

  const handleDownloadCertificate = (donation) => {
    try {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const width = doc.internal.pageSize.getWidth();
      const height = doc.internal.pageSize.getHeight();

      // Outer Red Border
      doc.setDrawColor(220, 38, 38);
      doc.setLineWidth(1.5);
      doc.rect(10, 10, width - 20, height - 20);

      // Inner Gold Border
      doc.setDrawColor(245, 158, 11);
      doc.setLineWidth(0.5);
      doc.rect(13, 13, width - 26, height - 26);

      // Header Text
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(28);
      doc.setTextColor(220, 38, 38);
      doc.text('CERTIFICATE OF APPRECIATION', width / 2, 45, { align: 'center' });

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(14);
      doc.setTextColor(75, 85, 99);
      doc.text('PROUDLY PRESENTED TO', width / 2, 60, { align: 'center' });

      // Donor Name
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(24);
      doc.setTextColor(31, 41, 55);
      doc.text(user?.name || 'Valued Donor', width / 2, 75, { align: 'center' });

      // Underline Name
      doc.setDrawColor(220, 38, 38);
      doc.setLineWidth(1);
      doc.line(width / 2 - 50, 78, width / 2 + 50, 78);

      // Certificate Body Text
      doc.setFont('Helvetica', 'italic');
      doc.setFontSize(14);
      doc.setTextColor(75, 85, 99);
      doc.text(
        `in recognition of your noble contribution. By donating ${donation.volume || 'one bag of'} blood,`,
        width / 2, 95, { align: 'center' }
      );
      doc.text(
        `you have played a vital role in saving multiple human lives.`,
        width / 2, 103, { align: 'center' }
      );

      // Details Block
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(31, 41, 55);
      doc.text(`Blood Group: ${donation.bloodType}`, width / 2 - 60, 130);
      doc.text(`Date of Donation: ${donation.date}`, width / 2 - 60, 140);
      doc.text(`Location: ${donation.location}`, width / 2 - 60, 150);

      // Signature Lines
      doc.setFont('Helvetica', 'normal');
      doc.setDrawColor(156, 163, 175);
      doc.line(width / 2 + 30, 145, width / 2 + 80, 145);
      doc.text('Authorized Signature', width / 2 + 55, 152, { align: 'center' });

      // Footer brand
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(220, 38, 38);
      doc.text('BloodConnect', width / 2, 185, { align: 'center' });
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(156, 163, 175);
      doc.text('Connecting donors, saving lives', width / 2, 192, { align: 'center' });

      doc.save(`BloodConnect_Certificate_${donation.id}.pdf`);
    } catch (pdfErr) {
      console.error('Error generating PDF certificate:', pdfErr);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  const getStatusStyles = (status) => {
    const statusLower = status.toLowerCase();
    if (statusLower === 'completed') return { badge: styles.statusBadge, indicator: styles.statusIndicator };
    if (statusLower === 'pending') return { badge: {...styles.statusBadge, ...styles.pendingBadge}, indicator: {...styles.statusIndicator, ...styles.pendingIndicator} };
    if (statusLower === 'scheduled') return { badge: {...styles.statusBadge, ...styles.scheduledBadge}, indicator: {...styles.statusIndicator, ...styles.scheduledIndicator} };
    return { badge: styles.statusBadge, indicator: styles.statusIndicator };
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.maxWidth}>
          <div style={styles.loadingContainer}>
            Loading donation history...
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
            <h1 style={styles.title}>Donation History</h1>
            <p style={styles.subtitle}>Your complete donation record and impact</p>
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

        {/* Waiting Period Progress */}
        {eligibilityData.lastDonationDate && (
          <div style={styles.progressCard}>
            <div style={styles.progressHeader}>
              <span style={styles.progressTitle}>Donation Eligibility Progress</span>
              <span style={eligibilityData.isEligible ? styles.progressStatusEligible : styles.progressStatus}>
                {eligibilityData.isEligible ? 'Eligible Now' : `${eligibilityData.daysRemaining} days remaining`}
              </span>
            </div>
            <div style={styles.progressBarContainer}>
              <div 
                style={{
                  ...styles.progressBarFill,
                  ...(eligibilityData.isEligible ? styles.progressBarFillComplete : {}),
                  width: `${Math.min(progressPercentage, 100)}%`
                }}
              >
                {progressPercentage >= 20 && (
                  <span style={styles.progressText}>
                    {eligibilityData.daysWaited} / 90 days
                  </span>
                )}
              </div>
            </div>
            <div style={styles.progressInfo}>
              {eligibilityData.isEligible 
                ? 'You are now eligible to donate blood again'
                : `You need to wait ${eligibilityData.daysRemaining} more days before your next donation (90 days waiting period)`
              }
            </div>
          </div>
        )}

        {/* Statistics */}
        <div style={styles.statsContainer}>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.total}</div>
            <div style={styles.statLabel}>Total Donations</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.completed}</div>
            <div style={styles.statLabel}>Completed</div>
          </div>
        </div>

        {/* Filters */}
        <div style={styles.filtersContainer}>
          <button
            style={{
              ...styles.filterButton,
              ...(filter === 'all' ? styles.activeFilter : {})
            }}
            onClick={() => setFilter('all')}
          >
            All Donations
          </button>
          <button
            style={{
              ...styles.filterButton,
              ...(filter === 'completed' ? styles.activeFilter : {})
            }}
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
          <button
            style={{
              ...styles.filterButton,
              ...(filter === 'pending' ? styles.activeFilter : {})
            }}
            onClick={() => setFilter('pending')}
          >
            Pending
          </button>
          <button
            style={{
              ...styles.filterButton,
              ...(filter === 'scheduled' ? styles.activeFilter : {})
            }}
            onClick={() => setFilter('scheduled')}
          >
            Scheduled
          </button>
        </div>

        {/* Donation History */}
        <div style={styles.historyGrid}>
          {filteredDonations.length === 0 ? (
            <div style={styles.noResults}>
              No donations found matching your criteria.
            </div>
          ) : (
            filteredDonations.map((donation) => {
              const statusStyles = getStatusStyles(donation.status);
              return (
                <div key={donation.id} style={styles.historyCard}>
                  <div style={statusStyles.indicator}></div>
                  
                  <div style={styles.donationContent}>
                    <div>
                      <div style={styles.donationTitle}>{donation.title}</div>
                      <div style={styles.donationLocation}>
                        <MapPin style={styles.icon} />
                        {donation.location}
                      </div>
                    </div>
                    
                    <div style={styles.donationDate}>
                      <Calendar style={styles.icon} />
                      {donation.date}
                    </div>
                    
                    <div style={styles.donationDetails}>
                      <div style={styles.bloodType}>{donation.bloodType}</div>
                      <div>{donation.volume}</div>
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                      <div style={statusStyles.badge}>
                        {donation.status.toLowerCase() === 'completed' && <CheckCircle style={styles.icon} />}
                        {donation.status.toLowerCase() === 'pending' && <Clock style={styles.icon} />}
                        {donation.status}
                      </div>
                      {donation.status.toLowerCase() === 'completed' && (
                        <button
                          onClick={() => handleDownloadCertificate(donation)}
                          style={{
                            backgroundColor: '#10b981',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            padding: '6px 12px',
                            fontSize: '11px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            marginTop: '4px',
                            transition: 'background-color 0.2s'
                          }}
                          onMouseEnter={(e) => e.target.style.backgroundColor = '#059669'}
                          onMouseLeave={(e) => e.target.style.backgroundColor = '#10b981'}
                        >
                          Certificate PDF
                        </button>
                      )}
                    </div>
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

export default DonorHistory;
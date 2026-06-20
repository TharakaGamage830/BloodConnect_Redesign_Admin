import React, { useState, useEffect } from 'react';
import { FileText, Eye, Download, Calendar, Users, Building, RefreshCw } from 'lucide-react';
import { bloodBankService } from '../../services/bloodBankService';

const BloodBankHistory = () => {
  const [requestHistory, setRequestHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  const userId = localStorage.getItem('userId') || '1';

  const fetchRequestHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await bloodBankService.getRequestHistory(userId);
      setRequestHistory(data.requests || []);
    } catch (err) {
      console.error('Error fetching request history:', err);
      setError('Failed to load request history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequestHistory();
  }, []);

  const handleExportHistory = async () => {
    try {
      await bloodBankService.exportHistory();
      alert('Export functionality will download the file when backend is ready.');
    } catch (err) {
      console.error('Error exporting history:', err);
      alert('Failed to export history. Please try again.');
    }
  };

  const handleDownloadReceipt = async (requestId) => {
    try {
      await bloodBankService.downloadReceipt(requestId);
      alert('Receipt download will start when backend is ready.');
    } catch (err) {
      console.error('Error downloading receipt:', err);
      alert('Failed to download receipt. Please try again.');
    }
  };

  const filteredHistory = requestHistory.filter(request => {
    if (filter === 'fulfilled') return request.status === 'fulfilled';
    if (filter === 'cancelled') return request.status === 'cancelled';
    return true;
  });

  const stats = {
    totalRequests: requestHistory.length,
    fulfilledRequests: requestHistory.filter(r => r.status === 'fulfilled').length,
    cancelledRequests: requestHistory.filter(r => r.status === 'cancelled').length,
    totalUnitsReceived: requestHistory
      .filter(r => r.status === 'fulfilled')
      .reduce((sum, r) => sum + (r.unitsRequested || 0), 0)
  };

  const getStatusBadgeStyle = (status) => {
    const baseStyle = {
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: '500',
      display: 'inline-block'
    };

    switch (status) {
      case 'fulfilled':
        return {
          ...baseStyle,
          backgroundColor: '#dcfce7',
          color: '#166534',
          border: '1px solid #bbf7d0'
        };
      case 'cancelled':
        return {
          ...baseStyle,
          backgroundColor: '#fee2e2',
          color: '#dc2626',
          border: '1px solid #fecaca'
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
      gap: '12px'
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
    headerButtons: {
      display: 'flex',
      gap: '12px'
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
    exportButton: {
      backgroundColor: '#dc2626',
      color: 'white'
    },
    refreshButton: {
      backgroundColor: '#3b82f6',
      color: 'white'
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
      fontWeight: '500',
      transition: 'all 0.2s'
    },
    activeFilter: {
      backgroundColor: '#dc2626',
      color: 'white',
      borderColor: '#dc2626'
    },
    historyGrid: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    },
    historyCard: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      border: '1px solid #e5e7eb',
      padding: '20px'
    },
    cardHeader: {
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
      gap: '6px',
      transition: 'background-color 0.2s'
    },
    downloadButton: {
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
      gap: '6px',
      transition: 'background-color 0.2s'
    },
    loadingContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '400px',
      fontSize: '18px',
      color: '#6b7280',
      gap: '12px'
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
            <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
            Loading request history...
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
            <h1 style={styles.title}>Request History</h1>
            <p style={styles.subtitle}>Complete history of your blood bank's requests</p>
          </div>
          <div style={styles.headerButtons}>
            <button 
              style={{...styles.button, ...styles.refreshButton}}
              onClick={fetchRequestHistory}
              onMouseOver={(e) => e.target.style.backgroundColor = '#2563eb'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#3b82f6'}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
            <button 
              style={{...styles.button, ...styles.exportButton}}
              onClick={handleExportHistory}
              onMouseOver={(e) => e.target.style.backgroundColor = '#b91c1c'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#dc2626'}
            >
              <FileText size={16} />
              Export History
            </button>
          </div>
        </div>

        {error && (
          <div style={styles.errorContainer}>
            <div style={styles.errorText}>{error}</div>
            <button 
              style={styles.retryButton} 
              onClick={fetchRequestHistory}
            >
              Retry
            </button>
          </div>
        )}

        <div style={styles.statsContainer}>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.totalRequests}</div>
            <div style={styles.statLabel}>Total Requests</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.fulfilledRequests}</div>
            <div style={styles.statLabel}>Fulfilled Requests</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.cancelledRequests}</div>
            <div style={styles.statLabel}>Cancelled Requests</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.totalUnitsReceived}</div>
            <div style={styles.statLabel}>Total Units Received</div>
          </div>
        </div>

        <div style={styles.filtersContainer}>
          <button
            style={{
              ...styles.filterButton,
              ...(filter === 'all' ? styles.activeFilter : {})
            }}
            onClick={() => setFilter('all')}
          >
            All Requests
          </button>
          <button
            style={{
              ...styles.filterButton,
              ...(filter === 'fulfilled' ? styles.activeFilter : {})
            }}
            onClick={() => setFilter('fulfilled')}
          >
            Fulfilled
          </button>
          <button
            style={{
              ...styles.filterButton,
              ...(filter === 'cancelled' ? styles.activeFilter : {})
            }}
            onClick={() => setFilter('cancelled')}
          >
            Cancelled
          </button>
        </div>

        <div style={styles.historyGrid}>
          {filteredHistory.length === 0 ? (
            <div style={styles.noResults}>
              No request history found matching your criteria.
            </div>
          ) : (
            filteredHistory.map((request) => (
              <div key={request.id} style={styles.historyCard}>
                <div style={styles.cardHeader}>
                  <div>
                    <div style={styles.bloodGroupTitle}>
                      Blood Group: {request.bloodGroup}
                    </div>
                    <span style={getStatusBadgeStyle(request.status)}>
                      {request.status}
                    </span>
                  </div>
                </div>

                <div style={styles.requestDetails}>
                  <div style={styles.detailItem}>
                    <Users size={14} />
                    <span>Units Requested: {request.unitsRequested}</span>
                  </div>
                  <div style={styles.detailItem}>
                    <Calendar size={14} />
                    <span>Request Date: {request.requestDate}</span>
                  </div>
                  <div style={styles.detailItem}>
                    <Building size={14} />
                    <span>Supplier: {request.supplier}</span>
                  </div>
                </div>

                <div style={styles.actionButtons}>
                  <button 
                    style={styles.viewButton}
                    onMouseOver={(e) => e.target.style.backgroundColor = '#f3f4f6'}
                    onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                  >
                    <Eye size={14} />
                    View Details
                  </button>
                  {request.status === 'fulfilled' && (
                    <button 
                      style={styles.downloadButton}
                      onClick={() => handleDownloadReceipt(request.id)}
                      onMouseOver={(e) => e.target.style.backgroundColor = '#059669'}
                      onMouseOut={(e) => e.target.style.backgroundColor = '#10b981'}
                    >
                      <Download size={14} />
                      Download Receipt
                    </button>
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

export default BloodBankHistory;
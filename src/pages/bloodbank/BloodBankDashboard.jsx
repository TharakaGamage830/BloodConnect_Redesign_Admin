import React, { useState, useEffect } from 'react';
import { Droplets, AlertTriangle, Heart, TrendingUp, RefreshCw, Edit2, X, Plus, Minus } from 'lucide-react';
import { bloodBankService } from '../../services/bloodBankService';

const BloodBankDashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalBloodUnits: 0,
      criticalStock: 0,
      activeRequests: 0,
      thisMonth: 0
    },
    bloodStockStatus: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [inventoryData, setInventoryData] = useState([]);
  const [updating, setUpdating] = useState(false);

  const userId = localStorage.getItem('userId') || '1';

  // Fetch dashboard data from backend
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await bloodBankService.getDashboard(userId);
      setDashboardData(data);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch inventory data for update modal
  const fetchInventoryData = async () => {
    try {
      const data = await bloodBankService.getInventory(userId);
      // Create a map of blood types with their inventory data
      const bloodTypes = ['A+', 'A', 'B+', 'B', 'AB+', 'AB', 'O+', 'O'];
      const inventoryMap = bloodTypes.map(type => {
        const existing = data.inventory.find(inv => inv.bloodType === type);
        return {
          bloodType: type,
          units: existing?.units || 0,
          expiryDate: existing?.expiryDate || '',
          _id: existing?._id || null
        };
      });
      setInventoryData(inventoryMap);
    } catch (err) {
      console.error('Error fetching inventory:', err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleOpenUpdateModal = async () => {
    setShowUpdateModal(true);
    await fetchInventoryData();
  };



const handleUpdateInventory = async () => {
  try {
    setUpdating(true);
    
    // Update each blood type
    for (const item of inventoryData) {
      if (item._id) {
        await bloodBankService.updateInventory(item._id, {
          units: item.units,
          expiryDate: item.expiryDate
        });
      } else {
        console.error(`No inventory ID found for ${item.bloodType}. This blood bank may need inventory initialization.`);
      }
    }
    
    // Refresh dashboard
    await fetchDashboardData();
    setShowUpdateModal(false);
    setError(null);
  } catch (err) {
    console.error('Error updating inventory:', err);
    setError('Failed to update inventory. Please try again.');
  } finally {
    setUpdating(false);
  }
};

  const handleUnitsChange = (bloodType, value) => {
    setInventoryData(prev => 
      prev.map(item => 
        item.bloodType === bloodType 
          ? { ...item, units: Math.max(0, parseInt(value) || 0) }
          : item
      )
    );
  };

  const handleExpiryChange = (bloodType, value) => {
    setInventoryData(prev => 
      prev.map(item => 
        item.bloodType === bloodType 
          ? { ...item, expiryDate: value }
          : item
      )
    );
  };

  const incrementUnits = (bloodType) => {
    setInventoryData(prev => 
      prev.map(item => 
        item.bloodType === bloodType 
          ? { ...item, units: item.units + 1 }
          : item
      )
    );
  };

  const decrementUnits = (bloodType) => {
    setInventoryData(prev => 
      prev.map(item => 
        item.bloodType === bloodType 
          ? { ...item, units: Math.max(0, item.units - 1) }
          : item
      )
    );
  };

  const getBloodTypeCardStyle = (level) => {
    const baseStyle = {
      backgroundColor: 'white',
      borderRadius: '8px',
      padding: '16px',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      border: '2px solid',
      flex: 1,
      minWidth: '120px',
      transition: 'transform 0.2s, box-shadow 0.2s'
    };

    switch (level) {
      case 'normal':
        return { ...baseStyle, borderColor: '#10b981', backgroundColor: '#f0fdf4' };
      case 'low':
        return { ...baseStyle, borderColor: '#f59e0b', backgroundColor: '#fffbeb' };
      case 'critical':
        return { ...baseStyle, borderColor: '#ef4444', backgroundColor: '#fef2f2' };
      default:
        return { ...baseStyle, borderColor: '#e5e7eb' };
    }
  };

  const getStatusTextColor = (level) => {
    switch (level) {
      case 'normal': return '#166534';
      case 'low': return '#92400e';
      case 'critical': return '#dc2626';
      default: return '#374151';
    }
  };

  const getStatCardStyle = (filterType, isActive) => ({
    ...styles.statCard,
    cursor: 'pointer',
    transform: isActive ? 'scale(1.02)' : 'scale(1)',
    boxShadow: isActive 
      ? '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
      : '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
    border: isActive ? '2px solid #3b82f6' : '1px solid #e5e7eb',
    transition: 'all 0.2s'
  });

  const handleStatCardClick = (filterType) => {
    setSelectedFilter(selectedFilter === filterType ? 'all' : filterType);
  };

  const filteredBloodStock = dashboardData.bloodStockStatus.filter(blood => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'total') return true;
    if (selectedFilter === 'critical') return blood.level === 'critical';
    if (selectedFilter === 'low') return blood.level === 'low';
    if (selectedFilter === 'normal') return blood.level === 'normal';
    if (selectedFilter === 'active') return blood.level === 'low' || blood.level === 'critical';
    return true;
  });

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
      marginBottom: '32px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '16px'
    },
    headerLeft: {
      flex: 1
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
    headerButtons: {
      display: 'flex',
      gap: '12px'
    },
    button: {
      backgroundColor: '#3b82f6',
      color: 'white',
      border: 'none',
      padding: '10px 20px',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontWeight: '500',
      transition: 'background-color 0.2s'
    },
    updateButton: {
      backgroundColor: '#10b981'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '20px',
      marginBottom: '32px'
    },
    statCard: {
      backgroundColor: 'white',
      borderRadius: '8px',
      padding: '20px',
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
    totalUnitsIcon: {
      backgroundColor: '#dbeafe',
      color: '#1d4ed8'
    },
    criticalIcon: {
      backgroundColor: '#fee2e2',
      color: '#dc2626'
    },
    lowIcon: {
      backgroundColor: '#fef3c7',
      color: '#d97706'
    },
    normalIcon: {
      backgroundColor: '#d1fae5',
      color: '#059669'
    },
    activeRequestsIcon: {
      backgroundColor: '#fce7f3',
      color: '#be185d'
    },
    thisMonthIcon: {
      backgroundColor: '#dcfce7',
      color: '#16a34a'
    },
    statContent: {
      flex: 1
    },
    statValue: {
      fontSize: '28px',
      fontWeight: 'bold',
      color: '#111827'
    },
    statLabel: {
      fontSize: '14px',
      color: '#6b7280',
      marginTop: '4px'
    },
    stockSection: {
      backgroundColor: 'white',
      borderRadius: '8px',
      padding: '24px',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      border: '1px solid #e5e7eb'
    },
    sectionTitle: {
      fontSize: '20px',
      fontWeight: '600',
      color: '#111827',
      marginBottom: '8px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    filterInfo: {
      fontSize: '14px',
      color: '#6b7280',
      marginBottom: '20px',
      padding: '8px 12px',
      backgroundColor: '#f3f4f6',
      borderRadius: '6px',
      display: 'inline-block'
    },
    bloodTypesGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 160px))',
      gap: '16px'
    },
    bloodTypeHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '8px'
    },
    bloodType: {
      fontSize: '18px',
      fontWeight: 'bold',
      color: '#dc2626'
    },
    unitsCount: {
      fontSize: '18px',
      fontWeight: 'bold',
      color: '#111827'
    },
    statusText: {
      fontSize: '12px',
      fontWeight: '500',
      marginBottom: '4px'
    },
    expiryText: {
      fontSize: '11px',
      color: '#6b7280'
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
      maxWidth: '800px',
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
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#111827',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    closeButton: {
      backgroundColor: 'transparent',
      border: 'none',
      cursor: 'pointer',
      color: '#6b7280',
      padding: '4px'
    },
    inventoryGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '16px',
      marginBottom: '24px'
    },
    inventoryCard: {
      border: '2px solid #e5e7eb',
      borderRadius: '8px',
      padding: '16px',
      backgroundColor: '#f9fafb'
    },
    inventoryHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '12px'
    },
    inventoryBloodType: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#dc2626'
    },
    formGroup: {
      marginBottom: '12px'
    },
    label: {
      display: 'block',
      fontSize: '12px',
      fontWeight: '500',
      color: '#374151',
      marginBottom: '4px'
    },
    inputWrapper: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    input: {
      width: '100%',
      padding: '8px 12px',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '14px',
      outline: 'none'
    },
    incrementButton: {
      backgroundColor: '#3b82f6',
      color: 'white',
      border: 'none',
      borderRadius: '4px',
      width: '32px',
      height: '32px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      flexShrink: 0
    },
    modalFooter: {
      display: 'flex',
      gap: '12px',
      justifyContent: 'flex-end',
      paddingTop: '16px',
      borderTop: '2px solid #e5e7eb'
    },
    modalButton: {
      padding: '10px 24px',
      borderRadius: '6px',
      border: 'none',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'background-color 0.2s'
    },
    cancelButton: {
      backgroundColor: '#f3f4f6',
      color: '#374151'
    },
    saveButton: {
      backgroundColor: '#10b981',
      color: 'white'
    }
  };

  const handleRefresh = () => {
    fetchDashboardData();
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.maxWidth}>
          <div style={styles.loadingContainer}>
            <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
            <span style={{ marginLeft: '12px' }}>Loading dashboard...</span>
          </div>
        </div>
      </div>
    );
  }

  // Calculate counts for each status
  const normalCount = dashboardData.bloodStockStatus.filter(b => b.level === 'normal').length;
  const lowCount = dashboardData.bloodStockStatus.filter(b => b.level === 'low').length;

  return (
    <div style={styles.container}>
      <div style={styles.maxWidth}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <h1 style={styles.title}>Blood Bank Dashboard</h1>
            <p style={styles.subtitle}>Monitor blood inventory and manage requests</p>
          </div>
          <div style={styles.headerButtons}>
            <button 
              style={{...styles.button, ...styles.updateButton}}
              onClick={handleOpenUpdateModal}
              onMouseOver={(e) => e.target.style.backgroundColor = '#059669'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#10b981'}
            >
              <Edit2 size={16} />
              Update Stock
            </button>
            <button 
              style={styles.button}
              onClick={handleRefresh}
              onMouseOver={(e) => e.target.style.backgroundColor = '#2563eb'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#3b82f6'}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div style={styles.errorContainer}>
            <div style={styles.errorText}>{error}</div>
            <button style={styles.retryButton} onClick={handleRefresh}>
              Retry
            </button>
          </div>
        )}

        {/* Inventory alerts */}
        {dashboardData.alerts && dashboardData.alerts.length > 0 && (
          <div style={{
            backgroundColor: '#white',
            borderRadius: '8px',
            padding: '20px',
            border: '1px solid #e5e7eb',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
            marginBottom: '24px'
          }}>
            <h3 style={{
              fontSize: '16px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <AlertTriangle size={20} style={{ color: '#d97706', animation: 'pulse 2s infinite' }} />
              <span>Critical Inventory Alerts ({dashboardData.alerts.length})</span>
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {dashboardData.alerts.map((alert, idx) => (
                <div 
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '10px 14px',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: '500',
                    border: '1px solid',
                    backgroundColor: alert.severity === 'high' ? '#fef2f2' : '#fffbeb',
                    borderColor: alert.severity === 'high' ? '#fecaca' : '#fde68a',
                    color: alert.severity === 'high' ? '#991b1b' : '#92400e'
                  }}
                >
                  <AlertTriangle size={16} style={{ flexShrink: 0 }} />
                  <span style={{ flex: 1 }}>{alert.message}</span>
                  <span style={{
                    fontSize: '11px',
                    textTransform: 'uppercase',
                    fontWeight: 'bold',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    backgroundColor: alert.severity === 'high' ? '#fee2e2' : '#fef3c7',
                    border: '1px solid',
                    borderColor: alert.severity === 'high' ? '#fca5a5' : '#fcd34d'
                  }}>
                    {alert.severity === 'high' ? 'action required' : 'warning'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Statistics - Clickable for filtering */}
        <div style={styles.statsGrid}>
          <div 
            style={getStatCardStyle('total', selectedFilter === 'total')}
            onClick={() => handleStatCardClick('total')}
          >
            <div style={{...styles.statIcon, ...styles.totalUnitsIcon}}>
              <Droplets size={24} />
            </div>
            <div style={styles.statContent}>
              <div style={styles.statValue}>{dashboardData.stats.totalBloodUnits}</div>
              <div style={styles.statLabel}>Total Blood Units<br />In stock</div>
            </div>
          </div>

          <div 
            style={getStatCardStyle('critical', selectedFilter === 'critical')}
            onClick={() => handleStatCardClick('critical')}
          >
            <div style={{...styles.statIcon, ...styles.criticalIcon}}>
              <AlertTriangle size={24} />
            </div>
            <div style={styles.statContent}>
              <div style={styles.statValue}>{dashboardData.stats.criticalStock}</div>
              <div style={styles.statLabel}>Critical Stock<br />Blood groups</div>
            </div>
          </div>

          <div 
            style={getStatCardStyle('low', selectedFilter === 'low')}
            onClick={() => handleStatCardClick('low')}
          >
            <div style={{...styles.statIcon, ...styles.lowIcon}}>
              <AlertTriangle size={24} />
            </div>
            <div style={styles.statContent}>
              <div style={styles.statValue}>{lowCount}</div>
              <div style={styles.statLabel}>Low Stock<br />Blood groups</div>
            </div>
          </div>

          <div 
            style={getStatCardStyle('normal', selectedFilter === 'normal')}
            onClick={() => handleStatCardClick('normal')}
          >
            <div style={{...styles.statIcon, ...styles.normalIcon}}>
              <Droplets size={24} />
            </div>
            <div style={styles.statContent}>
              <div style={styles.statValue}>{normalCount}</div>
              <div style={styles.statLabel}>Normal Stock<br />Blood groups</div>
            </div>
          </div>

          <div 
            style={getStatCardStyle('active', selectedFilter === 'active')}
            onClick={() => handleStatCardClick('active')}
          >
            <div style={{...styles.statIcon, ...styles.activeRequestsIcon}}>
              <Heart size={24} />
            </div>
            <div style={styles.statContent}>
              <div style={styles.statValue}>{dashboardData.stats.activeRequests}</div>
              <div style={styles.statLabel}>Active Requests<br />Pending</div>
            </div>
          </div>

          <div 
            style={getStatCardStyle('thisMonth', selectedFilter === 'thisMonth')}
            onClick={() => handleStatCardClick('thisMonth')}
          >
            <div style={{...styles.statIcon, ...styles.thisMonthIcon}}>
              <TrendingUp size={24} />
            </div>
            <div style={styles.statContent}>
              <div style={styles.statValue}>{dashboardData.stats.thisMonth}</div>
              <div style={styles.statLabel}>This Month<br />Requests fulfilled</div>
            </div>
          </div>
        </div>

        {/* Current Blood Stock Status */}
        <div style={styles.stockSection}>
          <h2 style={styles.sectionTitle}>
            <Droplets size={20} />
            Current Blood Stock Status
          </h2>
          
          {selectedFilter !== 'all' && (
            <div style={styles.filterInfo}>
              {selectedFilter === 'critical' && 'Showing critical blood types only'}
              {selectedFilter === 'low' && 'Showing low stock blood types only'}
              {selectedFilter === 'normal' && 'Showing normal stock blood types only'}
              {selectedFilter === 'active' && 'Showing low and critical blood types'}
              {selectedFilter === 'total' && 'Showing all blood types'}
              {selectedFilter === 'thisMonth' && 'Showing all blood types'}
              {' • '}
              <span 
                style={{ color: '#3b82f6', cursor: 'pointer', fontWeight: '500' }}
                onClick={() => setSelectedFilter('all')}
              >
                Clear filter
              </span>
            </div>
          )}
          
          <div style={styles.bloodTypesGrid}>
            {filteredBloodStock.map((blood, index) => (
              <div key={index} style={getBloodTypeCardStyle(blood.level)}>
                <div style={styles.bloodTypeHeader}>
                  <span style={styles.bloodType}>{blood.type}</span>
                  <span style={styles.unitsCount}>{blood.units} units</span>
                </div>
                <div style={{...styles.statusText, color: getStatusTextColor(blood.level)}}>
                  {blood.status}
                </div>
                <div style={styles.expiryText}>
                  Next expiry: {blood.expiry}
                </div>
              </div>
            ))}
          </div>

          {filteredBloodStock.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
              No blood types match the selected filter
            </div>
          )}
        </div>
      </div>

      {/* Update Modal */}
      {showUpdateModal && (
        <div style={styles.modal} onClick={() => setShowUpdateModal(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>
                <Edit2 size={24} />
                Update Blood Inventory
              </h3>
              <button 
                style={styles.closeButton}
                onClick={() => setShowUpdateModal(false)}
              >
                <X size={24} />
              </button>
            </div>

            <div style={styles.inventoryGrid}>
              {inventoryData.map((item) => (
                <div key={item.bloodType} style={styles.inventoryCard}>
                  <div style={styles.inventoryHeader}>
                    <span style={styles.inventoryBloodType}>{item.bloodType}</span>
                  </div>
                  
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Units Available</label>
                    <div style={styles.inputWrapper}>
                      <button 
                        style={styles.incrementButton}
                        onClick={() => decrementUnits(item.bloodType)}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#2563eb'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#3b82f6'}
                      >
                        <Minus size={16} />
                      </button>
                      <input 
                        type="number"
                        style={styles.input}
                        value={item.units}
                        onChange={(e) => handleUnitsChange(item.bloodType, e.target.value)}
                        min="0"
                      />
                      <button 
                        style={styles.incrementButton}
                        onClick={() => incrementUnits(item.bloodType)}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#2563eb'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#3b82f6'}
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.label}>Expiry Date</label>
                    <input 
                      type="date"
                      style={styles.input}
                      value={item.expiryDate ? item.expiryDate.split('T')[0] : ''}
                      onChange={(e) => handleExpiryChange(item.bloodType, e.target.value)}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div style={styles.modalFooter}>
              <button 
                style={{...styles.modalButton, ...styles.cancelButton}}
                onClick={() => setShowUpdateModal(false)}
                disabled={updating}
              >
                Cancel
              </button>
              <button 
                style={{...styles.modalButton, ...styles.saveButton}}
                onClick={handleUpdateInventory}
                disabled={updating}
                onMouseOver={(e) => !updating && (e.target.style.backgroundColor = '#059669')}
                onMouseOut={(e) => !updating && (e.target.style.backgroundColor = '#10b981')}
              >
                {updating ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BloodBankDashboard;
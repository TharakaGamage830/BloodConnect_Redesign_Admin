import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, Users, Heart, CheckCircle, XCircle } from 'lucide-react';
import { adminService } from '../../services/adminService';

const PopupView = ({ 
  isOpen, 
  onClose, 
  title, 
  data, 
  type = 'details',
  onApprove, 
  onReject,
  onDisable,
  onEdit,
  showActions = true,
  processing = false,
  editMode = false,
  editFormData = {},
  onEditChange,
  onSaveEdit
}) => {
  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatRole = (role) => {
    if (!role) return 'N/A';
    return role.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const renderUserDetails = () => {
    if (editMode) {
      return (
        <div className="popup-content">
          <div className="details-grid">
            <div className="detail-item">
              <label>Name</label>
              <input 
                type="text" 
                value={editFormData.name}
                onChange={(e) => onEditChange({...editFormData, name: e.target.value})}
                className="edit-input"
              />
            </div>

            <div className="detail-item">
              <label>Email</label>
              <input 
                type="email" 
                value={editFormData.email}
                onChange={(e) => onEditChange({...editFormData, email: e.target.value})}
                className="edit-input"
              />
            </div>

            <div className="detail-item">
              <label>Phone</label>
              <input 
                type="text" 
                value={editFormData.phone}
                onChange={(e) => onEditChange({...editFormData, phone: e.target.value})}
                className="edit-input"
              />
            </div>

            <div className="detail-item">
              <label>Blood Group</label>
              <select 
                value={editFormData.bloodGroup}
                onChange={(e) => onEditChange({...editFormData, bloodGroup: e.target.value})}
                className="edit-input"
              >
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option>
                <option value="A">A</option>
                <option value="B+">B+</option>
                <option value="B">B</option>
                <option value="O+">O+</option>
                <option value="O">O</option>
                <option value="AB+">AB+</option>
                <option value="AB">AB</option>
              </select>
            </div>

            <div className="detail-item full-width">
              <label>Address</label>
              <textarea 
                value={editFormData.address}
                onChange={(e) => onEditChange({...editFormData, address: e.target.value})}
                className="edit-input"
                rows="2"
              />
            </div>

            <div className="detail-item full-width">
              <label>Medical History</label>
              <textarea 
                value={editFormData.medicalHistory}
                onChange={(e) => onEditChange({...editFormData, medicalHistory: e.target.value})}
                className="edit-input"
                rows="3"
              />
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="popup-content">
        <div className="details-grid">
          <div className="detail-item">
            <label>Name</label>
            <span>{data?.name || 'N/A'}</span>
          </div>

          <div className="detail-item">
            <label>Email</label>
            <span>{data?.email || 'N/A'}</span>
          </div>

          <div className="detail-item">
            <label>Phone</label>
            <span>{data?.phone || 'N/A'}</span>
          </div>

          <div className="detail-item">
            <label>Role</label>
            <span>{formatRole(data?.role)}</span>
          </div>

          <div className="detail-item">
            <label>Blood Group</label>
            <span>{data?.bloodGroup || 'N/A'}</span>
          </div>

          <div className="detail-item">
            <label>Registration Date</label>
            <span>{formatDate(data?.createdAt)}</span>
          </div>

          {data?.address && (
            <div className="detail-item full-width">
              <label>Address</label>
              <span>{data.address}</span>
            </div>
          )}

          {data?.medicalHistory && (
            <div className="detail-item full-width">
              <label>Medical History</label>
              <span>{data.medicalHistory}</span>
            </div>
          )}

          <div className="detail-item">
            <label>Account Status</label>
            <span className={`status-badge ${data?.isActive ? 'active' : 'inactive'}`}>
              {data?.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>

          <div className="detail-item">
            <label>Approval Status</label>
            <span className={`status-badge ${data?.isApproved ? 'approved' : 'pending'}`}>
              {data?.isApproved ? 'Approved' : 'Pending'}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="popup-overlay" onClick={handleBackdropClick}>
      <div className="popup-modal">
        <div className="popup-header">
          <h2>{title}</h2>
          <button className="close-button" onClick={onClose} disabled={processing}>
            ×
          </button>
        </div>

        {renderUserDetails()}

        {showActions && (
          <div className="popup-actions">
            {editMode ? (
              <>
                <button 
                  className="approve-button" 
                  onClick={() => onSaveEdit(data._id)}
                  disabled={processing}
                >
                  {processing ? 'Saving...' : 'Save Changes'}
                </button>
                <button 
                  className="reject-button" 
                  onClick={() => {
                    onEditChange({});
                    onClose();
                  }}
                  disabled={processing}
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                {onApprove && (
                  <button 
                    className="approve-button" 
                    onClick={() => onApprove(data)}
                    disabled={processing}
                  >
                    {processing ? 'Processing...' : 'Approve'}
                  </button>
                )}
                {onReject && (
                  <button 
                    className="reject-button" 
                    onClick={() => onReject(data)}
                    disabled={processing}
                  >
                    {processing ? 'Processing...' : 'Reject'}
                  </button>
                )}
                {onDisable && (
                  <button 
                    className={`disable-button ${!data?.isActive ? 'enable' : ''}`}
                    onClick={() => onDisable(data)}
                    disabled={processing}
                  >
                    {processing ? 'Processing...' : (data?.isActive ? 'Disable Account' : 'Enable Account')}
                  </button>
                )}
                {onEdit && (
                  <button 
                    className="edit-button" 
                    onClick={() => onEdit(data)}
                    disabled={processing}
                  >
                    Edit Details
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const AdminUserManagement = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [recipientFilter, setRecipientFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [editFormData, setEditFormData] = useState({});

  // State for data
  const [pendingUsers, setPendingUsers] = useState([]);
  const [allDonors, setAllDonors] = useState([]);
  const [allRecipients, setAllRecipients] = useState([]);


  // Fetch data on component mount and view change
useEffect(() => {
  fetchData();
}, [currentView]);

// Fetch all data initially
useEffect(() => {
  fetchAllData();
}, []);

const fetchAllData = async () => {
  try {
    const [donorsResponse, recipientsResponse] = await Promise.all([
      adminService.getDonors(),
      adminService.getRecipients()
    ]);
    
    setAllDonors(donorsResponse.donors || []);
    setAllRecipients(recipientsResponse.recipients || []);
  } catch (err) {
    console.error('Error fetching all data:', err);
  }
};

const fetchData = async () => {
  try {
    setLoading(true);
    setError(null);

    if (currentView === 'dashboard') {
      const response = await adminService.getPendingUsers();
      setPendingUsers(response.users || []);
    } else if (currentView === 'donors') {
      const response = await adminService.getDonors();
      setAllDonors(response.donors || []);
    } else if (currentView === 'recipients') {
      const response = await adminService.getRecipients();
      setAllRecipients(response.recipients || []);
    }
  } catch (err) {
    console.error('Error fetching data:', err);
    setError(err.response?.data?.message || err.message || 'Failed to fetch data');
  } finally {
    setLoading(false);
  }
};

  const handleViewUser = (user) => {
    setSelectedUser(user);
    setShowPopup(true);
  };

  const handleApproveUser = async (user) => {
    try {
      setProcessing(true);
      await adminService.approveUser(user._id);
      setSuccessMessage(`${user.name} has been approved successfully!`);
      setShowPopup(false);
      
      // Refresh data
      await fetchData();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error approving user:', err);
      setError(err.response?.data?.message || 'Failed to approve user');
      setTimeout(() => setError(null), 3000);
    } finally {
      setProcessing(false);
    }
  };

  const handleRejectUser = async (user) => {
    try {
      setProcessing(true);
      await adminService.rejectUser(user._id);
      setSuccessMessage(`${user.name} has been rejected.`);
      setShowPopup(false);
      
      // Refresh data
      await fetchData();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error rejecting user:', err);
      setError(err.response?.data?.message || 'Failed to reject user');
      setTimeout(() => setError(null), 3000);
    } finally {
      setProcessing(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatRole = (role) => {
    if (!role) return 'N/A';
    return role.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };
  const handleDisableUser = async (user) => {
  if (!window.confirm(`Are you sure you want to disable ${user.name}'s account?`)) {
    return;
  }

  try {
    setProcessing(true);
    if (user.isActive) {
      await adminService.disableUser(user._id);
      setSuccessMessage(`${user.name}'s account has been disabled.`);
    } else {
      await adminService.enableUser(user._id);
      setSuccessMessage(`${user.name}'s account has been enabled.`);
    }
    
    setShowPopup(false);
    await fetchData();
    setTimeout(() => setSuccessMessage(''), 3000);
  } catch (err) {
    console.error('Error toggling user status:', err);
    setError(err.response?.data?.message || 'Failed to update user status');
    setTimeout(() => setError(null), 3000);
  } finally {
    setProcessing(false);
  }
};

const handleEditUser = (user) => {
  setEditMode(true);
  setEditFormData({
    name: user.name || '',
    email: user.email || '',
    phone: user.phone || '',
    bloodGroup: user.bloodGroup || '',
    address: user.address || '',
    medicalHistory: user.medicalHistory || ''
  });
};

  const handleSaveEdit = async (userId) => {
    try {
      setProcessing(true);
      await adminService.updateUser(userId, editFormData);
      setSuccessMessage('User details updated successfully!');
      setEditMode(false);
      setShowPopup(false);
      await fetchData();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error updating user:', err);
      setError(err.response?.data?.message || 'Failed to update user');
      setTimeout(() => setError(null), 3000);
    } finally {
      setProcessing(false);
    }
  };
  // Filter logic
  const filteredDonors = allDonors.filter(donor =>
    donor.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    donor.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    donor.bloodGroup?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getFilteredRecipients = () => {
    let filtered = allRecipients;

    // Apply role filter
    if (recipientFilter !== 'all') {
      filtered = filtered.filter(recipient => recipient.role === recipientFilter);
    }

    // Apply search filter
    filtered = filtered.filter(recipient =>
      recipient.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      recipient.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      recipient.bloodGroup?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return filtered;
  };

  const renderDashboard = () => (
    <div className="dashboard">
      {/* Success/Error Messages */}
      {successMessage && (
        <div className="alert alert-success">
          <CheckCircle size={20} />
          <span>{successMessage}</span>
        </div>
      )}
      {error && (
        <div className="alert alert-error">
          <XCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      <div className="dashboard-header">
        <h1>Admin User Management</h1>
        <p>Review and approve new user registrations</p>
      </div>

      {/* Pending Users Section */}
      <div className="section">
        <h2>Pending User Approvals ({pendingUsers.length})</h2>
        <p>Review and approve new user registrations</p>
        
        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading pending users...</p>
          </div>
        ) : pendingUsers.length === 0 ? (
          <div className="empty-state">
            <CheckCircle size={48} color="#10b981" />
            <p>No pending user approvals</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Registration Date</th>
                  <th>Blood Group</th>
                  <th>Actions</th>
                </tr>
              </thead>
              
<tbody>
  {pendingUsers.map(user => (
    <tr key={user._id}>
      <td data-label="Name">{user.name}</td>
      <td data-label="Email">{user.email}</td>
      <td data-label="Role">{formatRole(user.role)}</td>
      <td data-label="Registration Date">{formatDate(user.createdAt)}</td>
      <td data-label="Blood Group">{user.bloodGroup || 'N/A'}</td>
      <td data-label="Actions">
        <button 
          className="view-button"
          onClick={() => handleViewUser(user)}
        >
          <Eye size={16} />
          View
        </button>
      </td>
    </tr>
  ))}
</tbody>

            </table>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card" onClick={() => setCurrentView('donors')}>
          <div className="stat-icon donors">
            <Users size={32} />
          </div>
          <div className="stat-info">
            <h3>Approved Donors</h3>
            <div className="stat-number">{allDonors.filter(d => d.isApproved).length}</div>
            <button className="stat-link">View All Donors</button>
          </div>
        </div>

        <div className="stat-card" onClick={() => setCurrentView('recipients')}>
          <div className="stat-icon recipients">
            <Heart size={32} />
          </div>
          <div className="stat-info">
            <h3>Approved Recipients</h3>
            <div className="stat-number">{allRecipients.filter(r => r.isApproved).length}</div>
            <button className="stat-link">View All Recipients</button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderDonorsPage = () => (
    <div className="users-page">
      {successMessage && (
        <div className="alert alert-success">
          <CheckCircle size={20} />
          <span>{successMessage}</span>
        </div>
      )}

      <div className="page-header">
        <div className="header-left">
          <button className="back-button" onClick={() => setCurrentView('dashboard')}>
            ← Back to Dashboard
          </button>
          <h1>All Donors ({allDonors.length})</h1>
        </div>
          <button className="refresh-button" onClick={fetchData} disabled={loading}>
    <svg 
      width="20" 
      height="20" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2"
      className={loading ? 'spinning' : ''}
    >
      <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
    </svg>
    Refresh
  </button>
      </div>

      {/* Search Section */}
      <div className="search-filter-section">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search donors by name, email, or blood group..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Donors Table */}
      {loading ? (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading donors...</p>
        </div>
      ) : filteredDonors.length === 0 ? (
        <div className="empty-state">
          <Users size={48} color="#6b7280" />
          <p>{searchTerm ? 'No donors found matching your search' : 'No donors available'}</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Blood Group</th>
                <th>Registration Date</th>
                <th>Actions</th>
              </tr>
            </thead>

<tbody>
  {filteredDonors.map(donor => (
    <tr key={donor._id}>
      <td data-label="Name">{donor.name}</td>
      <td data-label="Email">{donor.email}</td>
      <td data-label="Phone">{donor.phone || 'N/A'}</td>
      <td data-label="Blood Group">{donor.bloodGroup || 'N/A'}</td>
      <td data-label="Registration Date">{formatDate(donor.createdAt)}</td>
      <td data-label="Actions">
        <div className="action-buttons">
          <button 
            className="view-button"
            onClick={() => handleViewUser(donor)}
          >
            <Eye size={16} />
            View
          </button>
          <button 
            className={`disable-btn ${!donor.isActive ? 'enable' : ''}`}
            onClick={() => {
              setSelectedUser(donor);
              handleDisableUser(donor);
            }}
          >
            {donor.isActive ? 'Disable' : 'Enable'}
          </button>
        </div>
      </td>
    </tr>
  ))}
</tbody>

          </table>
        </div>
      )}
    </div>
  );

  const renderRecipientsPage = () => {
    const filteredRecipients = getFilteredRecipients();

    return (
      <div className="users-page">
        {successMessage && (
          <div className="alert alert-success">
            <CheckCircle size={20} />
            <span>{successMessage}</span>
          </div>
        )}

        <div className="page-header">
          <div className="header-left">
            <button className="back-button" onClick={() => setCurrentView('dashboard')}>
              ← Back to Dashboard
            </button>
            <h1>All Recipients ({allRecipients.length})</h1>
          </div>
           <button className="refresh-button" onClick={fetchData} disabled={loading}>
              <svg 
                width="20" 
                height="20" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2"
                className={loading ? 'spinning' : ''}
              >
                <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
              </svg>
              Refresh
            </button>
        </div>

        {/* Search and Filter Section */}
        <div className="search-filter-section">
          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search recipients by name, email, or blood group..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-dropdown">
            <Filter size={20} />
            <select
              value={recipientFilter}
              onChange={(e) => setRecipientFilter(e.target.value)}
            >
              <option value="all">All Recipients</option>
              <option value="recipient">Individual Recipients</option>
              <option value="organization">Organizations</option>
              <option value="bloodbank">Blood Banks</option>
            </select>
          </div>
        </div>

        {/* Recipients Table */}
        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading recipients...</p>
          </div>
        ) : filteredRecipients.length === 0 ? (
          <div className="empty-state">
            <Heart size={48} color="#6b7280" />
            <p>{searchTerm || recipientFilter !== 'all' ? 'No recipients found matching your criteria' : 'No recipients available'}</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Type</th>
                  <th>Blood Group</th>
                  <th>Registration Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

<tbody>
  {filteredRecipients.map(recipient => (
    <tr key={recipient._id}>
      <td data-label="Name">{recipient.name}</td>
      <td data-label="Email">{recipient.email}</td>
      <td data-label="Phone">{recipient.phone || 'N/A'}</td>
      <td data-label="Type">{formatRole(recipient.role)}</td>
      <td data-label="Blood Group">{recipient.bloodGroup || 'N/A'}</td>
      <td data-label="Registration Date">{formatDate(recipient.createdAt)}</td>
      <td data-label="Actions">
        <div className="action-buttons">
          <button 
            className="view-button"
            onClick={() => handleViewUser(recipient)}
          >
            <Eye size={16} />
            View
          </button>
          <button 
            className={`disable-btn ${!recipient.isActive ? 'enable' : ''}`}
            onClick={() => {
              setSelectedUser(recipient);
              handleDisableUser(recipient);
            }}
          >
            {recipient.isActive ? 'Disable' : 'Enable'}
          </button>
        </div>
      </td>
    </tr>
  ))}
</tbody>

            </table>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="admin-container">
      {currentView === 'dashboard' && renderDashboard()}
      {currentView === 'donors' && renderDonorsPage()}
      {currentView === 'recipients' && renderRecipientsPage()}

      <PopupView
        isOpen={showPopup}
        onClose={() => {
          setShowPopup(false);
          setEditMode(false);
        }}
        title={`User Details - ${selectedUser?.name || 'User'}`}
        data={selectedUser}
        type="user"
        onApprove={currentView === 'dashboard' ? handleApproveUser : null}
        onReject={currentView === 'dashboard' ? handleRejectUser : null}
        onDisable={currentView !== 'dashboard' ? handleDisableUser : null}
        onEdit={currentView !== 'dashboard' ? handleEditUser : null}
        showActions={true}
        processing={processing}
        editMode={editMode}
        editFormData={editFormData}
        onEditChange={setEditFormData}
        onSaveEdit={handleSaveEdit}
      />

      <style>{`
        .admin-container {
          min-height: 100vh;
          background: #f9fafb;
          padding: 2rem;
        }

        .alert {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 1.5rem;
          border-radius: 8px;
          margin-bottom: 1.5rem;
          font-size: 0.875rem;
          font-weight: 500;
        }

        .alert-success {
          background: #d1fae5;
          color: #065f46;
          border: 1px solid #10b981;
        }

        .alert-error {
          background: #fee2e2;
          color: #991b1b;
          border: 1px solid #ef4444;
        }

        .dashboard-header {
          margin-bottom: 2rem;
        }

        .dashboard-header h1 {
          font-size: 2.5rem;
          font-weight: 700;
          color: #1f2937;
          margin: 0 0 0.5rem 0;
        }

        .dashboard-header p {
          font-size: 1.1rem;
          color: #6b7280;
          margin: 0;
        }

        .section {
          background: white;
          border-radius: 12px;
          padding: 2rem;
          margin-bottom: 2rem;
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
        }

        .section h2 {
          font-size: 1.5rem;
          font-weight: 600;
          color: #1f2937;
          margin: 0 0 0.5rem 0;
        }

        .section p {
          color: #6b7280;
          margin: 0 0 1.5rem 0;
        }

        .loading-state, .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 3rem;
          gap: 1rem;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #f3f4f6;
          border-top: 4px solid #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .empty-state p {
          color: #9ca3af;
          font-size: 0.875rem;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
        }

        .stat-card {
          background: white;
          border-radius: 12px;
          padding: 2rem;
          display: flex;
          align-items: center;
          gap: 1.5rem;
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
          cursor: pointer;
          transition: all 0.2s;
        }

        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.15);
        }

        .stat-icon {
          width: 64px;
          height: 64px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }

        .stat-icon.donors {
          background: #10b981;
        }

        .stat-icon.recipients {
          background: #3b82f6;
        }

        .stat-info h3 {
          font-size: 1rem;
          font-weight: 500;
          color: #6b7280;
          margin: 0 0 0.5rem 0;
        }

        .stat-number {
          font-size: 2.5rem;
          font-weight: 700;
          color: #1f2937;
          margin-bottom: 0.5rem;
        }

        .stat-link {
          background: none;
          border: none;
          color: #3b82f6;
          font-weight: 500;
          cursor: pointer;
          padding: 0;
          text-decoration: underline;
        }

        .stat-link:hover {
          color: #1d4ed8;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .back-button {
          background: #f3f4f6;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          padding: 0.75rem 1rem;
          color: #374151;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
        }

        .back-button:hover {
          background: #e5e7eb;
        }

.refresh-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.75rem 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.refresh-button:hover:not(:disabled) {
  background: #1d4ed8;
}

.refresh-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.refresh-button svg.spinning {
  animation: spin 1s linear infinite;
}

/* Mobile Table Responsive Styles */
@media (max-width: 768px) {
  .admin-container {
    padding: 1rem;
  }

  .dashboard-header h1 {
    font-size: 2rem;
  }

  .section {
    padding: 1.5rem;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .stat-card {
    padding: 1.5rem;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .header-left {
    flex-direction: column;
    align-items: flex-start;
    width: 100%;
  }

  .refresh-button {
    width: 100%;
    justify-content: center;
  }

  .search-filter-section {
    flex-direction: column;
    align-items: stretch;
  }

  .search-box {
    max-width: none;
  }

  .filter-dropdown select {
    width: 100%;
  }

  /* Make table responsive - card layout */
  .table-container {
    overflow-x: auto;
  }

  .users-table {
    display: block;
    font-size: 0.875rem;
  }

  .users-table thead {
    display: none;
  }

  .users-table tbody {
    display: block;
  }

  .users-table tr {
    display: block;
    margin-bottom: 1rem;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 1rem;
    background: white;
  }

  .users-table td {
    display: block;
    text-align: right;
    padding: 0.5rem 0;
    border: none;
    position: relative;
    padding-left: 50%;
  }

  .users-table td:before {
    content: attr(data-label);
    position: absolute;
    left: 0;
    font-weight: 600;
    color: #374151;
    text-align: left;
  }

  .users-table td:last-child {
    padding-left: 0;
    text-align: left;
  }

  .action-buttons {
    justify-content: flex-start;
    margin-top: 0.5rem;
  }

  .details-grid {
    grid-template-columns: 1fr;
  }

  .popup-actions {
    flex-direction: column;
  }

  .popup-modal {
    max-width: calc(100% - 2rem);
  }
}

        .page-header h1 {
          font-size: 2rem;
          font-weight: 700;
          color: #1f2937;
          margin: 0;
        }

        .search-filter-section {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
          align-items: center;
        }

        .search-box {
          position: relative;
          flex: 1;
          max-width: 400px;
        }

        .search-box svg {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: #6b7280;
        }

        .search-box input {
          width: 100%;
          padding: 0.75rem 1rem 0.75rem 2.5rem;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          font-size: 0.875rem;
          background: white;
        }

        .search-box input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .filter-dropdown {
          position: relative;
          display: flex;
          align-items: center;
        }

        .filter-dropdown svg {
          position: absolute;
          left: 1rem;
          color: #6b7280;
          z-index: 1;
        }

        .filter-dropdown select {
          padding: 0.75rem 1rem 0.75rem 2.5rem;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          font-size: 0.875rem;
          background: white;
          cursor: pointer;
          appearance: none;
          min-width: 180px;
        }

        .filter-dropdown select:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .table-container {
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
        }

        .users-table {
          width: 100%;
          border-collapse: collapse;
        }

        .users-table th {
          background: #f9fafb;
          padding: 1rem;
          text-align: left;
          font-weight: 600;
          color: #374151;
          border-bottom: 1px solid #e5e7eb;
        }

        .users-table td {
          padding: 1rem;
          border-bottom: 1px solid #f3f4f6;
          color: #1f2937;
        }

        .users-table tr:last-child td {
          border-bottom: none;
        }

        .users-table tr:hover {
          background: #f9fafb;
        }

        .view-button {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 6px;
          padding: 0.5rem 1rem;
          font-size: 0.875rem;
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .view-button:hover {
          background: #1d4ed8;
        }

        /* Popup Styles */
        .popup-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1rem;
        }

        .popup-modal {
          background: white;
          border-radius: 12px;
          width: 100%;
          max-width: 600px;
          max-height: 90vh;
          overflow: hidden;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
        }

        .popup-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem 2rem;
          border-bottom: 1px solid #e5e7eb;
          background: #fafafa;
        }

        .popup-header h2 {
          font-size: 1.25rem;
          font-weight: 600;
          color: #1f2937;
          margin: 0;
        }

        .close-button {
          background: none;
          border: none;
          color: #6b7280;
          cursor: pointer;
          font-size: 1.5rem;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 6px;
        }

        .close-button:hover {
          background: #f3f4f6;
          color: #374151;
        }

        .close-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .popup-content {
          padding: 2rem;
          overflow-y: auto;
          max-height: 60vh;
        }

        .details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
        }

        .detail-item {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .detail-item.full-width {
          grid-column: 1 / -1;
        }

        .detail-item label {
          font-size: 0.875rem;
          font-weight: 500;
          color: #6b7280;
        }

        .detail-item span {
          font-size: 0.875rem;
          color: #1f2937;
          line-height: 1.5;
        }

        .status-badge {
          display: inline-block;
          padding: 0.25rem 0.75rem;
          border-radius: 6px;
          font-size: 0.75rem;
          font-weight: 500;
        }

        .status-badge.active {
          background: #d1fae5;
          color: #065f46;
        }

        .status-badge.inactive {
          background: #fee2e2;
          color: #991b1b;
        }

        .status-badge.approved {
          background: #dbeafe;
          color: #1e40af;
        }

        .status-badge.pending {
          background: #fef3c7;
          color: #92400e;
        }

        .approve-button, .reject-button {
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          border: none;
          transition: all 0.2s;
        }

        .approve-button {
          background: #10b981;
          color: white;
        }

        .approve-button:hover:not(:disabled) {
          background: #059669;
        }

        .approve-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .reject-button {
          background: #ef4444;
          color: white;
        }

        .reject-button:hover:not(:disabled) {
          background: #dc2626;
        }

        .reject-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .popup-actions {
          display: flex;
          gap: 1rem;
          padding: 1.5rem 2rem;
          border-top: 1px solid #e5e7eb;
          background: #fafafa;
        }

        .action-buttons {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.disable-btn {
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  cursor: pointer;
  transition: background-color 0.2s;
}

.disable-btn:hover {
  background: #dc2626;
}

.disable-btn.enable {
  background: #10b981;
}

.disable-btn.enable:hover {
  background: #059669;
}

.edit-button {
  background: #f97316;
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
}

.edit-button:hover:not(:disabled) {
  background: #ea580c;
}

.edit-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.disable-button {
  background: #ef4444;
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
}

.disable-button:hover:not(:disabled) {
  background: #dc2626;
}

.disable-button.enable {
  background: #10b981;
}

.disable-button.enable:hover:not(:disabled) {
  background: #059669;
}

.disable-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.edit-input {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
}

.edit-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

textarea.edit-input {
  resize: vertical;
  font-family: inherit;
}

        /* Responsive Design */
        @media (max-width: 768px) {
          .admin-container {
            padding: 1rem;
          }

          .dashboard-header h1 {
            font-size: 2rem;
          }

          .section {
            padding: 1.5rem;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .stat-card {
            padding: 1.5rem;
          }

          .search-filter-section {
            flex-direction: column;
            align-items: stretch;
          }

          .search-box {
            max-width: none;
          }

          .users-table {
            font-size: 0.875rem;
          }

          .users-table th,
          .users-table td {
            padding: 0.75rem 0.5rem;
          }

          .details-grid {
            grid-template-columns: 1fr;
          }

          .popup-actions {
            flex-direction: column;
          }

          .action-buttons {
            display: flex;
            gap: 0.5rem;
            flex-wrap: wrap;
          }

          .disable-btn {
            background: #ef4444;
            color: white;
            border: none;
            border-radius: 6px;
            padding: 0.5rem 1rem;
            font-size: 0.875rem;
            cursor: pointer;
            transition: background-color 0.2s;
          }

          .disable-btn:hover {
            background: #dc2626;
          }

          .disable-btn.enable {
            background: #10b981;
          }

          .disable-btn.enable:hover {
            background: #059669;
          }

          .edit-button {
            background: #f97316;
            color: white;
            padding: 0.75rem 1.5rem;
            border-radius: 8px;
            font-size: 0.875rem;
            font-weight: 500;
            cursor: pointer;
            border: none;
            transition: all 0.2s;
          }

          .edit-button:hover:not(:disabled) {
            background: #ea580c;
          }

          .edit-button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }

          
        }
      `}</style>
    </div>
  );
};

export default AdminUserManagement
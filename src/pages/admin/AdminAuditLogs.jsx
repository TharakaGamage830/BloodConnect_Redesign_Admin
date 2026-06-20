import React, { useState, useEffect } from 'react';
import { Search, Filter, Shield, AlertCircle, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { adminService } from '../../services/adminService';

const AdminAuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAction, setSelectedAction] = useState('');
  const [selectedTargetType, setSelectedTargetType] = useState('');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getAuditLogs();
      setLogs(data.logs || []);
      setFilteredLogs(data.logs || []);
    } catch (err) {
      console.error('Error fetching audit logs:', err);
      setError(err.response?.data?.message || err.message || 'Failed to fetch audit logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let result = logs;

    // Filter by search term (admin name, email, action, details)
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (log) =>
          log.adminName.toLowerCase().includes(term) ||
          log.adminEmail.toLowerCase().includes(term) ||
          log.action.toLowerCase().includes(term) ||
          JSON.stringify(log.details).toLowerCase().includes(term)
      );
    }

    // Filter by action type
    if (selectedAction !== '') {
      result = result.filter((log) => log.action === selectedAction);
    }

    // Filter by target type
    if (selectedTargetType !== '') {
      result = result.filter((log) => log.targetType === selectedTargetType);
    }

    setFilteredLogs(result);
    setCurrentPage(1); // Reset page to 1 when filters change
  }, [searchTerm, selectedAction, selectedTargetType, logs]);

  // Unique actions and target types for filters
  const actionOptions = [...new Set(logs.map((log) => log.action))];
  const targetTypeOptions = [...new Set(logs.map((log) => log.targetType).filter(Boolean))];

  // Pagination calculations
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredLogs.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);

  const getActionBadgeColor = (action) => {
    if (action.includes('approve')) return 'action-badge approve';
    if (action.includes('reject') || action.includes('disable')) return 'action-badge reject';
    if (action.includes('update')) return 'action-badge update';
    return 'action-badge default';
  };

  const getActionLabel = (action) => {
    return action
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const renderDetails = (details) => {
    if (!details || Object.keys(details).length === 0) return <span className="text-muted">No details</span>;
    return (
      <div className="details-list">
        {Object.entries(details).map(([key, val]) => (
          <span key={key} className="details-chip">
            <strong className="details-key">{key}:</strong> {String(val)}
          </span>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="admin-audit-logs">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading audit logs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-audit-logs">
      <div className="dashboard-header">
        <div className="header-text">
          <h1>Admin Audit Logs</h1>
          <p>Track administrator actions and security-relevant events across the system.</p>
        </div>
        <button className="refresh-btn" onClick={fetchLogs} title="Refresh Logs">
          <RefreshCw size={18} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="error-alert">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Filter and Search Panel */}
      <div className="filter-panel glass-morphism">
        <div className="search-box">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Search by admin name, email, action, details..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="dropdown-filters">
          <div className="filter-group">
            <Filter size={16} className="filter-icon" />
            <select
              value={selectedAction}
              onChange={(e) => setSelectedAction(e.target.value)}
            >
              <option value="">All Actions</option>
              {actionOptions.map((action) => (
                <option key={action} value={action}>
                  {getActionLabel(action)}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <Filter size={16} className="filter-icon" />
            <select
              value={selectedTargetType}
              onChange={(e) => setSelectedTargetType(e.target.value)}
            >
              <option value="">All Targets</option>
              {targetTypeOptions.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="table-container glass-morphism">
        {currentItems.length > 0 ? (
          <div className="table-wrapper">
            <table className="audit-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Admin Name / Email</th>
                  <th>Action</th>
                  <th>Target Type</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map((log) => (
                  <tr key={log.id} className="audit-row">
                    <td className="timestamp-cell">{log.date}</td>
                    <td className="admin-cell">
                      <div className="admin-name">{log.adminName}</div>
                      <div className="admin-email">{log.adminEmail}</div>
                    </td>
                    <td>
                      <span className={getActionBadgeColor(log.action)}>
                        {getActionLabel(log.action)}
                      </span>
                    </td>
                    <td>
                      {log.targetType ? (
                        <span className="target-badge">{log.targetType}</span>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td className="details-cell">{renderDetails(log.details)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <Shield size={48} className="empty-icon" />
            <h3>No Audit Logs Found</h3>
            <p>We couldn't find any log entries matching your current search or filter options.</p>
          </div>
        )}

        {/* Pagination Section */}
        {filteredLogs.length > 0 && (
          <div className="pagination-panel">
            <div className="pagination-info">
              Showing <strong>{indexOfFirstItem + 1}</strong> to{' '}
              <strong>{Math.min(indexOfLastItem, filteredLogs.length)}</strong> of{' '}
              <strong>{filteredLogs.length}</strong> entries
            </div>

            <div className="pagination-controls">
              <button
                className="pagination-btn"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
              >
                <ChevronLeft size={18} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => Math.abs(p - currentPage) < 3 || p === 1 || p === totalPages)
                .map((page, index, arr) => {
                  const items = [];
                  if (index > 0 && page - arr[index - 1] > 1) {
                    items.push(<span key={`dots-${page}`} className="pagination-dots">...</span>);
                  }
                  items.push(
                    <button
                      key={page}
                      className={`pagination-btn number-btn ${currentPage === page ? 'active' : ''}`}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  );
                  return items;
                })}
              <button
                className="pagination-btn"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((prev) => prev + 1)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .admin-audit-logs {
          padding: 2rem;
          max-width: 1400px;
          margin: 0 auto;
          animation: fadeIn 0.5s ease-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .header-text h1 {
          font-size: 2.25rem;
          font-weight: 800;
          background: linear-gradient(135deg, #1e293b 0%, #475569 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 0.5rem;
        }

        .header-text p {
          color: #64748b;
          font-size: 1.05rem;
        }

        .refresh-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.25rem;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          color: #334155;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
        }

        .refresh-btn:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
          color: #0f172a;
          transform: translateY(-1px);
        }

        .error-alert {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem;
          background-color: #fef2f2;
          border-left: 4px solid #ef4444;
          border-radius: 8px;
          color: #991b1b;
          margin-bottom: 1.5rem;
        }

        .glass-morphism {
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(226, 232, 240, 0.8);
          border-radius: 16px;
          box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.04);
        }

        .filter-panel {
          display: flex;
          flex-direction: row;
          justify-content: space-between;
          align-items: center;
          padding: 1.25rem;
          margin-bottom: 1.5rem;
          gap: 1rem;
        }

        .search-box {
          position: relative;
          flex: 1;
          max-width: 500px;
        }

        .search-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
        }

        .search-box input {
          width: 100%;
          padding: 0.75rem 1rem 0.75rem 2.75rem;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          outline: none;
          font-size: 0.95rem;
          transition: all 0.2s;
          background: #f8fafc;
        }

        .search-box input:focus {
          border-color: #3b82f6;
          background: white;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .dropdown-filters {
          display: flex;
          gap: 1rem;
        }

        .filter-group {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 0.25rem 0.75rem;
        }

        .filter-icon {
          color: #64748b;
        }

        .filter-group select {
          border: none;
          background: transparent;
          outline: none;
          padding: 0.5rem 0;
          font-size: 0.9rem;
          color: #334155;
          font-weight: 500;
          cursor: pointer;
        }

        .table-container {
          overflow: hidden;
        }

        .table-wrapper {
          overflow-x: auto;
        }

        .audit-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .audit-table th {
          padding: 1.25rem 1.5rem;
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
          color: #475569;
          font-weight: 600;
          font-size: 0.9rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .audit-row {
          border-bottom: 1px solid #f1f5f9;
          transition: background-color 0.15s;
        }

        .audit-row:hover {
          background-color: #f8fafc;
        }

        .audit-row td {
          padding: 1.25rem 1.5rem;
          vertical-align: middle;
        }

        .timestamp-cell {
          font-size: 0.9rem;
          color: #64748b;
          white-space: nowrap;
        }

        .admin-name {
          font-weight: 600;
          color: #1e293b;
          font-size: 0.95rem;
        }

        .admin-email {
          color: #64748b;
          font-size: 0.85rem;
        }

        .action-badge {
          display: inline-flex;
          align-items: center;
          padding: 0.375rem 0.75rem;
          border-radius: 9999px;
          font-size: 0.8rem;
          font-weight: 600;
          letter-spacing: 0.025em;
        }

        .action-badge.approve {
          background-color: #ecfdf5;
          color: #065f46;
          border: 1px solid #d1fae5;
        }

        .action-badge.reject {
          background-color: #fef2f2;
          color: #991b1b;
          border: 1px solid #fee2e2;
        }

        .action-badge.update {
          background-color: #eff6ff;
          color: #1e40af;
          border: 1px solid #dbeafe;
        }

        .action-badge.default {
          background-color: #f1f5f9;
          color: #334155;
          border: 1px solid #e2e8f0;
        }

        .target-badge {
          display: inline-block;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          color: #475569;
          padding: 0.25rem 0.5rem;
          border-radius: 6px;
          font-size: 0.85rem;
          font-weight: 500;
        }

        .details-cell {
          max-width: 450px;
        }

        .details-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .details-chip {
          background: #f1f5f9;
          border: 1px solid #e2e8f0;
          color: #334155;
          padding: 0.2rem 0.5rem;
          border-radius: 6px;
          font-size: 0.8rem;
        }

        .details-key {
          color: #64748b;
          font-weight: 600;
        }

        .text-muted {
          color: #94a3b8;
          font-size: 0.85rem;
          font-style: italic;
        }

        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem 2rem;
          text-align: center;
        }

        .empty-icon {
          color: #94a3b8;
          margin-bottom: 1.5rem;
        }

        .empty-state h3 {
          font-size: 1.25rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 0.5rem;
        }

        .empty-state p {
          color: #64748b;
          max-width: 400px;
          font-size: 0.95rem;
        }

        .pagination-panel {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.25rem 1.5rem;
          background: #f8fafc;
          border-top: 1px solid #e2e8f0;
        }

        .pagination-info {
          font-size: 0.9rem;
          color: #64748b;
        }

        .pagination-controls {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .pagination-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          background: white;
          color: #64748b;
          cursor: pointer;
          transition: all 0.2s;
        }

        .pagination-btn:hover:not(:disabled) {
          background: #f1f5f9;
          color: #0f172a;
          border-color: #cbd5e1;
        }

        .pagination-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .pagination-btn.number-btn {
          font-size: 0.9rem;
          font-weight: 500;
        }

        .pagination-btn.number-btn.active {
          background: #3b82f6;
          color: white;
          border-color: #3b82f6;
          font-weight: 600;
        }

        .pagination-dots {
          padding: 0 0.5rem;
          color: #94a3b8;
        }

        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 5rem 2rem;
          gap: 1rem;
        }

        .loading-spinner {
          width: 48px;
          height: 48px;
          border: 4px solid #f1f5f9;
          border-top-color: #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Responsive adjustments */
        @media (max-width: 768px) {
          .filter-panel {
            flex-direction: column;
            align-items: stretch;
          }
          
          .search-box {
            max-width: none;
          }

          .dropdown-filters {
            justify-content: space-between;
          }

          .filter-group {
            flex: 1;
            justify-content: center;
          }

          .pagination-panel {
            flex-direction: column;
            gap: 1rem;
            align-items: center;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminAuditLogs;

import React, { useState, useEffect } from 'react';
import { Heart, Users, MapPin, Calendar, Download, Eye } from 'lucide-react';
import { recipientService } from '../../services/recipientService';

const RecipientHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all', 'completed', 'pending'

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await recipientService.getHistory();
        setHistory(data);
        setError(null);
      } catch (error) {
        console.error('Error fetching history:', error);
        setError(error.response?.data?.message || error.message || 'Failed to load history');
        setHistory([]);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const filteredHistory = history.filter(record => {
    if (filter === 'all') return true;
    return record.status === filter;
  });

  if (loading) {
    return <div className="loading">Loading your blood receive history...</div>;
  }

  return (
    <div className="history">
      <div className="page-header">
        <h1>Blood Receive History</h1>
      </div>

      {error && (
        <div style={{ color: '#dc2626', background: '#fee2e2', padding: '1rem', borderRadius: '8px', textAlign: 'center', marginBottom: '1.5rem' }}>
          {error}
        </div>
      )}

      <div className="history-stats">
        <div className="stat-card">
          <div className="stat-number">{history.length}</div>
          <div className="stat-label">Total Receives</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{history.reduce((sum, record) => sum + record.unitsReceived, 0)}</div>
          <div className="stat-label">Units Received</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{history.filter(r => r.status === 'completed').length}</div>
          <div className="stat-label">Completed</div>
        </div>
      </div>

      <div className="filter-section">
        <div className="filter-buttons">
          <button 
            className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Records ({history.length})
          </button>
          <button 
            className={`filter-tab ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            Completed ({history.filter(r => r.status === 'completed').length})
          </button>
        </div>
      </div>

      <div className="history-list">
        {filteredHistory.length === 0 ? (
          <div className="no-history">
            <Heart size={48} className="no-history-icon" />
            <h3>No blood receive history found</h3>
            <p>Your blood transfusion history will appear here once you receive blood.</p>
          </div>
        ) : (
          filteredHistory.map(record => (
            <div key={record.id} className="history-record">
              <div className="record-main">
                <div className="record-header">
                  <h3>Received from {record.donor}</h3>
                  <span className={`status-badge ${record.status}`}>
                    {record.status}
                  </span>
                </div>
                
                <div className="record-details">
                  <div className="detail-item">
                    <Heart size={16} />
                    <span>Blood Group: <strong>{record.bloodGroup}</strong></span>
                  </div>
                  <div className="detail-item">
                    <Users size={16} />
                    <span>Units Received: <strong>{record.unitsReceived}</strong></span>
                  </div>
                  <div className="detail-item">
                    <MapPin size={16} />
                    <span>{record.location}</span>
                  </div>
                  <div className="detail-item">
                    <Calendar size={16} />
                    <span>Date: {record.date}</span>
                  </div>
                </div>

                {record.notes && (
                  <div className="record-notes">
                    <strong>Notes:</strong> {record.notes}
                  </div>
                )}
              </div>

             
            </div>
          ))
        )}
      </div>

      <style jsx>{`
        .history {
          max-width: 1000px;
          padding: 2rem;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .page-header h1 {
          font-size: 1.5rem;
          font-weight: 600;
          color: #1f2937;
        }

        .export-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: #3b82f6;
          color: white;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 6px;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .export-btn:hover {
          background: #2563eb;
        }

        .history-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .stat-card {
          background: white;
          border-radius: 8px;
          padding: 1.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          text-align: center;
        }

        .stat-number {
          font-size: 2rem;
          font-weight: bold;
          color: #dc2626;
          margin-bottom: 0.5rem;
        }

        .stat-label {
          font-size: 0.875rem;
          color: #64748b;
          font-weight: 500;
        }

        .filter-section {
          margin-bottom: 2rem;
        }

        .filter-buttons {
          display: flex;
          gap: 0.5rem;
        }

        .filter-tab {
          padding: 0.5rem 1rem;
          background: white;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s;
          color: #374151;
        }

        .filter-tab:hover {
          background: #f9fafb;
        }

        .filter-tab.active {
          background: #dc2626;
          color: white;
          border-color: #dc2626;
        }

        .history-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .no-history {
          text-align: center;
          padding: 3rem;
          background: white;
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .no-history-icon {
          color: #d1d5db;
          margin-bottom: 1rem;
        }

        .no-history h3 {
          font-size: 1.125rem;
          font-weight: 600;
          color: #374151;
          margin-bottom: 0.5rem;
        }

        .no-history p {
          color: #64748b;
          font-size: 0.875rem;
        }

        .history-record {
          background: white;
          border-radius: 8px;
          padding: 1.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .history-record:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .record-main {
          flex: 1;
        }

        .record-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .record-header h3 {
          font-size: 1.125rem;
          font-weight: 600;
          color: #1f2937;
        }

        .status-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 500;
          text-transform: capitalize;
        }

        .status-badge.completed {
          background: #dcfce7;
          color: #16a34a;
        }

        .status-badge.pending {
          background: #fef3c7;
          color: #d97706;
        }

        .record-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .detail-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          color: #64748b;
        }

        .detail-item svg {
          color: #9ca3af;
          flex-shrink: 0;
        }

        .detail-item strong {
          color: #1f2937;
        }

        .record-notes {
          font-size: 0.875rem;
          color: #64748b;
          background: #f8fafc;
          padding: 0.75rem;
          border-radius: 6px;
          margin-top: 0.75rem;
        }

        .record-notes strong {
          color: #374151;
        }

        .record-actions {
          display: flex;
          gap: 0.5rem;
          flex-shrink: 0;
        }

        .action-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: white;
          color: #64748b;
          border: 1px solid #d1d5db;
          padding: 0.5rem 1rem;
          border-radius: 6px;
          font-size: 0.875rem;
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .action-btn:hover {
          background: #f9fafb;
        }

        .loading {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 200px;
          font-size: 1.125rem;
          color: #64748b;
        }

        /* Mobile Responsive */
        @media (max-width: 768px) {
          .history {
            padding: 1rem;
          }

          .page-header {
            flex-direction: column;
            gap: 1rem;
            align-items: flex-start;
          }

          .export-btn {
            align-self: stretch;
            justify-content: center;
          }

          .history-stats {
            grid-template-columns: 1fr;
          }

          .filter-buttons {
            flex-direction: column;
          }

          .filter-tab {
            text-align: center;
          }

          .record-details {
            grid-template-columns: 1fr;
          }

          .history-record {
            flex-direction: column;
            gap: 1rem;
          }

          .record-actions {
            align-self: stretch;
            justify-content: center;
          }

          .record-actions .action-btn {
            flex: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default RecipientHistory;
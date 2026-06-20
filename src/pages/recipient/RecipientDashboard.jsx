import React, { useState, useEffect } from 'react';
import { Heart, Search, History } from 'lucide-react';
import { recipientService } from '../../services/recipientService';

const RecipientDashboard = ({ onNavigate }) => {
  const [recipientData, setRecipientData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRecipientData = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await recipientService.getProfile();
        setRecipientData(data);
      } catch (error) {
        console.error('Error fetching recipient data:', error);
        setError('Failed to load recipient profile. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchRecipientData();
  }, []);

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard">
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div className="header-icon">
          <Heart className="icon-heart" />
        </div>
        <h1>Your Blood Type Compatibility</h1>
      </div>

      <div className="compatibility-section">
        <div className="blood-group-display">
          <div className="your-blood-group">
            <span className="label">Your Blood Group</span>
            <div className="blood-type">{recipientData?.bloodGroup}</div>
          </div>
          
          <div className="compatible-donors">
            <span className="label">Compatible Donor Blood Types</span>
            <div className="donor-types">
              {recipientData?.compatibleDonors?.map(type => (
                <span key={type} className="donor-type">{type}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="info-section">
        <div className="info-icon">
          <span>ℹ️</span>
        </div>
        <div className="info-content">
          <h3>Important Information</h3>
          <p>
            You can receive blood from {recipientData?.compatibleDonors?.join(', ')} donors. 
            Always consult with medical professionals before receiving blood transfusions.
          </p>
        </div>
      </div>

      <div className="action-cards">
        <div className="action-card" onClick={() => onNavigate && onNavigate('findDonor')}>
          <div className="card-icon">
            <Search />
          </div>
          <div className="card-content">
            <h3>Find Compatible Donors</h3>
            <p>Search for compatible donors in your area and contact them directly when needed.</p>
            <button className="browse-btn">Browse Donors</button>
          </div>
        </div>

        <div className="action-card" onClick={() => onNavigate && onNavigate('history')}>
          <div className="card-icon">
            <History />
          </div>
          <div className="card-content">
            <h3>Your Receive History</h3>
            <p>View your past blood receive history and medical records.</p>
            <button className="view-history-btn">View History</button>
          </div>
        </div>
      </div>

      <style>{`
        .dashboard {
          max-width: 800px;
          padding: 2rem;
        }

        .dashboard-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .header-icon {
          width: 48px;
          height: 48px;
          background: #fee2e2;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .icon-heart {
          color: #dc2626;
          width: 24px;
          height: 24px;
        }

        .dashboard-header h1 {
          font-size: 1.5rem;
          font-weight: 600;
          color: #1f2937;
        }

        .compatibility-section {
          background: white;
          border-radius: 8px;
          padding: 2rem;
          margin-bottom: 2rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .blood-group-display {
          display: flex;
          gap: 3rem;
          align-items: center;
        }

        .your-blood-group, .compatible-donors {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .label {
          font-size: 0.875rem;
          color: #64748b;
          font-weight: 500;
        }

        .blood-type {
          background: #fecaca;
          color: #dc2626;
          padding: 1rem 2rem;
          border-radius: 8px;
          font-size: 2rem;
          font-weight: bold;
          text-align: center;
          min-width: 100px;
        }

        .donor-types {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .donor-type {
          background: #dcfce7;
          color: #16a34a;
          padding: 0.5rem 1rem;
          border-radius: 20px;
          font-weight: 600;
          font-size: 0.875rem;
        }

        .info-section {
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          border-radius: 8px;
          padding: 1.5rem;
          margin-bottom: 2rem;
          display: flex;
          gap: 1rem;
        }

        .info-icon {
          font-size: 1.25rem;
          flex-shrink: 0;
        }

        .info-content h3 {
          color: #1d4ed8;
          font-size: 1rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }

        .info-content p {
          color: #1e40af;
          font-size: 0.875rem;
          line-height: 1.5;
        }

        .action-cards {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }

        .action-card {
          background: white;
          border-radius: 8px;
          padding: 2rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .action-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .card-icon {
          width: 48px;
          height: 48px;
          background: #f1f5f9;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1.5rem;
          color: #475569;
        }

        .card-content h3 {
          font-size: 1.125rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
          color: #1f2937;
        }

        .card-content p {
          color: #64748b;
          font-size: 0.875rem;
          line-height: 1.5;
          margin-bottom: 1.5rem;
        }

        .browse-btn, .view-history-btn {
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

        .browse-btn:hover, .view-history-btn:hover {
          background: #2563eb;
        }

        .loading {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 200px;
          font-size: 1.125rem;
          color: #64748b;
        }

        .error-message {
          background: #fee2e2;
          color: #dc2626;
          padding: 1rem;
          border-radius: 8px;
          text-align: center;
          margin: 2rem 0;
        }

        @media (max-width: 768px) {
          .dashboard {
            padding: 1rem;
          }

          .blood-group-display {
            flex-direction: column;
            gap: 2rem;
            text-align: center;
          }

          .action-cards {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default RecipientDashboard;
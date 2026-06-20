import React, { useState, useEffect } from 'react';
import { Users, Heart, TrendingUp, Clock } from 'lucide-react';
import { adminService } from '../../services/adminService';

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalUsers: 0,
      totalUsersChange: 0,
      totalRecipients: 0,
      totalRecipientsChange: 0,
      activeDonors: 0,
      activeDonorsChange: 0,
      monthlyDonations: 0,
      monthlyDonationsChange: 0,
      pendingApprovals: 0,
      pendingApprovalsStatus: 'normal'
    },
    donationsVsRequests: [],
    userDistribution: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getDashboardSummary();
      setDashboardData(data);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="loading">
          <div className="loading-spinner"></div>
          <span>Loading dashboard...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-dashboard">
        <div className="error-container">
          <div className="error-message">{error}</div>
          <button onClick={fetchDashboardData} className="retry-btn">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const { stats, donationsVsRequests, userDistribution } = dashboardData;

  const getMaxValue = (data) => {
    if (!data || data.length === 0) return 1;
    return Math.max(...data.flatMap(item => [item.donations || 0, item.requests || 0]), 1);
  };

  const maxValue = getMaxValue(donationsVsRequests);

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <p>Overview of blood donation system performance</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-info">
              <h3>Total Users</h3>
              <div className="stat-value">{stats.totalUsers}</div>
            </div>
            <div className="stat-icon users">
              <Users size={24} />
            </div>
          </div>
          <div className="stat-footer">
            <span className={`stat-change ${stats.totalUsersChange >= 0 ? 'positive' : 'negative'}`}>
              {stats.totalUsersChange >= 0 ? '+' : ''}{stats.totalUsersChange} this month
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-info">
              <h3>Recipients</h3>
              <div className="stat-value">{stats.totalRecipients}</div>
            </div>
            <div className="stat-icon users">
              <Users size={24} />
            </div>
          </div>
          <div className="stat-footer">
            <span className={`stat-change ${stats.totalRecipientsChange >= 0 ? 'positive' : 'negative'}`}>
              {stats.totalRecipientsChange >= 0 ? '+' : ''}{stats.totalRecipientsChange} this month
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-info">
              <h3>Donors</h3>
              <div className="stat-value">{stats.activeDonors}</div>
            </div>
            <div className="stat-icon donors">
              <Heart size={24} />
            </div>
          </div>
          <div className="stat-footer">
            <span className={`stat-change ${stats.activeDonorsChange >= 0 ? 'positive' : 'negative'}`}>
              {stats.activeDonorsChange >= 0 ? '+' : ''}{stats.activeDonorsChange} this month
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-info">
              <h3>Monthly Donations</h3>
              <div className="stat-value">{stats.monthlyDonations}</div>
            </div>
            <div className="stat-icon donations">
              <TrendingUp size={24} />
            </div>
          </div>
          <div className="stat-footer">
            <span className={`stat-change ${stats.monthlyDonationsChange >= 0 ? 'positive' : 'negative'}`}>
              {stats.monthlyDonationsChange >= 0 ? '+' : ''}{stats.monthlyDonationsChange}% from last month
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-info">
              <h3>Pending Approvals</h3>
              <div className="stat-value">{stats.pendingApprovals}</div>
            </div>
            <div className="stat-icon approvals">
              <Clock size={24} />
            </div>
          </div>
          <div className="stat-footer">
            <span className={`stat-change ${stats.pendingApprovalsStatus === 'attention' ? 'attention' : 'normal'}`}>
              {stats.pendingApprovalsStatus === 'attention' ? 'Require attention' : 'All up to date'}
            </span>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card bar-chart-card">
          <div className="chart-header">
            <h3>Donations vs Requests</h3>
            <div className="chart-legend">
              <div className="legend-item">
                <div className="legend-color donations"></div>
                <span>Donations</span>
              </div>
              <div className="legend-item">
                <div className="legend-color requests"></div>
                <span>Requests</span>
              </div>
            </div>
          </div>
          <div className="bar-chart">
            {donationsVsRequests && donationsVsRequests.length > 0 ? (
              donationsVsRequests.map((data, index) => (
                <div key={index} className="bar-group">
                  <div className="bars">
                    <div 
                      className="bar donations-bar"
                      style={{ 
                        height: `${(data.donations / maxValue) * 200}px`
                      }}
                      data-value={data.donations}
                    ></div>
                    <div 
                      className="bar requests-bar"
                      style={{ 
                        height: `${(data.requests / maxValue) * 200}px`
                      }}
                      data-value={data.requests}
                    ></div>
                  </div>
                  <div className="bar-label">{data.month}</div>
                </div>
              ))
            ) : (
              <div className="no-data">No data available</div>
            )}
          </div>
        </div>

        <div className="chart-card pie-chart-card">
          <div className="chart-header">
            <h3>User Distribution</h3>
          </div>
          <div className="pie-chart-container">
            {userDistribution && userDistribution.length > 0 ? (
              <>
                <div className="pie-chart">
                  <svg width="200" height="200" viewBox="0 0 200 200">
                    {(() => {
                      let cumulativePercentage = 0;
                      return userDistribution.map((segment, index) => {
                        const percentage = parseFloat(segment.value);
                        const startAngle = cumulativePercentage * 3.6;
                        const endAngle = (cumulativePercentage + percentage) * 3.6;
                        
                        const x1 = 100 + 80 * Math.cos((startAngle - 90) * Math.PI / 180);
                        const y1 = 100 + 80 * Math.sin((startAngle - 90) * Math.PI / 180);
                        const x2 = 100 + 80 * Math.cos((endAngle - 90) * Math.PI / 180);
                        const y2 = 100 + 80 * Math.sin((endAngle - 90) * Math.PI / 180);
                        
                        const largeArcFlag = percentage > 50 ? 1 : 0;
                        
                        const pathData = [
                          `M 100 100`,
                          `L ${x1} ${y1}`,
                          `A 80 80 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                          'Z'
                        ].join(' ');

                        cumulativePercentage += percentage;
                        
                        return (
                          <path
                            key={index}
                            d={pathData}
                            fill={segment.color}
                            stroke="white"
                            strokeWidth="2"
                          />
                        );
                      });
                    })()}
                    <circle cx="100" cy="100" r="40" fill="white" />
                  </svg>
                </div>
                <div className="pie-legend">
                  {userDistribution.map((entry, index) => (
                    <div key={index} className="legend-item">
                      <div 
                        className="legend-color" 
                        style={{ backgroundColor: entry.color }}
                      ></div>
                      <span className="legend-text">{entry.name}</span>
                      <span className="legend-percentage">{entry.value}%</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="no-data">No data available</div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .admin-dashboard {
          padding: 2rem;
          background-color: #f8fafc;
          min-height: 100vh;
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

        .loading {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          height: 400px;
          gap: 1rem;
          font-size: 1.125rem;
          color: #64748b;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #e5e7eb;
          border-top: 4px solid #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .error-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          padding: 3rem;
        }

        .error-message {
          background: #fee2e2;
          color: #dc2626;
          padding: 1rem 1.5rem;
          border-radius: 8px;
          text-align: center;
        }

        .retry-btn {
          background: #3b82f6;
          color: white;
          border: none;
          padding: 0.5rem 1.5rem;
          border-radius: 6px;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .retry-btn:hover {
          background: #2563eb;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .stat-card {
          background: white;
          border-radius: 12px;
          padding: 1.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .stat-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
        }

        .stat-info h3 {
          font-size: 0.875rem;
          color: #64748b;
          margin-bottom: 0.5rem;
          font-weight: 500;
        }

        .stat-value {
          font-size: 2.25rem;
          font-weight: bold;
          color: #1f2937;
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-icon.users {
          background: #dbeafe;
          color: #3b82f6;
        }

        .stat-icon.donors {
          background: #fecaca;
          color: #ef4444;
        }

        .stat-icon.donations {
          background: #d1fae5;
          color: #10b981;
        }

        .stat-icon.approvals {
          background: #fef3c7;
          color: #f59e0b;
        }

        .stat-footer {
          font-size: 0.875rem;
        }

        .stat-change {
          font-weight: 500;
        }

        .stat-change.positive {
          color: #10b981;
        }

        .stat-change.negative {
          color: #ef4444;
        }

        .stat-change.attention {
          color: #f59e0b;
        }

        .stat-change.normal {
          color: #64748b;
        }

        .charts-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 2rem;
        }

        .chart-card {
          background: white;
          border-radius: 12px;
          padding: 1.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .chart-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .chart-header h3 {
          font-size: 1.125rem;
          font-weight: 600;
          color: #1f2937;
          margin: 0;
        }

        .chart-legend {
          display: flex;
          gap: 1.5rem;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          color: #64748b;
        }

        .legend-color {
          width: 12px;
          height: 12px;
          border-radius: 2px;
        }

        .legend-color.donations {
          background-color: #ef4444;
        }

        .legend-color.requests {
          background-color: #f97316;
        }

        .bar-chart {
          display: flex;
          align-items: end;
          justify-content: space-between;
          height: 240px;
          padding: 0 1rem 2rem 1rem;
          border-bottom: 1px solid #e5e7eb;
          position: relative;
        }

        .no-data {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: #9ca3af;
          font-size: 0.875rem;
        }

        .bar-group {
          display: flex;
          flex-direction: column;
          align-items: center;
          flex: 1;
          max-width: 60px;
        }

        .bars {
          display: flex;
          align-items: end;
          gap: 2px;
          height: 200px;
          margin-bottom: 0.5rem;
        }

        .bar {
          width: 20px;
          border-radius: 2px 2px 0 0;
          position: relative;
          transition: all 0.3s ease;
        }

        .bar:hover {
          opacity: 0.8;
        }

        .bar:hover::after {
          content: attr(data-value);
          position: absolute;
          top: -30px;
          left: 50%;
          transform: translateX(-50%);
          background: #1f2937;
          color: white;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.75rem;
          white-space: nowrap;
        }

        .donations-bar {
          background-color: #ef4444;
        }

        .requests-bar {
          background-color: #f97316;
        }

        .bar-label {
          font-size: 0.75rem;
          color: #64748b;
          font-weight: 500;
        }

        .pie-chart-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
        }

        .pie-chart {
          display: flex;
          justify-content: center;
        }

        .pie-legend {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          width: 100%;
        }

        .pie-legend .legend-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.5rem 0;
          border-bottom: 1px solid #f3f4f6;
        }

        .pie-legend .legend-item:last-child {
          border-bottom: none;
        }

        .pie-legend .legend-color {
          width: 16px;
          height: 16px;
          border-radius: 4px;
          margin-right: 0.75rem;
        }

        .legend-text {
          flex: 1;
          font-size: 0.875rem;
          color: #1f2937;
          font-weight: 500;
        }

        .legend-percentage {
          font-size: 0.875rem;
          color: #64748b;
          font-weight: 600;
        }

        @media (max-width: 1024px) {
          .charts-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .admin-dashboard {
            padding: 1rem;
          }

          .dashboard-header h1 {
            font-size: 2rem;
          }

          .stats-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .charts-grid {
            gap: 1rem;
          }

          .stat-card {
            padding: 1rem;
          }

          .chart-card {
            padding: 1rem;
          }

          .chart-header {
            flex-direction: column;
            gap: 1rem;
            align-items: flex-start;
          }

          .chart-legend {
            gap: 1rem;
          }

          .bar-chart {
            padding: 0 0.5rem 1.5rem 0.5rem;
            height: 200px;
          }

          .bars {
            height: 160px;
          }
        }

        @media (max-width: 640px) {
          .stat-header {
            flex-direction: column;
            gap: 1rem;
            align-items: center;
            text-align: center;
          }

          .stat-value {
            font-size: 1.75rem;
          }

          .bar-chart {
            overflow-x: auto;
          }

          .chart-legend {
            flex-direction: column;
            gap: 0.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
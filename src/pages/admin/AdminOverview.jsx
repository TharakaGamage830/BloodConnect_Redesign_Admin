import React, { useState, useEffect } from 'react';
import { TrendingUp, Users, Calendar, AlertCircle, CheckCircle, Activity, FileText } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useNavigate } from 'react-router-dom';

const AdminOverview = () => {
  const [overviewData, setOverviewData] = useState({
    monthlyTrend: [],
    bloodGroupDistribution: [],
    systemActivity: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate(); 
  useEffect(() => {
    const fetchOverviewData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch data from real API
        const data = await adminService.getOverview();
        
        // Set the data directly from API response
        setOverviewData({
          monthlyTrend: data.monthlyTrend || [],
          bloodGroupDistribution: data.bloodGroupDistribution || [],
          systemActivity: data.systemActivity || []
        });
      } catch (err) {
        console.error('Error fetching overview data:', err);
        setError(err.response?.data?.message || err.message || 'Failed to fetch overview data');
      } finally {
        setLoading(false);
      }
    };

    fetchOverviewData();
  }, []);

  const getActivityIcon = (iconType) => {
    switch (iconType) {
      case 'user-plus':
        return <Users size={16} />;
      case 'alert-circle':
        return <AlertCircle size={16} />;
      case 'calendar':
        return <Calendar size={16} />;
      case 'check-circle':
        return <CheckCircle size={16} />;
      case 'activity':
        return <Activity size={16} />;
      default:
        return <Activity size={16} />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'success':
        return '#10b981';
      case 'warning':
        return '#f59e0b';
      case 'error':
        return '#ef4444';
      default:
        return '#3b82f6';
    }
  };

  if (loading) {
    return (
      <div className="admin-overview">
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading overview...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-overview">
        <div className="error">
          <AlertCircle size={48} color="#ef4444" />
          <p>Error loading overview: {error}</p>
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      </div>
    );
  }

  // Check if we have data
  const hasMonthlyData = overviewData.monthlyTrend?.length > 0;
  const hasBloodGroupData = overviewData.bloodGroupDistribution?.length > 0;
  const hasActivityData = overviewData.systemActivity?.length > 0;

  return (
    <div className="admin-overview">

      <div className="report-action-section">
        <button 
          className="generate-report-btn"
          onClick={() => navigate('/admin/generate-reports')}
        >
          <FileText size={20} />
          Generate System Report
        </button>
      </div>

      {/* Monthly Donation Trend Chart */}
      <div className="trend-section">
        <div className="section-header">
          <h2>Monthly Donation Trend</h2>
          <TrendingUp size={20} />
        </div>
        
        {hasMonthlyData ? (
          <div className="chart-container">
            <div className="chart-wrapper">
              <svg viewBox="0 0 800 300" className="trend-chart">
                {/* Grid lines */}
                <defs>
                  <pattern id="grid" width="100" height="60" patternUnits="userSpaceOnUse">
                    <path d="M 100 0 L 0 0 0 60" fill="none" stroke="#f3f4f6" strokeWidth="1"/>
                  </pattern>
                </defs>
                <rect width="800" height="300" fill="url(#grid)" />
                
                {/* Y-axis labels */}
                {(() => {
                  const maxValue = Math.max(
                    ...overviewData.monthlyTrend.flatMap(d => [d.donations, d.requests]),
                    1
                  );
                  const yStep = Math.ceil(maxValue / 4);
                  const yLabels = [yStep * 4, yStep * 3, yStep * 2, yStep, 0];
                  
                  return yLabels.map((value, index) => (
                    <g key={index}>
                      <text x="30" y={60 + index * 60 + 5} fontSize="12" fill="#9ca3af" textAnchor="middle">
                        {value}
                      </text>
                      <line x1="50" y1={60 + index * 60} x2="750" y2={60 + index * 60} stroke="#f3f4f6" strokeWidth="1" />
                    </g>
                  ));
                })()}
                
                {/* Data lines */}
                {(() => {
                  const xStep = 700 / (overviewData.monthlyTrend.length - 1 || 1);
                  const maxValue = Math.max(
                    ...overviewData.monthlyTrend.flatMap(d => [d.donations, d.requests]),
                    1
                  );
                  
                  // Donations line (red)
                  const donationsPath = overviewData.monthlyTrend
                    .map((data, index) => {
                      const x = 50 + index * xStep;
                      const y = 300 - 60 - (data.donations / maxValue) * 180;
                      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
                    })
                    .join(' ');
                  
                  // Requests line (green)
                  const requestsPath = overviewData.monthlyTrend
                    .map((data, index) => {
                      const x = 50 + index * xStep;
                      const y = 300 - 60 - (data.requests / maxValue) * 180;
                      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
                    })
                    .join(' ');
                  
                  return (
                    <>
                      <path d={donationsPath} fill="none" stroke="#ef4444" strokeWidth="3" />
                      <path d={requestsPath} fill="none" stroke="#10b981" strokeWidth="3" />
                      
                      {/* Data points */}
                      {overviewData.monthlyTrend.map((data, index) => {
                        const x = 50 + index * xStep;
                        const donationsY = 300 - 60 - (data.donations / maxValue) * 180;
                        const requestsY = 300 - 60 - (data.requests / maxValue) * 180;
                        
                        return (
                          <g key={index}>
                            <circle cx={x} cy={donationsY} r="4" fill="#ef4444" />
                            <circle cx={x} cy={requestsY} r="4" fill="#10b981" />
                          </g>
                        );
                      })}
                    </>
                  );
                })()}
                
                {/* X-axis labels */}
                {overviewData.monthlyTrend.map((data, index) => {
                  const xStep = 700 / (overviewData.monthlyTrend.length - 1 || 1);
                  const x = 50 + index * xStep;
                  return (
                    <text key={index} x={x} y={290} fontSize="12" fill="#9ca3af" textAnchor="middle">
                      {data.month}
                    </text>
                  );
                })}
              </svg>
            </div>
            
            <div className="chart-legend">
              <div className="legend-item">
                <div className="legend-color" style={{ backgroundColor: '#ef4444' }}></div>
                <span>Donations</span>
              </div>
              <div className="legend-item">
                <div className="legend-color" style={{ backgroundColor: '#10b981' }}></div>
                <span>Requests</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="no-data">
            <p>No monthly trend data available</p>
          </div>
        )}
      </div>

      <div className="bottom-section">
        {/* Blood Group Distribution */}
        {/* <div className="distribution-section">
          <div className="section-header">
            <h3>Blood Group Distribution</h3>
          </div>
          
          {hasBloodGroupData ? (
            <div className="distribution-list">
              {overviewData.bloodGroupDistribution.map((group, index) => {
                const maxUnits = Math.max(
                  ...overviewData.bloodGroupDistribution.map(g => g.units),
                  1
                );
                const barWidth = (group.units / maxUnits) * 100;
                
                return (
                  <div key={index} className="distribution-item">
                    <div className="blood-group-label">{group.bloodGroup}</div>
                    <div className="distribution-bar">
                      <div 
                        className="bar-fill"
                        style={{ 
                          width: `${barWidth}%`,
                          backgroundColor: group.color 
                        }}
                      ></div>
                    </div>
                    <div className="units-label">{group.units} units</div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="no-data">
              <p>No blood group data available</p>
            </div>
          )}
        </div> */}

        {/* System Activity */}
        <div className="activity-section">
          <div className="section-header">
            <h3>System Activity</h3>
          </div>
          
          {hasActivityData ? (
            <div className="activity-list">
              {overviewData.systemActivity.map((activity) => (
                <div key={activity.id} className="activity-item">
                  <div 
                    className="activity-icon"
                    style={{ 
                      backgroundColor: `${getActivityColor(activity.type)}15`, 
                      color: getActivityColor(activity.type) 
                    }}
                  >
                    {getActivityIcon(activity.icon)}
                  </div>
                  <div className="activity-content">
                    <div className="activity-title">{activity.title}</div>
                    <div className="activity-time">{activity.time}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-data">
              <p>No recent activity</p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .admin-overview {
          padding: 2rem;
          max-width: 1400px;
          margin: 0 auto;
        }

        .report-action-section {
          margin-bottom: 2rem;
          display: flex;
          justify-content: flex-end;
        }

        .generate-report-btn {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 2rem;
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }

        .generate-report-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
        }

        .generate-report-btn:active {
          transform: translateY(0);
        }

        .loading, .error {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 400px;
          text-align: center;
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

        .error p {
          color: #6b7280;
          font-size: 0.95rem;
        }

        .error button {
          margin-top: 1rem;
          padding: 0.5rem 1.5rem;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.875rem;
          font-weight: 500;
          transition: background 0.2s;
        }

        .error button:hover {
          background: #2563eb;
        }

        .trend-section {
          background: white;
          border-radius: 12px;
          padding: 2rem;
          margin-bottom: 2rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          border: 1px solid #e5e7eb;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .section-header h2, .section-header h3 {
          font-size: 1.25rem;
          font-weight: 600;
          color: #1f2937;
          margin: 0;
        }

        .chart-container {
          position: relative;
        }

        .chart-wrapper {
          background: #fafafa;
          border-radius: 8px;
          padding: 1rem;
        }

        .trend-chart {
          width: 100%;
          height: 300px;
        }

        .chart-legend {
          display: flex;
          justify-content: center;
          gap: 2rem;
          margin-top: 1rem;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          color: #6b7280;
        }

        .legend-color {
          width: 16px;
          height: 16px;
          border-radius: 4px;
        }

        .no-data {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 3rem;
          color: #9ca3af;
          font-size: 0.875rem;
        }

        .bottom-section {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }

        .distribution-section, .activity-section {
          background: white;
          border-radius: 12px;
          padding: 2rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          border: 1px solid #e5e7eb;
        }

        .distribution-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .distribution-item {
          display: grid;
          grid-template-columns: 40px 1fr 80px;
          align-items: center;
          gap: 1rem;
        }

        .blood-group-label {
          font-weight: 600;
          color: #1f2937;
          font-size: 0.875rem;
        }

        .distribution-bar {
          height: 8px;
          background: #f3f4f6;
          border-radius: 4px;
          overflow: hidden;
        }

        .bar-fill {
          height: 100%;
          border-radius: 4px;
          transition: width 0.3s ease;
        }

        .units-label {
          font-size: 0.75rem;
          color: #6b7280;
          text-align: right;
        }

        .activity-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .activity-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          border-radius: 8px;
          background: #fafafa;
          transition: background-color 0.2s;
        }

        .activity-item:hover {
          background: #f5f5f5;
        }

        .activity-icon {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .activity-content {
          flex: 1;
        }

        .activity-title {
          font-size: 0.875rem;
          font-weight: 500;
          color: #1f2937;
          margin-bottom: 0.25rem;
        }

        .activity-time {
          font-size: 0.75rem;
          color: #6b7280;
        }

        /* Mobile Responsive */
        @media (max-width: 1024px) {
          .bottom-section {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .admin-overview {
            padding: 1rem;
          }

          .trend-section, .distribution-section, .activity-section {
            padding: 1.5rem;
          }

          .section-header {
            flex-direction: column;
            gap: 1rem;
            align-items: flex-start;
          }

          .chart-legend {
            gap: 1rem;
          }

          .bottom-section {
            gap: 1rem;
          }
        }

        @media (max-width: 480px) {
          .distribution-item {
            grid-template-columns: 35px 1fr 70px;
            gap: 0.75rem;
          }

          .blood-group-label {
            font-size: 0.75rem;
          }

          .units-label {
            font-size: 0.625rem;
          }

          .activity-item {
            padding: 0.75rem;
          }

          .activity-title {
            font-size: 0.8125rem;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminOverview;
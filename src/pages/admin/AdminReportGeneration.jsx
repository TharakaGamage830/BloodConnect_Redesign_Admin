import React, { useState } from 'react';
import { FileText, Download, Calendar, Filter, CheckSquare, Loader } from 'lucide-react';
import { adminService } from '../../services/adminService';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const AdminReportGeneration = () => {
  const [timeFrame, setTimeFrame] = useState('monthly');
  const [customDates, setCustomDates] = useState({
    startDate: '',
    endDate: ''
  });
  const [selectedCategories, setSelectedCategories] = useState({
    donors: true,
    donations: true,
    recipients: true,
    events: true,
    requests: true,
    bloodbanks: true,
    adminActivities: true
  });
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);

  const categories = [
    { id: 'donors', label: 'Donors', description: 'All registered donors and their details' },
    { id: 'donations', label: 'Donations', description: 'Blood donation records and statistics' },
    { id: 'recipients', label: 'Recipients', description: 'Individual recipients, organizations, and blood banks' },
    { id: 'events', label: 'Events', description: 'Blood donation events and campaigns' },
    { id: 'requests', label: 'Blood Requests', description: 'Active and completed blood requests' },
    { id: 'bloodbanks', label: 'Blood Banks', description: 'Blood bank information and inventory' },
    { id: 'adminActivities', label: 'Admin Activities', description: 'Administrative actions and logs' }
  ];

  const handleCategoryToggle = (categoryId) => {
    setSelectedCategories(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
    }));
  };

  const handleSelectAll = () => {
    const allSelected = Object.values(selectedCategories).every(v => v);
    const newState = {};
    Object.keys(selectedCategories).forEach(key => {
      newState[key] = !allSelected;
    });
    setSelectedCategories(newState);
  };

  const fetchSummary = async () => {
    try {
      setLoading(true);
      setError(null);

      const filters = {
        timeFrame,
        ...(timeFrame === 'custom' && customDates)
      };

      const data = await adminService.getReportSummary(filters);
      setSummary(data);
    } catch (err) {
      console.error('Error fetching summary:', err);
      setError(err.response?.data?.message || 'Failed to fetch summary');
    } finally {
      setLoading(false);
    }
  };

  const formatValue = (value) => {
    if (value === null || value === undefined) return 'N/A';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'object' && value instanceof Date) {
      return value.toLocaleDateString();
    }
    if (typeof value === 'object') {
      return JSON.stringify(value).substring(0, 50) + '...';
    }
    return String(value).substring(0, 100);
  };

  const formatCategoryTitle = (category) => {
    return category
      .replace(/([A-Z])/g, ' $1')
      .trim()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const formatColumnName = (col) => {
    return col
      .replace(/([A-Z])/g, ' $1')
      .trim()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const addAggregatedData = (doc, data, yPos) => {
    let yPosition = yPos;

    const aggregationTypes = [
      { key: 'byBloodGroup', label: 'By Blood Group' },
      { key: 'byStatus', label: 'By Status' },
      { key: 'byUrgency', label: 'By Urgency' },
      { key: 'byType', label: 'By Type' },
      { key: 'byAction', label: 'By Action' }
    ];

    aggregationTypes.forEach(({ key, label }) => {
      if (data[key] && data[key].length > 0) {
        // Check if we need a new page
        if (yPosition + 30 > 270) {
          doc.addPage();
          yPosition = 20;
        }

        doc.setFontSize(10);
        doc.setFont(undefined, 'bold');
        doc.text(label + ':', 20, yPosition);
        yPosition += 6;
        
        doc.setFont(undefined, 'normal');
        data[key].forEach(item => {
          if (yPosition + 10 > 270) {
            doc.addPage();
            yPosition = 20;
          }
          doc.text(`${item._id || 'Unknown'}: ${item.count}`, 30, yPosition);
          yPosition += 5;
        });
        
        yPosition += 5;
      }
    });

    return yPosition;
  };

  const generatePDF = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get selected category IDs
      const selectedCategoryIds = Object.keys(selectedCategories).filter(
        key => selectedCategories[key]
      );

      if (selectedCategoryIds.length === 0) {
        setError('Please select at least one category');
        setLoading(false);
        return;
      }

      // Validate custom dates
      if (timeFrame === 'custom') {
        if (!customDates.startDate || !customDates.endDate) {
          setError('Please select both start and end dates for custom range');
          setLoading(false);
          return;
        }
        if (new Date(customDates.startDate) > new Date(customDates.endDate)) {
          setError('Start date must be before end date');
          setLoading(false);
          return;
        }
      }

      const filters = {
        timeFrame,
        ...(timeFrame === 'custom' && customDates),
        categories: selectedCategoryIds
      };

      // Fetch report data
      const reportData = await adminService.generateReport(filters);

      // Check if we have data
      if (!reportData || !reportData.data) {
        setError('No data available for the selected criteria');
        setLoading(false);
        return;
      }

      // Generate PDF
      const doc = new jsPDF();
      let yPosition = 20;

      // Title
      doc.setFontSize(20);
      doc.setFont(undefined, 'bold');
      doc.text('Blood Donation System Report', 105, yPosition, { align: 'center' });
      yPosition += 10;

      // Metadata
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      doc.text(`Generated: ${new Date(reportData.metadata.generatedAt).toLocaleString()}`, 20, yPosition);
      yPosition += 6;
      doc.text(`Period: ${new Date(reportData.metadata.startDate).toLocaleDateString()} - ${new Date(reportData.metadata.endDate).toLocaleDateString()}`, 20, yPosition);
      yPosition += 6;
      doc.text(`Time Frame: ${timeFrame.charAt(0).toUpperCase() + timeFrame.slice(1)}`, 20, yPosition);
      yPosition += 12;

      // Add line
      doc.setLineWidth(0.5);
      doc.line(20, yPosition, 190, yPosition);
      yPosition += 10;

      // Generate sections for each category
      Object.keys(reportData.data).forEach((category) => {
        const data = reportData.data[category];
        
        // Check if we need a new page for section header
        if (yPosition + 30 > 270) {
          doc.addPage();
          yPosition = 20;
        }

        // Section title
        doc.setFontSize(14);
        doc.setFont(undefined, 'bold');
        const categoryTitle = formatCategoryTitle(category);
        doc.text(categoryTitle, 20, yPosition);
        yPosition += 8;

        // Total count
        doc.setFontSize(10);
        doc.setFont(undefined, 'normal');
        doc.text(`Total: ${data.total || 0}`, 20, yPosition);
        yPosition += 8;

        // Create table based on category
        if (data.list && data.list.length > 0) {
          const tableData = data.list.slice(0, 100); // Limit to 100 rows per category
          const firstItem = tableData[0];
          const columns = Object.keys(firstItem);
          
          const rows = tableData.map(item => 
            columns.map(col => formatValue(item[col]))
          );

          autoTable(doc, {
            startY: yPosition,
            head: [columns.map(col => formatColumnName(col))],
            body: rows,
            styles: { 
              fontSize: 8,
              cellPadding: 2,
              overflow: 'linebreak',
              halign: 'left'
            },
            headStyles: { 
              fillColor: [59, 130, 246],
              fontStyle: 'bold',
              halign: 'left'
            },
            margin: { left: 20, right: 20 },
            theme: 'striped'
          });

          // Update yPosition after table is drawn
          yPosition = doc.lastAutoTable.finalY + 10;
        }

        // Add aggregated data
        yPosition = addAggregatedData(doc, data, yPosition);
        yPosition += 5;
      });

      // Save PDF
      const fileName = `Blood-System-Report-${timeFrame}-${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);

      setLoading(false);
      setError(null);
      
    } catch (err) {
      console.error('Error generating PDF:', err);
      setError(err.response?.data?.message || err.message || 'Failed to generate report');
      setLoading(false);
    }
  };

  return (
    <div className="report-generation">
      <div className="report-header">
        <div className="header-content">
          <FileText size={32} color="#3b82f6" />
          <div>
            <h1>Generate System Report</h1>
            <p>Create comprehensive reports for different time periods and data categories</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      )}

      <div className="report-content">
        {/* Time Frame Selection */}
        <div className="section">
          <div className="section-header">
            <Calendar size={20} />
            <h2>Select Time Period</h2>
          </div>

          <div className="time-frame-options">
            <button
              className={`time-option ${timeFrame === 'weekly' ? 'active' : ''}`}
              onClick={() => setTimeFrame('weekly')}
            >
              <div className="option-title">Weekly</div>
              <div className="option-desc">Last 7 days</div>
            </button>

            <button
              className={`time-option ${timeFrame === 'monthly' ? 'active' : ''}`}
              onClick={() => setTimeFrame('monthly')}
            >
              <div className="option-title">Monthly</div>
              <div className="option-desc">Last 30 days</div>
            </button>

            <button
              className={`time-option ${timeFrame === 'yearly' ? 'active' : ''}`}
              onClick={() => setTimeFrame('yearly')}
            >
              <div className="option-title">Yearly</div>
              <div className="option-desc">Last 365 days</div>
            </button>

            <button
              className={`time-option ${timeFrame === 'custom' ? 'active' : ''}`}
              onClick={() => setTimeFrame('custom')}
            >
              <div className="option-title">Custom</div>
              <div className="option-desc">Select date range</div>
            </button>
          </div>

          {timeFrame === 'custom' && (
            <div className="custom-date-range">
              <div className="date-input">
                <label>Start Date</label>
                <input
                  type="date"
                  value={customDates.startDate}
                  onChange={(e) => setCustomDates({ ...customDates, startDate: e.target.value })}
                  max={customDates.endDate || undefined}
                />
              </div>
              <div className="date-input">
                <label>End Date</label>
                <input
                  type="date"
                  value={customDates.endDate}
                  onChange={(e) => setCustomDates({ ...customDates, endDate: e.target.value })}
                  min={customDates.startDate || undefined}
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>
          )}
        </div>

        {/* Category Selection */}
        <div className="section">
          <div className="section-header">
            <Filter size={20} />
            <h2>Select Data Categories</h2>
            <button className="select-all-btn" onClick={handleSelectAll}>
              <CheckSquare size={16} />
              {Object.values(selectedCategories).every(v => v) ? 'Deselect All' : 'Select All'}
            </button>
          </div>

          <div className="categories-grid">
            {categories.map(category => (
              <div
                key={category.id}
                className={`category-card ${selectedCategories[category.id] ? 'selected' : ''}`}
                onClick={() => handleCategoryToggle(category.id)}
              >
                <div className="category-checkbox">
                  {selectedCategories[category.id] && <CheckSquare size={20} color="#3b82f6" />}
                  {!selectedCategories[category.id] && <div className="empty-checkbox"></div>}
                </div>
                <div className="category-info">
                  <h3>{category.label}</h3>
                  <p>{category.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Preview Summary */}
        <div className="section">
          <div className="section-header">
            <h2>Report Preview</h2>
            <button className="preview-btn" onClick={fetchSummary} disabled={loading}>
              {loading ? <Loader size={16} className="spinner" /> : 'Load Preview'}
            </button>
          </div>

          {summary && (
            <div className="summary-grid">
              {Object.entries(summary).map(([key, value]) => (
                <div key={key} className="summary-card">
                  <div className="summary-label">{formatCategoryTitle(key)}</div>
                  <div className="summary-value">{value}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Generate Button */}
        <div className="generate-section">
          <button
            className="generate-btn"
            onClick={generatePDF}
            disabled={loading || Object.values(selectedCategories).every(v => !v)}
          >
            {loading ? (
              <>
                <Loader size={20} className="spinner" />
                Generating Report...
              </>
            ) : (
              <>
                <Download size={20} />
                Generate & Download PDF Report
              </>
            )}
          </button>
          <p className="generate-hint">
            Report will be downloaded as a PDF file with all selected categories
          </p>
        </div>
      </div>

      <style>{`
        .report-generation {
          padding: 2rem;
          max-width: 1200px;
          margin: 0 auto;
        }

        .report-header {
          margin-bottom: 2rem;
        }

        .header-content {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .header-content h1 {
          font-size: 2rem;
          font-weight: 700;
          color: #1f2937;
          margin: 0;
        }

        .header-content p {
          color: #6b7280;
          margin: 0.5rem 0 0 0;
        }

        .alert {
          padding: 1rem;
          border-radius: 8px;
          margin-bottom: 1.5rem;
        }

        .alert-error {
          background: #fee2e2;
          color: #991b1b;
          border: 1px solid #ef4444;
        }

        .report-content {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .section {
          background: white;
          border-radius: 12px;
          padding: 2rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .section-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
        }

        .section-header h2 {
          font-size: 1.25rem;
          font-weight: 600;
          color: #1f2937;
          margin: 0;
          flex: 1;
        }

        .select-all-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: #f3f4f6;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          color: #374151;
          cursor: pointer;
          font-size: 0.875rem;
          font-weight: 500;
          transition: all 0.2s;
        }

        .select-all-btn:hover {
          background: #e5e7eb;
        }

        .time-frame-options {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 1rem;
        }

        .time-option {
          padding: 1.5rem 1rem;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          background: white;
          cursor: pointer;
          transition: all 0.2s;
          text-align: center;
        }

        .time-option:hover {
          border-color: #3b82f6;
          background: #eff6ff;
        }

        .time-option.active {
          border-color: #3b82f6;
          background: #eff6ff;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .option-title {
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 0.25rem;
        }

        .option-desc {
          font-size: 0.875rem;
          color: #6b7280;
        }

        .custom-date-range {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
          margin-top: 1.5rem;
          padding-top: 1.5rem;
          border-top: 1px solid #e5e7eb;
        }

        .date-input label {
          display: block;
          font-size: 0.875rem;
          font-weight: 500;
          color: #374151;
          margin-bottom: 0.5rem;
        }

        .date-input input {
          width: 100%;
          padding: 0.75rem;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 0.875rem;
        }

        .date-input input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .categories-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1rem;
        }

        .category-card {
          display: flex;
          align-items: flex-start;
          gap: 1rem;
          padding: 1.25rem;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .category-card:hover {
          border-color: #3b82f6;
          background: #eff6ff;
        }

        .category-card.selected {
          border-color: #3b82f6;
          background: #eff6ff;
        }

        .category-checkbox {
          flex-shrink: 0;
        }

        .empty-checkbox {
          width: 20px;
          height: 20px;
          border: 2px solid #d1d5db;
          border-radius: 4px;
        }

        .category-info h3 {
          font-size: 1rem;
          font-weight: 600;
          color: #1f2937;
          margin: 0 0 0.25rem 0;
        }

        .category-info p {
          font-size: 0.875rem;
          color: #6b7280;
          margin: 0;
        }

        .preview-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.875rem;
          font-weight: 500;
          transition: background 0.2s;
        }

        .preview-btn:hover:not(:disabled) {
          background: #2563eb;
        }

        .preview-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .summary-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 1rem;
        }

        .summary-card {
          padding: 1.5rem;
          background: #f9fafb;
          border-radius: 8px;
          text-align: center;
        }

        .summary-label {
          font-size: 0.875rem;
          color: #6b7280;
          margin-bottom: 0.5rem;
        }

        .summary-value {
          font-size: 2rem;
          font-weight: 700;
          color: #1f2937;
        }

        .generate-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          padding: 2rem;
          background: #f9fafb;
          border-radius: 12px;
        }

        .generate-btn {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 2rem;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .generate-btn:hover:not(:disabled) {
          background: #2563eb;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }

        .generate-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .generate-hint {
          font-size: 0.875rem;
          color: #6b7280;
          text-align: center;
          margin: 0;
        }

        .spinner {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .report-generation {
            padding: 1rem;
          }

          .section {
            padding: 1.5rem;
          }

          .time-frame-options {
            grid-template-columns: 1fr;
          }

          .custom-date-range {
            grid-template-columns: 1fr;
          }

          .categories-grid {
            grid-template-columns: 1fr;
          }

          .summary-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </div>
  );
};

export default AdminReportGeneration;
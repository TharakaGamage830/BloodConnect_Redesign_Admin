import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import { adminService } from '../../services/adminService';
import { toast } from 'react-toastify';
import { 
  ArrowLeft, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Droplets, 
  Shield,
  Edit2,
  Save,
  X,
  CheckCircle,
  Clock,
  Camera
} from 'lucide-react';
import './AdminProfile.css';

const API_BASE = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:3000';

const AdminProfile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const fileInputRef = useRef(null);

  const handleProfilePictureUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only JPG and PNG images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5MB.');
      return;
    }

    const formData = new FormData();
    formData.append('profilePicture', file);

    try {
      const result = await adminService.uploadProfilePicture(formData);
      toast.success('Profile picture updated!');
      setUser(prev => ({ ...prev, profilePicture: result.profilePicture }));
      localStorage.setItem('userProfilePicture', result.profilePicture);
    } catch (err) {
      console.error('Error uploading profile picture:', err);
      toast.error('Failed to upload profile picture.');
    }
  };

  useEffect(() => {
    fetchAdminProfile();
  }, []);

  const fetchAdminProfile = async () => {
    try {
      setLoading(true);
      const profile = await authService.getProfile();
      setUser(profile);
      setEditData({
        name: profile.name || '',
        phone: profile.phone || '',
        address: profile.address || '',
        district: profile.district || ''
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setMessage('');
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData({
      name: user.name || '',
      phone: user.phone || '',
      address: user.address || '',
      district: user.district || ''
    });
    setMessage('');
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setMessage('');
      await authService.updateProfile(editData);
      await fetchAdminProfile();
      setIsEditing(false);
      setMessage('Profile updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Failed to update profile. Please try again.');
      console.error('Error updating profile:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (e) => {
    setEditData({
      ...editData,
      [e.target.name]: e.target.value
    });
  };

  const getRoleBadgeColor = (role) => {
    const colors = {
      admin: '#dc2626',
      donor: '#059669',
      recipient: '#2563eb',
      organization: '#7c3aed',
      bloodbank: '#ea580c'
    };
    return colors[role] || '#6b7280';
  };

  const getApprovalStatus = () => {
    if (user.role === 'admin') return { text: 'Admin', color: '#dc2626', icon: Shield };
    if (user.isApproved) return { text: 'Approved', color: '#059669', icon: CheckCircle };
    return { text: 'Pending Approval', color: '#d97706', icon: Clock };
  };

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: '#ffffff'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{
            width: '3rem',
            height: '3rem',
            border: '3px solid #fecaca',
            borderTopColor: '#dc2626',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }} />
          <p style={{ color: '#6b7280' }}>Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: '#ffffff'
      }}>
        <p style={{ color: '#dc2626' }}>Failed to load profile</p>
      </div>
    );
  }

  const approvalStatus = getApprovalStatus();
  const StatusIcon = approvalStatus.icon;

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(to bottom right, #ffffff, #fefefe, #ffffff)',
      padding: '2rem 1rem'
    }}>
      {/* Header */}
      <div style={{ 
        maxWidth: '64rem', 
        margin: '0 auto',
        marginBottom: '2rem'
      }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1.25rem',
            background: 'white',
            border: '2px solid #e5e7eb',
            borderRadius: '0.75rem',
            color: '#374151',
            fontWeight: '500',
            cursor: 'pointer',
            transition: 'all 0.2s',
            fontSize: '0.875rem'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#f9fafb';
            e.currentTarget.style.borderColor = '#dc2626';
            e.currentTarget.style.color = '#dc2626';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'white';
            e.currentTarget.style.borderColor = '#e5e7eb';
            e.currentTarget.style.color = '#374151';
          }}
        >
          <ArrowLeft style={{ width: '1.25rem', height: '1.25rem' }} />
          Back
        </button>
      </div>

      {/* Success Message */}
      {message && (
        <div style={{
          maxWidth: '64rem',
          margin: '0 auto 1rem',
          padding: '1rem',
          background: message.includes('success') ? '#d1fae5' : '#fee2e2',
          border: `1px solid ${message.includes('success') ? '#6ee7b7' : '#fca5a5'}`,
          borderRadius: '0.75rem',
          color: message.includes('success') ? '#065f46' : '#991b1b',
          animation: 'slideDown 0.3s ease-out'
        }}>
          {message}
        </div>
      )}

      {/* Main Container */}
      <div style={{
        maxWidth: '64rem',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: window.innerWidth < 768 ? '1fr' : '1fr 2fr',
        gap: '2rem'
      }}>
        
        {/* Left Column - Profile Card */}
        <div>
          <div style={{
            background: 'white',
            borderRadius: '1.5rem',
            padding: '2rem',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            border: '1px solid #e5e7eb',
            textAlign: 'center'
          }}>
            {/* Avatar */}
            <div 
              style={{
                width: '8rem',
                height: '8rem',
                background: user.profilePicture ? 'transparent' : 'linear-gradient(135deg, #fecaca 0%, #dc2626 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem',
                boxShadow: '0 10px 25px -5px rgba(220, 38, 38, 0.3)',
                position: 'relative',
                cursor: 'pointer',
                overflow: 'hidden'
              }}
              onClick={() => fileInputRef.current?.click()}
            >
              {user.profilePicture ? (
                <img 
                  src={`${API_BASE}${user.profilePicture}`} 
                  alt="Profile" 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <User style={{ width: '4rem', height: '4rem', color: 'white' }} />
              )}
              {/* Camera overlay */}
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                background: 'rgba(0,0,0,0.55)',
                padding: '0.35rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Camera style={{ width: '1rem', height: '1rem', color: 'white' }} />
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png"
                style={{ display: 'none' }}
                onChange={handleProfilePictureUpload}
              />
            </div>

            {/* Name */}
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: 'bold',
              color: '#111827',
              marginBottom: '0.5rem'
            }}>
              {user.name || 'User'}
            </h2>

            {/* Role Badge */}
            <div style={{
              display: 'inline-block',
              padding: '0.375rem 1rem',
              background: getRoleBadgeColor(user.role) + '15',
              color: getRoleBadgeColor(user.role),
              borderRadius: '9999px',
              fontSize: '0.875rem',
              fontWeight: '600',
              marginBottom: '1rem',
              textTransform: 'capitalize'
            }}>
              {user.role}
            </div>

            {/* Approval Status */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.75rem',
              background: approvalStatus.color + '10',
              borderRadius: '0.75rem',
              marginBottom: '1.5rem'
            }}>
              <StatusIcon style={{ width: '1.25rem', height: '1.25rem', color: approvalStatus.color }} />
              <span style={{ fontSize: '0.875rem', fontWeight: '500', color: approvalStatus.color }}>
                {approvalStatus.text}
              </span>
            </div>

            {/* Quick Stats */}
            {user.bloodType && (
              <div style={{
                padding: '1rem',
                background: '#fef2f2',
                borderRadius: '0.75rem',
                marginBottom: '1rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <Droplets style={{ width: '1.25rem', height: '1.25rem', color: '#dc2626' }} />
                  <span style={{ fontWeight: '600', color: '#dc2626', fontSize: '1.125rem' }}>
                    {user.bloodType}
                  </span>
                </div>
                <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>Blood Type</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Details */}
        <div>
          <div style={{
            background: 'white',
            borderRadius: '1.5rem',
            padding: '2rem',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            border: '1px solid #e5e7eb'
          }}>
            <h3 style={{
              fontSize: '1.25rem',
              fontWeight: 'bold',
              color: '#111827',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <User style={{ width: '1.5rem', height: '1.5rem', color: '#dc2626' }} />
              Personal Information
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* Name */}
              <div>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: '#6b7280',
                  marginBottom: '0.5rem'
                }}>
                  <User style={{ width: '1rem', height: '1rem' }} />
                  Full Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="name"
                    value={editData.name}
                    onChange={handleInputChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '0.75rem',
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#dc2626'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  />
                ) : (
                  <p style={{ fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                    {user.name || 'Not provided'}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: '#6b7280',
                  marginBottom: '0.5rem'
                }}>
                  <Mail style={{ width: '1rem', height: '1rem' }} />
                  Email Address
                </label>
                <p style={{ fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                  {user.email}
                </p>
                <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                  Email cannot be changed
                </p>
              </div>

              {/* Phone */}
              <div>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: '#6b7280',
                  marginBottom: '0.5rem'
                }}>
                  <Phone style={{ width: '1rem', height: '1rem' }} />
                  Phone Number
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    name="phone"
                    value={editData.phone}
                    onChange={handleInputChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '0.75rem',
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#dc2626'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  />
                ) : (
                  <p style={{ fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                    {user.phone || 'Not provided'}
                  </p>
                )}
              </div>

              {/* Address */}
              <div>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: '#6b7280',
                  marginBottom: '0.5rem'
                }}>
                  <MapPin style={{ width: '1rem', height: '1rem' }} />
                  Address
                </label>
                {isEditing ? (
                  <textarea
                    name="address"
                    value={editData.address}
                    onChange={handleInputChange}
                    rows="3"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '0.75rem',
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.2s',
                      resize: 'vertical',
                      fontFamily: 'inherit'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#dc2626'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  />
                ) : (
                  <p style={{ fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                    {user.address || 'Not provided'}
                  </p>
                )}
              </div>

              {/* District */}
              <div>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: '#6b7280',
                  marginBottom: '0.5rem'
                }}>
                  <MapPin style={{ width: '1rem', height: '1rem' }} />
                  District
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="district"
                    value={editData.district}
                    onChange={handleInputChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '0.75rem',
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#dc2626'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  />
                ) : (
                  <p style={{ fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                    {user.district || 'Not provided'}
                  </p>
                )}
              </div>

              {/* Registration Date */}
              <div>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: '#6b7280',
                  marginBottom: '0.5rem'
                }}>
                  <Calendar style={{ width: '1rem', height: '1rem' }} />
                  Member Since
                </label>
                <p style={{ fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                  {new Date(user.createdAt).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </div>

            </div>

            {/* Action Buttons */}
            {isEditing && (
              <div style={{
                display: 'flex',
                gap: '1rem',
                marginTop: '2rem'
              }}>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  style={{
                    flex: 1,
                    padding: '0.875rem',
                    background: saving ? '#9ca3af' : 'linear-gradient(to right, #059669, #047857)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.75rem',
                    fontWeight: '600',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    if (!saving) {
                      e.currentTarget.style.background = 'linear-gradient(to right, #047857, #065f46)';
                      e.currentTarget.style.transform = 'scale(1.02)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!saving) {
                      e.currentTarget.style.background = 'linear-gradient(to right, #059669, #047857)';
                      e.currentTarget.style.transform = 'scale(1)';
                    }
                  }}
                >
                  {saving ? (
                    <>
                      <div className="spinner" style={{
                        width: '1.125rem',
                        height: '1.125rem',
                        border: '2px solid rgba(255, 255, 255, 0.3)',
                        borderTopColor: 'white',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite'
                      }} />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save style={{ width: '1.125rem', height: '1.125rem' }} />
                      Save Changes
                    </>
                  )}
                </button>
                <button
                  onClick={handleCancel}
                  disabled={saving}
                  style={{
                    flex: 1,
                    padding: '0.875rem',
                    background: 'white',
                    color: '#6b7280',
                    border: '2px solid #e5e7eb',
                    borderRadius: '0.75rem',
                    fontWeight: '600',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    if (!saving) {
                      e.currentTarget.style.background = '#f9fafb';
                      e.currentTarget.style.borderColor = '#dc2626';
                      e.currentTarget.style.color = '#dc2626';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!saving) {
                      e.currentTarget.style.background = 'white';
                      e.currentTarget.style.borderColor = '#e5e7eb';
                      e.currentTarget.style.color = '#6b7280';
                    }
                  }}
                >
                  <X style={{ width: '1.125rem', height: '1.125rem' }} />
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;

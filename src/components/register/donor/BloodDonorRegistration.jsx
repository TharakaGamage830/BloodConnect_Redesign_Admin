import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { authService } from '../../../services/authService';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import { validateForm } from '../../../utils/validation';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Sri Lankan district center coordinates
const districtCoords = {
  'Ampara': [7.3018, 81.6747],
  'Anuradhapura': [8.3114, 80.4037],
  'Badulla': [6.9934, 81.0550],
  'Batticaloa': [7.7310, 81.6747],
  'Colombo': [6.9271, 79.8612],
  'Galle': [6.0535, 80.2210],
  'Gampaha': [7.0873, 80.0144],
  'Hambantota': [6.1248, 81.1185],
  'Jaffna': [9.6615, 80.0255],
  'Kalutara': [6.5854, 79.9607],
  'Kandy': [7.2906, 80.6337],
  'Kegalle': [7.2513, 80.3464],
  'Kilinochchi': [9.3803, 80.3792],
  'Kurunegala': [7.4863, 80.3647],
  'Mannar': [8.9810, 79.9044],
  'Matale': [7.4675, 80.6234],
  'Matara': [5.9549, 80.5550],
  'Monaragala': [6.8703, 81.3507],
  'Mullaitivu': [9.2671, 80.8142],
  'Nuwara Eliya': [6.9497, 80.7891],
  'Polonnaruwa': [7.9403, 81.0188],
  'Puttalam': [8.0362, 79.8283],
  'Ratnapura': [6.6828, 80.3992],
  'Trincomalee': [8.5873, 81.2152],
  'Vavuniya': [8.7542, 80.4982]
};

const donorPinIcon = L.divIcon({
  html: `<div class="donor-map-pin">
           <div class="pin-pulse"></div>
           <svg viewBox="0 0 24 24" width="28" height="28" fill="#dc3545" stroke="#ffffff" stroke-width="2">
             <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
           </svg>
         </div>`,
  className: 'custom-div-icon',
  iconSize: [28, 28],
  iconAnchor: [14, 28]
});

// Map helper components
function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, 12);
    }
  }, [center, map]);
  return null;
}

function LocationPickerMap({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    }
  });

  return position ? <Marker position={position} icon={donorPinIcon} /> : null;
}

const BloodDonorRegistration = () => {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '', email: '', phoneNumber: '', bloodGroup: '', password: '', confirmPassword: '',
    dateOfBirth: '', weight: '', gender: '', lastBloodDonation: '', district: '', address: '', agreeToConditions: false
  });

  const [mapCenter, setMapCenter] = useState([7.8731, 80.7718]);
  const [markerPosition, setMarkerPosition] = useState(null);

  useEffect(() => {
    if (formData.district && districtCoords[formData.district]) {
      const coords = districtCoords[formData.district];
      setMapCenter(coords);
      setMarkerPosition({ lat: coords[0], lng: coords[1] });
    }
  }, [formData.district]);

  const bloodTypes = ['A+', 'A', 'B+', 'B', 'AB+', 'AB', 'O+', 'O'];
  const districts = [
    'Ampara', 'Anuradhapura', 'Badulla', 'Batticaloa', 'Colombo', 'Galle', 'Gampaha', 'Hambantota',
    'Jaffna', 'Kalutara', 'Kandy', 'Kegalle', 'Kilinochchi', 'Kurunegala', 'Mannar', 'Matale',
    'Matara', 'Monaragala', 'Mullaitivu', 'Nuwara Eliya', 'Polonnaruwa', 'Puttalam', 'Ratnapura',
    'Trincomalee', 'Vavuniya'
  ];

  const medicalConditions = [
    'HIV/AIDS', 'Heart Disease', 'Cancer', 'Hepatitis B', 'Diabetes (Insulin Dependent)', 'Bleeding Disorder'
  ];

  const bloodConditions = [
    'Recent illness or fever', 'New tattoo or piercing',
    'High risk behaviour (multiple sexual partners, drug use)',
    'International travel in past 3 months', 'Blood transfusion received'
  ];

  const validateStep1 = () => {
    const fieldsToValidate = ['fullName', 'email', 'phoneNumber', 'bloodGroup', 'password'];
    const e = validateForm(formData, fieldsToValidate);

    if (!formData.confirmPassword) {
      e.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      e.confirmPassword = 'Passwords do not match';
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep2 = () => {
    const fieldsToValidate = ['dateOfBirth', 'weight', 'gender', 'district', 'address'];
    // Pass donor role context for age restriction validation
    const formCtx = { ...formData, role: 'donor' };
    const e = validateForm(formCtx, fieldsToValidate);

    if (!formData.agreeToConditions) {
      e.agreeToConditions = 'You must agree to the conditions';
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleNextStep = (e) => {
    e.preventDefault();
    validateStep1() && setCurrentStep(2);
  };

  const handleBack = () => currentStep === 2 ? setCurrentStep(1) : window.location.href = '/';
  const handleLoginClick = () => window.location.href = '/login';

  const handleSubmit = async () => {
    if (!validateStep2()) return;

    setIsLoading(true);
    try {
      await authService.registerDonor({
        name: formData.fullName,
        email: formData.email,
        phone: formData.phoneNumber,
        password: formData.password,
        role: "donor",
        bloodGroup: formData.bloodGroup,
        dateOfBirth: formData.dateOfBirth,
        weight: parseFloat(formData.weight),
        gender: formData.gender.charAt(0).toUpperCase() + formData.gender.slice(1),
        district: formData.district,
        address: formData.address,
                lastBloodDonation: formData.lastBloodDonation || null,
        conditions: [],
        bloodConditions: [],
        latitude: markerPosition ? markerPosition.lat : null,
        longitude: markerPosition ? markerPosition.lng : null
      });
      alert("Registration successful! Please check your email to activate your account before logging in.");
      window.location.href = '/login';
    } catch (err) {
      console.error('Registration error:', err);
      alert(err.response?.data?.message || "Failed to register. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const s = {
    container: { minHeight: '100vh', backgroundColor: '#f5f5f7', display: 'flex', justifyContent: 'center',
      alignItems: 'center', padding: isMobile ? '10px' : '20px', fontFamily: 'system-ui, -apple-system, sans-serif', position: 'relative' },
    backButton: { position: 'absolute', top: isMobile ? '10px' : '20px', left: isMobile ? '10px' : '20px',
      backgroundColor: 'white', border: '2px solid #e1e5e9', borderRadius: '8px', padding: isMobile ? '8px 12px' : '10px 16px',
      display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: isMobile ? '12px' : '14px',
      fontWeight: '500', color: '#333', transition: 'all 0.3s', zIndex: 10 },
    formContainer: { backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
      overflow: 'hidden', width: '100%', maxWidth: '800px', display: 'flex',
      flexDirection: isMobile ? 'column' : 'row', marginTop: isMobile ? '50px' : '0' },
    leftPanel: { backgroundColor: '#f8f9fa', padding: isMobile ? '30px 20px' : '60px 40px', flex: '1',
      display: isMobile ? 'none' : 'flex', flexDirection: 'column', justifyContent: 'center' },
    rightPanel: { padding: isMobile ? '20px' : '40px', flex: '1.2' },
    title: { fontSize: isMobile ? '32px' : '48px', fontWeight: '300', color: '#333', marginBottom: '10px', lineHeight: '1.1' },
    subtitle: { color: '#dc3545' },
    description: { color: '#666', lineHeight: '1.6', fontSize: '16px', marginTop: '30px' },
    formGroup: { marginBottom: '25px' },
    label: { display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' },
    input: { width: '100%', padding: '12px 16px', border: '2px solid #e1e5e9', borderRadius: '8px',
      fontSize: '16px', transition: 'border-color 0.3s', boxSizing: 'border-box' },
    inputError: { borderColor: '#dc3545' },
    select: { width: '100%', padding: '12px 16px', border: '2px solid #e1e5e9', borderRadius: '8px',
      fontSize: '16px', backgroundColor: 'white', cursor: 'pointer', boxSizing: 'border-box' },
    errorText: { color: '#dc3545', fontSize: '12px', marginTop: '4px' },
    button: { backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '14px 32px',
      borderRadius: '8px', fontSize: '16px', fontWeight: '600', cursor: 'pointer', transition: 'background-color 0.3s', width: '100%' },
    loginLink: { textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#666' },
    link: { color: '#dc3545', textDecoration: 'none', cursor: 'pointer' },
    noticeSection: { backgroundColor: '#fff3cd', border: '1px solid #ffc107', padding: '20px', borderRadius: '8px', marginBottom: '25px' },
    noticeTitle: { fontSize: '16px', fontWeight: '600', marginBottom: '15px', color: '#856404' },
    noticeList: { margin: '0', paddingLeft: '20px' },
    noticeItem: { fontSize: '14px', color: '#856404', lineHeight: '1.8', marginBottom: '8px' },
    agreementSection: { backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '8px', marginBottom: '25px' },
    checkboxItem: { display: 'flex', alignItems: 'flex-start', gap: '10px' },
    checkbox: { marginTop: '2px', cursor: 'pointer' },
    checkboxLabel: { fontSize: '14px', color: '#555', lineHeight: '1.4', cursor: 'pointer' },
    row: { display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '0' : '20px', marginBottom: isMobile ? '0' : '25px' },
    col: { flex: '1' }
  };

  return (
    <div style={s.container}>
      <button onClick={handleBack} style={s.backButton}>
        <ArrowLeft size={18} />
        Back
      </button>

      <div style={s.formContainer}>
        {currentStep === 1 && (
          <>
            <div style={s.leftPanel}>
              <h1 style={s.title}>Your <span style={s.subtitle}>Blood</span></h1>
              <h1 style={s.title}>Their <span style={s.subtitle}>Hope</span></h1>
              <p style={s.description}>
                Take the first step toward saving lives. By registering as a blood donor, you're not just
                signing up you're becoming a lifeline for those in need. Every new donor adds hope,
                strength, and a chance for someone to see another day. Your journey as a hero begins
                with a single step.
              </p>
            </div>

            <div style={s.rightPanel}>
              {isMobile && (
                <div style={{ marginBottom: '30px', textAlign: 'center' }}>
                  <h2 style={{ fontSize: '28px', fontWeight: '300', color: '#333', margin: '0' }}>
                    Your <span style={{ color: '#dc3545' }}>Blood</span>, Their <span style={{ color: '#dc3545' }}>Hope</span>
                  </h2>
                </div>
              )}
              <div>
                <div style={s.formGroup}>
                  <input type="text" name="fullName" placeholder="Full Name" value={formData.fullName}
                    onChange={handleInputChange} style={{...s.input, ...(errors.fullName && s.inputError)}} />
                  {errors.fullName && <div style={s.errorText}>{errors.fullName}</div>}
                </div>

                <div style={s.formGroup}>
                  <input type="email" name="email" placeholder="Email" value={formData.email}
                    onChange={handleInputChange} style={{...s.input, ...(errors.email && s.inputError)}} />
                  {errors.email && <div style={s.errorText}>{errors.email}</div>}
                </div>

                <div style={s.formGroup}>
                  <input type="tel" name="phoneNumber" placeholder="Phone Number (10 digits)" value={formData.phoneNumber}
                    onChange={handleInputChange} style={{...s.input, ...(errors.phoneNumber && s.inputError)}} />
                  {errors.phoneNumber && <div style={s.errorText}>{errors.phoneNumber}</div>}
                </div>

                <div style={s.formGroup}>
                  <select name="bloodGroup" value={formData.bloodGroup} onChange={handleInputChange}
                    style={{...s.select, ...(errors.bloodGroup && s.inputError)}}>
                    <option value="">Your Blood Group</option>
                    {bloodTypes.map(type => <option key={type} value={type}>{type}</option>)}
                  </select>
                  {errors.bloodGroup && <div style={s.errorText}>{errors.bloodGroup}</div>}
                </div>

                <div style={s.formGroup}>
                  <input type="password" name="password" placeholder="Password" value={formData.password}
                    onChange={handleInputChange} style={{...s.input, ...(errors.password && s.inputError)}} />
                  {errors.password && <div style={s.errorText}>{errors.password}</div>}
                </div>

                <div style={s.formGroup}>
                  <input type="password" name="confirmPassword" placeholder="Confirm Password" value={formData.confirmPassword}
                    onChange={handleInputChange} style={{...s.input, ...(errors.confirmPassword && s.inputError)}} />
                  {errors.confirmPassword && <div style={s.errorText}>{errors.confirmPassword}</div>}
                </div>

                <button type="button" onClick={handleNextStep} style={s.button}>Next Step</button>

                <div style={s.loginLink}>
                  Do you already have an account? <span onClick={handleLoginClick} style={s.link}>Login here</span>
                </div>
              </div>
            </div>
          </>
        )}

        {currentStep === 2 && (
          <div style={{ width: '100%', padding: isMobile ? '20px' : '40px' }}>
            <div style={s.row}>
              <div style={s.col}>
                <div style={s.formGroup}>
                  <label style={s.label}>Date of Birth *</label>
                  <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleInputChange}
                    style={{...s.input, ...(errors.dateOfBirth && s.inputError)}} />
                  {errors.dateOfBirth && <div style={s.errorText}>{errors.dateOfBirth}</div>}
                </div>
              </div>
              <div style={s.col}>
                <div style={s.formGroup}>
                  <label style={s.label}>Weight (Kg) *</label>
                  <input type="number" name="weight" value={formData.weight} onChange={handleInputChange}
                    style={{...s.input, ...(errors.weight && s.inputError)}} min="45" />
                  {errors.weight && <div style={s.errorText}>{errors.weight}</div>}
                </div>
              </div>
              <div style={s.col}>
                <div style={s.formGroup}>
                  <label style={s.label}>Gender *</label>
                  <select name="gender" value={formData.gender} onChange={handleInputChange}
                    style={{...s.select, ...(errors.gender && s.inputError)}}>
                    <option value="">Select Gender</option>
                    {['male', 'female', 'other'].map(g => <option key={g} value={g}>{g.charAt(0).toUpperCase() + g.slice(1)}</option>)}
                  </select>
                  {errors.gender && <div style={s.errorText}>{errors.gender}</div>}
                </div>
              </div>
            </div>

            <div style={s.row}>
              <div style={s.col}>
                <div style={s.formGroup}>
                  <label style={s.label}>Last Blood Donation (Optional)</label>
                  <input type="date" name="lastBloodDonation" value={formData.lastBloodDonation} onChange={handleInputChange} style={s.input} />
                </div>
              </div>
              <div style={s.col}>
                <div style={s.formGroup}>
                  <label style={s.label}>District *</label>
                  <select name="district" value={formData.district} onChange={handleInputChange}
                    style={{...s.select, ...(errors.district && s.inputError)}}>
                    <option value="">Select District</option>
                    {districts.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  {errors.district && <div style={s.errorText}>{errors.district}</div>}
                </div>
              </div>
              <div style={s.col}>
                <div style={s.formGroup}>
                  <label style={s.label}>Address *</label>
                  <input type="text" name="address" value={formData.address} onChange={handleInputChange}
                    style={{...s.input, ...(errors.address && s.inputError)}} />
                  {errors.address && <div style={s.errorText}>{errors.address}</div>}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '25px' }}>
              <label style={s.label}>Pin Your Donation Location (Optional)</label>
              <div style={{ height: '300px', borderRadius: '12px', overflow: 'hidden', border: '2px solid #e1e5e9', position: 'relative', zIndex: 1 }}>
                <MapContainer center={mapCenter} zoom={8} style={{ height: '100%', width: '100%' }}>
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <MapRecenter center={mapCenter} />
                  <LocationPickerMap position={markerPosition} setPosition={setMarkerPosition} />
                </MapContainer>
              </div>
              <small style={{ color: '#666', marginTop: '8px', display: 'block' }}>
                {markerPosition 
                  ? `Pinned Coordinates - Latitude: ${markerPosition.lat.toFixed(6)}, Longitude: ${markerPosition.lng.toFixed(6)}` 
                  : 'Click on the map to pin your exact donation location, or choose a district to auto-center.'}
              </small>
            </div>

            <style>{`
              .donor-map-pin {
                display: flex;
                align-items: center;
                justify-content: center;
                position: relative;
              }
              .pin-pulse {
                position: absolute;
                width: 40px;
                height: 40px;
                border-radius: 50%;
                background: rgba(220, 53, 69, 0.4);
                animation: mapPinPulse 1.5s infinite ease-out;
                pointer-events: none;
              }
              @keyframes mapPinPulse {
                0% { transform: scale(0.5); opacity: 1; }
                100% { transform: scale(2); opacity: 0; }
              }
            `}</style>

            <div style={s.noticeSection}>
              <div style={s.noticeTitle}>⚠️ If you have following conditions you cannot be a donor</div>
              <ul style={s.noticeList}>
                {medicalConditions.map(c => <li key={c} style={s.noticeItem}>{c}</li>)}
              </ul>
            </div>

            <div style={s.noticeSection}>
              <div style={s.noticeTitle}>⚠️ Be careful about following conditions before donating blood (Past 6 months)</div>
              <ul style={s.noticeList}>
                {bloodConditions.map(c => <li key={c} style={s.noticeItem}>{c}</li>)}
              </ul>
            </div>

            <div style={s.agreementSection}>
              <div style={s.checkboxItem}>
                <input type="checkbox" name="agreeToConditions" checked={formData.agreeToConditions}
                  onChange={handleInputChange} style={s.checkbox} id="agreeCheckbox" />
                <label htmlFor="agreeCheckbox" style={s.checkboxLabel}>
                  I confirm that I do not have any of the above medical conditions and I agree to inform about any temporary conditions before donation *
                </label>
              </div>
              {errors.agreeToConditions && <div style={s.errorText}>{errors.agreeToConditions}</div>}
            </div>

            <button type="button" onClick={handleSubmit} disabled={isLoading}
              style={{ ...s.button, opacity: isLoading ? 0.7 : 1, cursor: isLoading ? 'not-allowed' : 'pointer' }}>
              {isLoading ? 'Registering...' : 'Complete Registration'}
            </button>

            <div style={s.loginLink}>
              Do you already have an account? <span onClick={handleLoginClick} style={s.link}>Login here</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BloodDonorRegistration;
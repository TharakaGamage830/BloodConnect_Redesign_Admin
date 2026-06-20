import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { authService } from '../../../services/authService';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import { validateForm, validateField } from '../../../utils/validation';

const FormField = ({ name, placeholder, type = "text", options, isSelect, formData, errors, handleInputChange, s }) => (
  <div style={s.formGroup}>
    {isSelect ? (
      <select name={name} value={formData[name]} onChange={handleInputChange}
        style={{...s.select, ...(errors[name] && s.inputError)}}>
        <option value="">{placeholder}</option>
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    ) : (
      <input type={type} name={name} placeholder={placeholder} value={formData[name]}
        onChange={handleInputChange} style={{...s.input, ...(errors[name] && s.inputError)}} />
    )}
    {errors[name] && <div style={s.errorText}>{errors[name]}</div>}
  </div>
);

const FileUpload = ({ name, label, accept = "*/*", formData, errors, handleInputChange, s }) => (
  <div style={s.formGroup}>
    <label style={s.label}>{label}</label>
    <div style={s.fileInputContainer}>
      <input type="file" id={name} name={name} accept={accept} onChange={handleInputChange} style={s.fileInput} />
      <label htmlFor={name} style={s.fileButton}>Choose a file</label>
      <span style={{ fontSize: '14px', color: '#666' }}>
        {formData[name] ? formData[name].name : 'No file selected'}
      </span>
    </div>
    {errors[name] && <div style={s.errorText}>{errors[name]}</div>}
  </div>
);

const SubmitButton = ({ agreedToTerms, isLoading, handleSubmit, s }) => (
  <button type="button" onClick={handleSubmit} disabled={!agreedToTerms || isLoading}
    style={{ ...s.button, ...(!agreedToTerms && s.buttonDisabled), 
      opacity: isLoading ? 0.7 : 1, cursor: isLoading || !agreedToTerms ? 'not-allowed' : 'pointer' }}>
    {isLoading ? 'Registering...' : 'Register'}
  </button>
);

const RecipientRegistration = () => {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const [currentStep, setCurrentStep] = useState(1);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '', email: '', phoneNumber: '', recipientType: '', password: '', confirmPassword: '',
    nic: '', dateOfBirth: '', gender: '', address: '', bloodGroup: '', nicFile: null,
    organizationNumber: '', contactPersonName: '', contactPersonMobile: '', district: '',
    organizationProof: null, contactPersonNic: null, registrationCode: '', contactPersonFullName: '',
    bloodBankDistrict: '', authorizationDocument: null, consentOfficer: null
  });

  const recipientTypes = ['Individual Recipient', 'Blood Bank', 'Organization'];
  const bloodTypes = ['A+', 'A', 'B+', 'B', 'AB+', 'AB', 'O+', 'O'];
  const districts = [
    'Ampara', 'Anuradhapura', 'Badulla', 'Batticaloa', 'Colombo', 'Galle', 'Gampaha', 'Hambantota',
    'Jaffna', 'Kalutara', 'Kandy', 'Kegalle', 'Kilinochchi', 'Kurunegala', 'Mannar', 'Matale',
    'Matara', 'Monaragala', 'Mullaitivu', 'Nuwara Eliya', 'Polonnaruwa', 'Puttalam', 'Ratnapura',
    'Trincomalee', 'Vavuniya'
  ];

  const validateStep1 = () => {
    const fieldsToValidate = ['fullName', 'email', 'phoneNumber', 'password'];
    const newErrors = validateForm(formData, fieldsToValidate);

    if (!formData.recipientType) {
      newErrors.recipientType = 'Please select a recipient type';
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const { recipientType } = formData;
    let fieldsToValidate = [];
    let roleContext = 'recipient';
    
    if (recipientType === 'Individual Recipient') {
      fieldsToValidate = ['nic', 'dateOfBirth', 'gender', 'district', 'address', 'bloodGroup'];
      roleContext = 'recipient';
    } else if (recipientType === 'Organization') {
      fieldsToValidate = ['organizationNumber', 'district'];
      roleContext = 'organization';
    } else if (recipientType === 'Blood Bank') {
      fieldsToValidate = ['registrationCode'];
      roleContext = 'bloodbank';
    }
    
    const formCtx = { ...formData, role: roleContext };
    const newErrors = validateForm(formCtx, fieldsToValidate);
    
    // File uploads and specialized contact validations
    if (recipientType === 'Individual Recipient') {
      if (!formData.nicFile) newErrors.nicFile = 'NIC file upload is required';
    } else if (recipientType === 'Organization') {
      if (!formData.contactPersonName.trim()) {
        newErrors.contactPersonName = 'Contact person name is required';
      } else {
        const nameErr = validateField('fullName', formData.contactPersonName);
        if (nameErr) newErrors.contactPersonName = nameErr.replace('Full name', 'Contact person name');
      }
      
      if (!formData.contactPersonMobile.trim()) {
        newErrors.contactPersonMobile = 'Contact person phone number is required';
      } else {
        const phoneErr = validateField('phoneNumber', formData.contactPersonMobile);
        if (phoneErr) newErrors.contactPersonMobile = phoneErr.replace('Phone number', 'Contact person phone number');
      }
      
      if (!formData.organizationProof) newErrors.organizationProof = 'Organization proof file is required';
      if (!formData.contactPersonNic) newErrors.contactPersonNic = 'Contact person NIC file is required';
    } else if (recipientType === 'Blood Bank') {
      if (!formData.contactPersonFullName.trim()) {
        newErrors.contactPersonFullName = 'Contact person name is required';
      } else {
        const nameErr = validateField('fullName', formData.contactPersonFullName);
        if (nameErr) newErrors.contactPersonFullName = nameErr.replace('Full name', 'Contact person name');
      }
      
      const districtErr = validateField('district', formData.bloodBankDistrict);
      if (districtErr) newErrors.bloodBankDistrict = districtErr.replace('District', 'District selection');
      
      if (!formData.authorizationDocument) newErrors.authorizationDocument = 'Authorization document file is required';
      if (!formData.consentOfficer) newErrors.consentOfficer = 'Consent officer file is required';
    }

    if (!agreedToTerms) newErrors.terms = 'You must agree to the terms and conditions';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value, type, files } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'file' ? files[0] : value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleBack = () => currentStep === 2 ? setCurrentStep(1) : window.location.href = '/';
  const handleNextStep = () => validateStep1() && setCurrentStep(2);

  const handleSubmit = async () => {
    if (!validateStep2()) return;

    setIsLoading(true);
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.fullName);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('phone', formData.phoneNumber);
      formDataToSend.append('password', formData.password);

      const { recipientType } = formData;
      if (recipientType === 'Individual Recipient') {
        formDataToSend.append('role', 'recipient');
        ['bloodGroup', 'nic', 'dateOfBirth', 'gender', 'district', 'address'].forEach(field => 
          formDataToSend.append(field, formData[field])
        );
        if (formData.nicFile) formDataToSend.append('nicFile', formData.nicFile);
      } else if (recipientType === 'Organization') {
        formDataToSend.append('role', 'organization');
        formDataToSend.append('organizationNumber', formData.organizationNumber);
        formDataToSend.append('contactPersonName', formData.contactPersonName);
        formDataToSend.append('contactPersonMobile', formData.contactPersonMobile);
        formDataToSend.append('district', formData.district);
        formDataToSend.append('address', formData.address || 'Organization Address');
        if (formData.organizationProof) formDataToSend.append('organizationProof', formData.organizationProof);
        if (formData.contactPersonNic) formDataToSend.append('contactPersonNic', formData.contactPersonNic);
      } else if (recipientType === 'Blood Bank') {
        formDataToSend.append('role', 'bloodbank');
        formDataToSend.append('registrationCode', formData.registrationCode);
        formDataToSend.append('contactPersonFullName', formData.contactPersonFullName);
        formDataToSend.append('district', formData.bloodBankDistrict);
        formDataToSend.append('address', 'Blood Bank Address');
        if (formData.authorizationDocument) formDataToSend.append('authorizationDocument', formData.authorizationDocument);
        if (formData.consentOfficer) formDataToSend.append('consentOfficer', formData.consentOfficer);
      }

      await authService.registerRecipient(formDataToSend);
      alert("Registration successful! Please check your email to activate your account before logging in.");
      window.location.href = '/login';
    } catch (err) {
      console.error('Registration error:', err);
      alert(err.response?.data?.message || "An error occurred during registration");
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
    fullWidthPanel: { padding: isMobile ? '20px' : '40px', width: '100%' },
    title: { fontSize: isMobile ? '32px' : '48px', fontWeight: '300', color: '#333', marginBottom: '10px', lineHeight: '1.1' },
    subtitle: { fontSize: isMobile ? '32px' : '48px', fontWeight: '300', color: '#dc3545', marginBottom: '30px', lineHeight: '1.1' },
    description: { color: '#666', lineHeight: '1.6', fontSize: '16px' },
    formGroup: { marginBottom: '25px' },
    label: { display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' },
    input: { width: '100%', padding: '12px 16px', border: '2px solid #e1e5e9', borderRadius: '8px',
      fontSize: '16px', transition: 'border-color 0.3s', boxSizing: 'border-box' },
    inputError: { borderColor: '#dc3545' },
    select: { width: '100%', padding: '12px 16px', border: '2px solid #e1e5e9', borderRadius: '8px',
      fontSize: '16px', backgroundColor: 'white', cursor: 'pointer', boxSizing: 'border-box' },
    errorText: { color: '#dc3545', fontSize: '12px', marginTop: '4px' },
    fileInputContainer: { display: 'flex', alignItems: 'center', gap: '15px' },
    fileInput: { display: 'none' },
    fileButton: { backgroundColor: '#6c757d', color: 'white', border: 'none', padding: '10px 20px',
      borderRadius: '6px', fontSize: '14px', cursor: 'pointer', transition: 'background-color 0.3s' },
    button: { backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '14px 32px',
      borderRadius: '8px', fontSize: '16px', fontWeight: '600', cursor: 'pointer', transition: 'background-color 0.3s', width: '100%' },
    buttonDisabled: { backgroundColor: '#ccc', cursor: 'not-allowed' },
    loginLink: { textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#666' },
    link: { color: '#dc3545', textDecoration: 'none', cursor: 'pointer' },
    warningText: { color: '#666', fontSize: '14px', marginBottom: '25px', textAlign: 'center' },
    checkboxContainer: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '25px',
      padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '8px' },
    checkbox: { width: '18px', height: '18px', cursor: 'pointer' },
    checkboxLabel: { fontSize: '14px', color: '#333', cursor: 'pointer' }
  };

  const renderStep1 = () => (
    <>
      <div style={s.leftPanel}>
        <h1 style={s.title}>Need <span style={s.subtitle}>Blood?</span></h1>
        <h1 style={s.title}>Join with us</h1>
        <p style={s.description}>
          Take the first step toward saving lives. By registering as a blood recipient, you're connecting 
          with a network of donors ready to help. Every registration brings us closer to ensuring no one 
          faces a blood shortage alone. Your journey begins here.
        </p>
      </div>
      <div style={s.rightPanel}>
        {isMobile && (
          <div style={{ marginBottom: '30px', textAlign: 'center' }}>
            <h2 style={{ fontSize: '24px', fontWeight: '300', color: '#333', margin: '0' }}>
              Need <span style={{ color: '#dc3545' }}>Blood?</span> Join with us
            </h2>
          </div>
        )}
        <div>
          <FormField name="fullName" placeholder="Full Name / Company Name" formData={formData} errors={errors} handleInputChange={handleInputChange} s={s} />
          <FormField name="email" type="email" placeholder="Email" formData={formData} errors={errors} handleInputChange={handleInputChange} s={s} />
          <FormField name="phoneNumber" type="tel" placeholder="Phone Number (e.g., 0771234567)" formData={formData} errors={errors} handleInputChange={handleInputChange} s={s} />
          <FormField name="recipientType" placeholder="Recipient Type" isSelect options={recipientTypes} formData={formData} errors={errors} handleInputChange={handleInputChange} s={s} />
          <FormField name="password" type="password" placeholder="Password" formData={formData} errors={errors} handleInputChange={handleInputChange} s={s} />
          <FormField name="confirmPassword" type="password" placeholder="Confirm Password" formData={formData} errors={errors} handleInputChange={handleInputChange} s={s} />
          <button type="button" onClick={handleNextStep} style={s.button}>Next Page</button>
          <div style={s.loginLink}>
            Do you already have an account? <a href="/login" style={s.link}>Login here</a>
          </div>
        </div>
      </div>
    </>
  );

  const renderIndividualStep2 = () => (
    <div style={s.fullWidthPanel}>
      <div>
        <div style={s.formGroup}>
          <label style={s.label}>NIC</label>
          <input type="text" name="nic" value={formData.nic} onChange={handleInputChange}
            style={{...s.input, ...(errors.nic && s.inputError)}} />
          {errors.nic && <div style={s.errorText}>{errors.nic}</div>}
        </div>
        <div style={s.formGroup}>
          <label style={s.label}>Date of Birth</label>
          <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleInputChange}
            style={{...s.input, ...(errors.dateOfBirth && s.inputError)}} />
          {errors.dateOfBirth && <div style={s.errorText}>{errors.dateOfBirth}</div>}
        </div>
        <div style={s.formGroup}>
          <label style={s.label}>Gender</label>
          <select name="gender" value={formData.gender} onChange={handleInputChange}
            style={{...s.select, ...(errors.gender && s.inputError)}}>
            <option value="">Select Gender</option>
            {['Male', 'Female', 'Other'].map(g => <option key={g} value={g}>{g}</option>)}
          </select>
          {errors.gender && <div style={s.errorText}>{errors.gender}</div>}
        </div>
        <div style={s.formGroup}>
          <label style={s.label}>District</label>
          <select name="district" value={formData.district} onChange={handleInputChange}
            style={{...s.select, ...(errors.district && s.inputError)}}>
            <option value="">Select District</option>
            {districts.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          {errors.district && <div style={s.errorText}>{errors.district}</div>}
        </div>
        <div style={s.formGroup}>
          <label style={s.label}>Address</label>
          <input type="text" name="address" value={formData.address} onChange={handleInputChange}
            style={{...s.input, ...(errors.address && s.inputError)}} />
          {errors.address && <div style={s.errorText}>{errors.address}</div>}
        </div>
        <div style={s.formGroup}>
          <label style={s.label}>Blood Group</label>
          <select name="bloodGroup" value={formData.bloodGroup} onChange={handleInputChange}
            style={{...s.select, ...(errors.bloodGroup && s.inputError)}}>
            <option value="">Select Blood Group</option>
            {bloodTypes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          {errors.bloodGroup && <div style={s.errorText}>{errors.bloodGroup}</div>}
        </div>
        <FileUpload name="nicFile" label="Upload your NIC" accept="image/*,.pdf" formData={formData} errors={errors} handleInputChange={handleInputChange} s={s} />
        <div style={s.warningText}>
          Your medical eligibility will be checked when you request blood. If you enter false details, your account will be deactivated.
        </div>
        <div style={s.checkboxContainer}>
          <input type="checkbox" id="terms" checked={agreedToTerms} onChange={(e) => setAgreedToTerms(e.target.checked)} style={s.checkbox} />
          <label htmlFor="terms" style={s.checkboxLabel}>I agree to the terms and conditions</label>
        </div>
        {errors.terms && <div style={s.errorText}>{errors.terms}</div>}
        <SubmitButton agreedToTerms={agreedToTerms} isLoading={isLoading} handleSubmit={handleSubmit} s={s} />
        <div style={s.loginLink}>
          Do you already have an account? <a href="/login" style={s.link}>Login here</a>
        </div>
      </div>
    </div>
  );

  const renderOrganizationStep2 = () => (
    <div style={s.fullWidthPanel}>
      <div>
        <div style={s.formGroup}>
          <label style={s.label}>Organization Registration Number</label>
          <input type="text" name="organizationNumber" value={formData.organizationNumber} onChange={handleInputChange}
            style={{...s.input, ...(errors.organizationNumber && s.inputError)}} />
          {errors.organizationNumber && <div style={s.errorText}>{errors.organizationNumber}</div>}
        </div>
        <div style={s.formGroup}>
          <label style={s.label}>Contact Person Full Name</label>
          <input type="text" name="contactPersonName" value={formData.contactPersonName} onChange={handleInputChange}
            style={{...s.input, ...(errors.contactPersonName && s.inputError)}} />
          {errors.contactPersonName && <div style={s.errorText}>{errors.contactPersonName}</div>}
        </div>
        <div style={s.formGroup}>
          <label style={s.label}>Contact Person Mobile Number</label>
          <input type="tel" name="contactPersonMobile" placeholder="0771234567" value={formData.contactPersonMobile}
            onChange={handleInputChange} style={{...s.input, ...(errors.contactPersonMobile && s.inputError)}} />
          {errors.contactPersonMobile && <div style={s.errorText}>{errors.contactPersonMobile}</div>}
        </div>
        <div style={s.formGroup}>
          <label style={s.label}>District</label>
          <select name="district" value={formData.district} onChange={handleInputChange}
            style={{...s.select, ...(errors.district && s.inputError)}}>
            <option value="">Select District</option>
            {districts.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          {errors.district && <div style={s.errorText}>{errors.district}</div>}
        </div>
        <FileUpload name="organizationProof" label="Upload proof of the Organization/Legal document" accept=".pdf,.doc,.docx" formData={formData} errors={errors} handleInputChange={handleInputChange} s={s} />
        <FileUpload name="contactPersonNic" label="Upload NIC of contact person" accept="image/*,.pdf" formData={formData} errors={errors} handleInputChange={handleInputChange} s={s} />
        <div style={s.checkboxContainer}>
          <input type="checkbox" id="terms" checked={agreedToTerms} onChange={(e) => setAgreedToTerms(e.target.checked)} style={s.checkbox} />
          <label htmlFor="terms" style={s.checkboxLabel}>I agree to the terms and conditions</label>
        </div>
        {errors.terms && <div style={s.errorText}>{errors.terms}</div>}
        <SubmitButton agreedToTerms={agreedToTerms} isLoading={isLoading} handleSubmit={handleSubmit} s={s} />
        <div style={s.loginLink}>
          Do you already have an account? <a href="/login" style={s.link}>Login here</a>
        </div>
      </div>
    </div>
  );

  const renderBloodBankStep2 = () => (
    <div style={s.fullWidthPanel}>
      <div>
        <div style={s.formGroup}>
          <label style={s.label}>Registration Code</label>
          <input type="text" name="registrationCode" value={formData.registrationCode} onChange={handleInputChange}
            style={{...s.input, ...(errors.registrationCode && s.inputError)}} />
          {errors.registrationCode && <div style={s.errorText}>{errors.registrationCode}</div>}
        </div>
        <div style={s.formGroup}>
          <label style={s.label}>Contact Person Full Name</label>
          <input type="text" name="contactPersonFullName" value={formData.contactPersonFullName} onChange={handleInputChange}
            style={{...s.input, ...(errors.contactPersonFullName && s.inputError)}} />
          {errors.contactPersonFullName && <div style={s.errorText}>{errors.contactPersonFullName}</div>}
        </div>
        <div style={s.formGroup}>
          <label style={s.label}>District</label>
          <select name="bloodBankDistrict" value={formData.bloodBankDistrict} onChange={handleInputChange}
            style={{...s.select, ...(errors.bloodBankDistrict && s.inputError)}}>
            <option value="">Select District</option>
            {districts.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          {errors.bloodBankDistrict && <div style={s.errorText}>{errors.bloodBankDistrict}</div>}
        </div>
        <FileUpload name="authorizationDocument" label="Upload proof of authorized document" accept=".pdf,.doc,.docx" formData={formData} errors={errors} handleInputChange={handleInputChange} s={s} />
        <FileUpload name="consentOfficer" label="Upload NIC of consent officer" accept="image/*,.pdf" formData={formData} errors={errors} handleInputChange={handleInputChange} s={s} />
        <div style={s.checkboxContainer}>
          <input type="checkbox" id="terms" checked={agreedToTerms} onChange={(e) => setAgreedToTerms(e.target.checked)} style={s.checkbox} />
          <label htmlFor="terms" style={s.checkboxLabel}>I agree to the terms and conditions</label>
        </div>
        {errors.terms && <div style={s.errorText}>{errors.terms}</div>}
        <SubmitButton agreedToTerms={agreedToTerms} isLoading={isLoading} handleSubmit={handleSubmit} s={s} />
        <div style={s.loginLink}>
          Do you already have an account? <a href="/login" style={s.link}>Login here</a>
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => {
    const { recipientType } = formData;
    if (recipientType === 'Individual Recipient') return renderIndividualStep2();
    if (recipientType === 'Organization') return renderOrganizationStep2();
    if (recipientType === 'Blood Bank') return renderBloodBankStep2();
    return <div style={s.fullWidthPanel}>Please select a recipient type first.</div>;
  };

  return (
    <div style={s.container}>
      <button onClick={handleBack} style={s.backButton}>
        <ArrowLeft size={18} />
        Back
      </button>
      <div style={s.formContainer}>
        {currentStep === 1 ? renderStep1() : renderStep2()}
      </div>
    </div>
  );
};

export default RecipientRegistration;
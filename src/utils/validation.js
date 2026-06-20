import parsePhoneNumberFromString from "libphonenumber-js";

const SriLankanDistricts = [
  'Ampara', 'Anuradhapura', 'Badulla', 'Batticaloa', 'Colombo', 'Galle', 'Gampaha', 'Hambantota',
  'Jaffna', 'Kalutara', 'Kandy', 'Kegalle', 'Kilinochchi', 'Kurunegala', 'Mannar', 'Matale',
  'Matara', 'Monaragala', 'Mullaitivu', 'Nuwara Eliya', 'Polonnaruwa', 'Puttalam', 'Ratnapura',
  'Trincomalee', 'Vavuniya'
];

export const validateName = (value, fieldLabel = "Name") => {
  const nameTrimmed = (value || "").trim();
  if (!nameTrimmed) return `${fieldLabel} is required`;
  if (/[0-9]/.test(nameTrimmed)) return "Name cannot contain numbers";
  if (/[^a-zA-Z\s]/.test(nameTrimmed)) return "Name cannot contain special characters";
  if (nameTrimmed.split(/\s+/).filter(Boolean).length < 2) return "Please enter your full name (at least two words)";
  return "";
};

export const validateEmail = (value, isOptional = false) => {
  const emailTrimmed = (value || "").trim();
  if (!emailTrimmed) {
    return isOptional ? "" : "Email is required";
  }
  if ((emailTrimmed.match(/@/g) || []).length !== 1) return "Email must contain exactly one @ symbol";
  const [, domain] = emailTrimmed.split("@");
  const domainParts = domain?.split(".");
  const hasDuplicateSegments =
    domainParts && new Set(domainParts).size !== domainParts.length;
  if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(emailTrimmed)) return "Enter a valid email address";
  if (hasDuplicateSegments) return "Email domain looks invalid (repeated segments)";
  return "";
};

export const validateAddress = (value) => {
  const addressTrimmed = (value || "").trim();
  if (!addressTrimmed) return "Address is required";
  if (/[^a-zA-Z0-9\s/\-,.]/.test(addressTrimmed)) return "Address can only contain letters, numbers, / - , .";
  if (addressTrimmed.split(/\s+/).filter(Boolean).length < 3) return "Address must contain at least 3 words";
  const words = addressTrimmed.split(/\s+/).filter(Boolean);
  const hasVowellessWord = words.some(
    (word) => /^[a-zA-Z]+$/.test(word) && !/[aeiouAEIOU]/.test(word)
  );
  if (hasVowellessWord) return "Each word in the address must contain a vowel";
  return "";
};

export const validatePhone = (value, isOptional = false) => {
  const contactVal = (value || "").trim();
  if (!contactVal) {
    return isOptional ? "" : "Phone number is required";
  }
  const isSriLankanPrefix = contactVal.startsWith("+94");
  if (isSriLankanPrefix) {
    const lkRegex = /^\+94\d{9}$/;
    if (!lkRegex.test(contactVal)) return "Sri Lanka number must be +94 followed by 9 digits";
  } else {
    const phoneObj = parsePhoneNumberFromString(contactVal);
    if (!phoneObj || !phoneObj.isValid()) return "Enter a valid phone number";
    if (phoneObj.country === "LK") {
      const lkRegex = /^\+94\d{9}$/;
      if (!lkRegex.test(contactVal)) return "Sri Lanka number must be +94 followed by 9 digits";
    }
  }
  return "";
};

export const validationRules = {
  fullName: (value) => validateName(value) || null,

  name: (value) => validateName(value) || null,

  email: (value) => validateEmail(value) || null,

  phoneNumber: (value) => validatePhone(value) || null,

  phone: (value) => validatePhone(value) || null,

  address: (value) => validateAddress(value) || null,

  password: (value) => {
    if (!value) return 'Password is required';
    if (value.length < 8) return 'Password must be at least 8 characters long';
    if (!/[A-Z]/.test(value)) return 'Password must contain at least one uppercase letter';
    if (!/[a-z]/.test(value)) return 'Password must contain at least one lowercase letter';
    if (!/\d/.test(value)) return 'Password must contain at least one digit';
    if (!/[@$!%*?&#]/.test(value)) return 'Password must contain at least one special character (@$!%*?&#)';
    return null;
  },

  nic: (value) => {
    if (!value || !value.trim()) return 'NIC is required';
    if (!/^([0-9]{9}[vVxX]|[0-9]{12})$/.test(value.trim())) {
      return 'NIC must be valid (9 digits with V/X, or exactly 12 digits)';
    }
    return null;
  },

  weight: (value) => {
    if (value === undefined || value === null || value === '') return 'Weight is required';
    const wt = parseFloat(value);
    if (isNaN(wt) || wt < 45 || wt > 250) {
      return 'Weight must be between 45 kg (minimum for donation) and 250 kg';
    }
    return null;
  },

  dateOfBirth: (value, isDonor = false) => {
    if (!value) return 'Date of birth is required';
    const dob = new Date(value);
    if (isNaN(dob.getTime())) return 'Please enter a valid date';

    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }

    if (age < 0 || age > 120) return 'Please enter a realistic date of birth';

    if (isDonor) {
      if (age < 18) return 'You must be at least 18 years old to donate blood';
      if (age > 65) return 'You must be 65 years old or younger to donate blood';
    }
    return null;
  },

  district: (value) => {
    if (!value) return 'District selection is required';
    if (!SriLankanDistricts.includes(value)) return 'Please select a valid Sri Lankan district';
    return null;
  },

  organizationNumber: (value) => {
    if (!value || !value.trim()) return 'Organization registration number is required';
    if (value.trim().length < 3) return 'Organization registration number must be at least 3 characters';
    return null;
  },

  registrationCode: (value) => {
    if (!value || !value.trim()) return 'Registration code is required';
    return null;
  }
};

/**
 * Validates a single form field by name
 * @param {string} name - Field name
 * @param {any} value - Field value
 * @param {Object} [formData] - Full form data context
 * @returns {string|null} - Error message or null if valid
 */
export const validateField = (name, value, formData = {}) => {
  if (validationRules[name]) {
    if (name === 'dateOfBirth') {
      const isDonor = formData.role === 'donor' || formData.isDonor === true;
      return validationRules.dateOfBirth(value, isDonor);
    }
    return validationRules[name](value);
  }
  return null;
};

/**
 * Validates entire form dataset
 * @param {Object} formData - Form keys and values
 * @param {string[]} fields - List of fields to validate
 * @returns {Object} - Key-value pair of errors (empty if form is valid)
 */
export const validateForm = (formData, fields) => {
  const errors = {};
  fields.forEach(field => {
    const error = validateField(field, formData[field], formData);
    if (error) {
      errors[field] = error;
    }
  });
  return errors;
};

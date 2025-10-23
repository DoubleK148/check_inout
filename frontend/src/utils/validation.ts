// Validation Utilities

import { VALIDATION_RULES } from './constants';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Validate email format
 */
export const validateEmail = (email: string): ValidationResult => {
  const errors: string[] = [];
  
  if (!email) {
    errors.push('Email là bắt buộc');
  } else if (!VALIDATION_RULES.EMAIL.test(email)) {
    errors.push('Email không đúng định dạng');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate password strength
 */
export const validatePassword = (password: string): ValidationResult => {
  const errors: string[] = [];
  
  if (!password) {
    errors.push('Mật khẩu là bắt buộc');
  } else {
    if (password.length < VALIDATION_RULES.PASSWORD.MIN_LENGTH) {
      errors.push(`Mật khẩu phải có ít nhất ${VALIDATION_RULES.PASSWORD.MIN_LENGTH} ký tự`);
    }
    
    if (VALIDATION_RULES.PASSWORD.REQUIRE_UPPERCASE && !/[A-Z]/.test(password)) {
      errors.push('Mật khẩu phải có ít nhất 1 chữ hoa');
    }
    
    if (VALIDATION_RULES.PASSWORD.REQUIRE_LOWERCASE && !/[a-z]/.test(password)) {
      errors.push('Mật khẩu phải có ít nhất 1 chữ thường');
    }
    
    if (VALIDATION_RULES.PASSWORD.REQUIRE_NUMBER && !/[0-9]/.test(password)) {
      errors.push('Mật khẩu phải có ít nhất 1 số');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate phone number
 */
export const validatePhone = (phone: string): ValidationResult => {
  const errors: string[] = [];
  
  if (!phone) {
    errors.push('Số điện thoại là bắt buộc');
  } else if (!VALIDATION_RULES.PHONE.test(phone.replace(/\s/g, ''))) {
    errors.push('Số điện thoại không đúng định dạng (10-11 số)');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate required field
 */
export const validateRequired = (value: any, fieldName: string): ValidationResult => {
  const errors: string[] = [];
  
  if (!value || (typeof value === 'string' && value.trim() === '')) {
    errors.push(`${fieldName} là bắt buộc`);
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate GPS coordinates
 */
export const validateGPS = (lat: number, lng: number, accuracy?: number): ValidationResult => {
  const errors: string[] = [];
  
  if (lat < -90 || lat > 90) {
    errors.push('Vĩ độ không hợp lệ (-90 đến 90)');
  }
  
  if (lng < -180 || lng > 180) {
    errors.push('Kinh độ không hợp lệ (-180 đến 180)');
  }
  
  if (accuracy !== undefined) {
    if (accuracy > VALIDATION_RULES.GPS.MAX_ACCURACY) {
      errors.push(`Độ chính xác GPS quá thấp (tối đa ${VALIDATION_RULES.GPS.MAX_ACCURACY}m)`);
    }
    
    if (accuracy < VALIDATION_RULES.GPS.MIN_ACCURACY) {
      errors.push(`Độ chính xác GPS quá cao (tối thiểu ${VALIDATION_RULES.GPS.MIN_ACCURACY}m)`);
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate file upload
 */
export const validateFile = (
  file: File,
  options: {
    maxSize?: number; // in bytes
    allowedTypes?: string[];
    required?: boolean;
  } = {}
): ValidationResult => {
  const errors: string[] = [];
  
  if (!file && options.required) {
    errors.push('File là bắt buộc');
    return { isValid: false, errors };
  }
  
  if (file) {
    if (options.maxSize && file.size > options.maxSize) {
      const maxSizeMB = (options.maxSize / (1024 * 1024)).toFixed(1);
      errors.push(`File không được vượt quá ${maxSizeMB}MB`);
    }
    
    if (options.allowedTypes && !options.allowedTypes.includes(file.type)) {
      errors.push(`Loại file không được hỗ trợ. Chỉ chấp nhận: ${options.allowedTypes.join(', ')}`);
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate form data
 */
export const validateForm = (formData: Record<string, any>, rules: Record<string, any>): ValidationResult => {
  const errors: string[] = [];
  
  for (const [field, rule] of Object.entries(rules)) {
    const value = formData[field];
    
    if (rule.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
      errors.push(`${rule.label || field} là bắt buộc`);
    }
    
    if (value && rule.type === 'email') {
      const emailValidation = validateEmail(value);
      if (!emailValidation.isValid) {
        errors.push(...emailValidation.errors);
      }
    }
    
    if (value && rule.type === 'password') {
      const passwordValidation = validatePassword(value);
      if (!passwordValidation.isValid) {
        errors.push(...passwordValidation.errors);
      }
    }
    
    if (value && rule.type === 'phone') {
      const phoneValidation = validatePhone(value);
      if (!phoneValidation.isValid) {
        errors.push(...phoneValidation.errors);
      }
    }
    
    if (value && rule.minLength && value.length < rule.minLength) {
      errors.push(`${rule.label || field} phải có ít nhất ${rule.minLength} ký tự`);
    }
    
    if (value && rule.maxLength && value.length > rule.maxLength) {
      errors.push(`${rule.label || field} không được vượt quá ${rule.maxLength} ký tự`);
    }
    
    if (value && rule.pattern && !rule.pattern.test(value)) {
      errors.push(`${rule.label || field} không đúng định dạng`);
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate check-in data
 */
export const validateCheckInData = (data: {
  projectId: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  image?: string;
}): ValidationResult => {
  const errors: string[] = [];
  
  // Validate project selection
  if (!data.projectId) {
    errors.push('Vui lòng chọn công trình');
  }
  
  // Validate GPS coordinates
  const gpsValidation = validateGPS(data.latitude, data.longitude, data.accuracy);
  if (!gpsValidation.isValid) {
    errors.push(...gpsValidation.errors);
  }
  
  // Validate image
  if (!data.image) {
    errors.push('Vui lòng chụp ảnh xác thực');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate check-out data
 */
export const validateCheckOutData = (data: {
  attendanceId: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  image?: string;
  note?: string;
}): ValidationResult => {
  const errors: string[] = [];
  
  // Validate attendance ID
  if (!data.attendanceId) {
    errors.push('ID chấm công không hợp lệ');
  }
  
  // Validate GPS coordinates
  const gpsValidation = validateGPS(data.latitude, data.longitude, data.accuracy);
  if (!gpsValidation.isValid) {
    errors.push(...gpsValidation.errors);
  }
  
  // Validate image
  if (!data.image) {
    errors.push('Vui lòng chụp ảnh xác thực');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate user registration data
 */
export const validateUserRegistration = (data: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone?: string;
  role: string;
}): ValidationResult => {
  const errors: string[] = [];
  
  // Validate full name
  const nameValidation = validateRequired(data.fullName, 'Họ và tên');
  if (!nameValidation.isValid) {
    errors.push(...nameValidation.errors);
  }
  
  // Validate email
  const emailValidation = validateEmail(data.email);
  if (!emailValidation.isValid) {
    errors.push(...emailValidation.errors);
  }
  
  // Validate password
  const passwordValidation = validatePassword(data.password);
  if (!passwordValidation.isValid) {
    errors.push(...passwordValidation.errors);
  }
  
  // Validate password confirmation
  if (data.password !== data.confirmPassword) {
    errors.push('Mật khẩu xác nhận không khớp');
  }
  
  // Validate phone (optional)
  if (data.phone) {
    const phoneValidation = validatePhone(data.phone);
    if (!phoneValidation.isValid) {
      errors.push(...phoneValidation.errors);
    }
  }
  
  // Validate role
  const roleValidation = validateRequired(data.role, 'Vai trò');
  if (!roleValidation.isValid) {
    errors.push(...roleValidation.errors);
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};




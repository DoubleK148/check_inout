export interface User {
  id: string;
  email: string;
  fullName: string;
  position: string;
  department: string;
  role: 'employee' | 'manager' | 'admin';
  employeeId: string;
  phoneNumber?: string;
  lastLogin?: string;
}

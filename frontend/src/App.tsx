import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import PrivateRoute from './components/PrivateRoute/PrivateRoute';
import AppLayout from './components/Layout/AppLayout';
import './styles/globals.css';
import './styles/pwa.css';
import './styles/mobile.css';

// Pages
import LoginWrapper from './components/LoginWrapper/LoginWrapper';
import CheckInPage from './pages/CheckIn/CheckInPage';
import DashboardPage from './pages/Dashboard/DashboardPage';
import ProjectManagementPage from './pages/ProjectManagement/ProjectManagementPage';
import UserManagementPage from './pages/UserManagement/UserManagementPage';
import ManagerDashboardPage from './pages/ManagerDashboard/ManagerDashboardPage';
import LeaveRequestPage from './pages/LeaveRequest/LeaveRequestPage';
import LeaveApprovalPage from './pages/LeaveApproval/LeaveApprovalPage';
import ReportsPage from './pages/Reports/ReportsPage';
import AttendanceHistoryPage from './pages/AttendanceHistory/AttendanceHistoryPage';
import RoleBasedRedirect from './components/RoleBasedRedirect/RoleBasedRedirect';
import PWAService from './services/pwaService';

// Create theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#fafafa',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
  },
});

function App() {
  // Initialize PWA service
  React.useEffect(() => {
    const pwaService = PWAService.getInstance();
    
    // Only request notification permission when user interacts
    // pwaService.requestNotificationPermission();
    
    // Only subscribe to push notifications when permission is granted
    // pwaService.subscribeToPushNotifications();
    
    // Add network status listener
    pwaService.addNetworkStatusListener((online) => {
      const indicator = document.getElementById('pwa-offline-indicator');
      if (indicator) {
        if (online) {
          indicator.classList.remove('show');
        } else {
          indicator.classList.add('show');
        }
      }
    });
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <NotificationProvider>
          <Router>
          {/* PWA Offline Indicator */}
          <div id="pwa-offline-indicator" className="pwa-offline-indicator">
            📡 Không có kết nối mạng - Một số tính năng có thể hoạt động offline
          </div>
          
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginWrapper />} />
            
            {/* Protected routes */}
            <Route
              path="/*"
              element={
                <PrivateRoute>
                  <AppLayout>
                    <Routes>
                      {/* Placeholder routes - will be implemented in next steps */}
                      <Route path="/" element={<RoleBasedRedirect />} />
                      <Route path="/checkin" element={<CheckInPage />} />
                      <Route path="/my-records" element={<AttendanceHistoryPage />} />
                      <Route path="/leave-requests" element={<LeaveRequestPage />} />
                      <Route path="/leave-approval" element={<LeaveApprovalPage />} />
                      <Route path="/dashboard" element={<DashboardPage />} />
                      <Route path="/manager-dashboard" element={<ManagerDashboardPage />} />
                      <Route path="/reports" element={<ReportsPage />} />
                      <Route path="/projects" element={<ProjectManagementPage />} />
                      <Route path="/users" element={<UserManagementPage />} />
                      <Route path="/profile" element={<div>Profile Page (Coming Soon)</div>} />
                      <Route path="/settings" element={<div>Settings Page (Coming Soon)</div>} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </AppLayout>
                </PrivateRoute>
              }
            />
          </Routes>
          </Router>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

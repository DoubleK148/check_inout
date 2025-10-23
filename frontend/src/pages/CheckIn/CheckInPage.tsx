import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Chip,
  Divider,
  TextField,
} from '@mui/material';
import {
  CheckCircle,
  LocationOn,
  CameraAlt,
  Schedule,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { attendanceAPI, projectsAPI } from '../../services/api';
import CameraCapture from '../../components/CameraCapture/CameraCapture';
import MapDisplay from '../../components/MapDisplay/MapDisplay';
import './CheckInPage.css';

interface Project {
  _id: string;
  projectId: string;
  projectName: string;
  location: {
    address: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  allowedRadius: number;
  workingHours: {
    start: string;
    end: string;
  };
}

interface Location {
  lat: number;
  lng: number;
  address?: string;
  accuracy?: number;
}

interface AttendanceData {
  id: string;
  checkinTime: string;
  checkoutTime?: string;
  status: string;
  checkinNote?: string;
  project: {
    projectName: string;
    projectId: string;
    location: {
      coordinates: {
        lat: number;
        lng: number;
      };
      address: string;
    };
    allowedRadius: number;
  };
  isLateCheckin: boolean;
  isEarlyCheckout: boolean;
}

const CheckInPage: React.FC = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [todayStatus, setTodayStatus] = useState<{ hasCheckedIn: boolean; attendance?: AttendanceData } | null>(null);
  const [checkinNote, setCheckinNote] = useState<string>('');

  // Camera states
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  // Load projects and today's status
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        // Load projects
        const projectsResponse = await projectsAPI.getProjects({ status: 'active' });
        setProjects(projectsResponse.data.projects);

        // Load today's status
        const statusResponse = await attendanceAPI.getTodayStatus();
        setTodayStatus(statusResponse.data);
      } catch (err: unknown) {
        setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Không thể tải dữ liệu');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const handleProjectChange = (projectId: string) => {
    const project = projects.find(p => p._id === projectId);
    setSelectedProject(project || null);
    setError(null);
  };

  const handleLocationUpdate = (location: Location) => {
    setCurrentLocation(location);
    setError(null);
  };

  const handleImageCapture = (imageData: string) => {
    console.log('handleImageCapture called with:', imageData);
    setCapturedImage(imageData);
    setError(null);
    console.log('capturedImage state updated to:', imageData);
  };

  const validateForm = (): boolean => {
    if (!selectedProject) {
      setError('Vui lòng chọn công trình');
      return false;
    }

    if (!currentLocation) {
      setError('Vui lòng lấy vị trí hiện tại');
      return false;
    }

    if (!capturedImage) {
      setError('Vui lòng chụp ảnh xác thực');
      return false;
    }

    return true;
  };

  const handleCheckIn = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const checkInData = {
        projectId: selectedProject!._id,
        checkinLocation: {
          coordinates: {
            lat: currentLocation!.lat,
            lng: currentLocation!.lng,
          },
          address: currentLocation!.address,
          accuracy: currentLocation!.accuracy,
        },
        checkinPhoto: capturedImage,
        checkinNote: checkinNote.trim() || undefined,
        deviceInfo: {
          userAgent: navigator.userAgent,
          platform: navigator.platform,
          browser: 'Web Browser',
        },
      };

      await attendanceAPI.checkIn(checkInData);
      setSuccess('Check-in thành công!');
      
      // Reload today's status
      const statusResponse = await attendanceAPI.getTodayStatus();
      setTodayStatus(statusResponse.data);

      // Reset form
      setCapturedImage(null);
      setSelectedProject(null);
      setCurrentLocation(null);
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Check-in thất bại');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCheckOut = async () => {
    if (!todayStatus?.attendance) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const checkOutData = {
        checkoutLocation: {
          coordinates: {
            lat: currentLocation!.lat,
            lng: currentLocation!.lng,
          },
          address: currentLocation!.address,
          accuracy: currentLocation!.accuracy,
        },
        checkoutPhoto: capturedImage,
        workStatus: 'completed',
        checkoutNote: 'Hoàn thành công việc',
      };

      await attendanceAPI.checkOut(todayStatus.attendance!.id, checkOutData);
      setSuccess('Check-out thành công!');
      
      // Reload today's status
      const statusResponse = await attendanceAPI.getTodayStatus();
      setTodayStatus(statusResponse.data);

      // Reset form
      setCapturedImage(null);
      setCurrentLocation(null);
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Check-out thất bại');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <Container maxWidth="md">
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Box className="checkin-container">
      <Paper elevation={3} sx={{ p: 3, borderRadius: 2, height: '100%' }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <CheckCircle sx={{ fontSize: 32, color: 'primary.main', mr: 2 }} />
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Chấm Công
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Xin chào, {user?.fullName} - {user?.position}
            </Typography>
          </Box>
        </Box>

        {/* Desktop Layout - Form and Map side by side */}
        <Box className="checkin-desktop-layout">
          {/* Form Section */}
          <Box className="checkin-form-section">

        {/* Today's Status */}
        {todayStatus && (
          <Card sx={{ mb: 3, backgroundColor: todayStatus.hasCheckedIn ? 'success.light' : 'info.light' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <Schedule color="primary" />
                <Typography variant="h6">
                  Trạng thái hôm nay
                </Typography>
                <Chip
                  label={todayStatus.hasCheckedIn ? 'Đã check-in' : 'Chưa check-in'}
                  color={todayStatus.hasCheckedIn ? 'success' : 'info'}
                />
              </Box>
              
              {todayStatus.hasCheckedIn && todayStatus.attendance && (
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Check-in: {new Date(todayStatus.attendance!.checkinTime).toLocaleString('vi-VN')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Công trình: {todayStatus.attendance!.project.projectName}
                  </Typography>
                  {todayStatus.attendance!.isLateCheckin && (
                    <Chip label="Trễ giờ" color="warning" size="small" sx={{ mt: 1 }} />
                  )}
                  {todayStatus.attendance!.checkinNote && (
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        Ghi chú: {todayStatus.attendance!.checkinNote}
                      </Typography>
                    </Box>
                  )}
                </Box>
              )}
            </CardContent>
          </Card>
        )}

        {/* Error/Success Messages */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        {/* Check-in Form */}
        {!todayStatus?.hasCheckedIn && (
          <>
            <Divider sx={{ my: 3 }} />
            <Typography variant="h6" gutterBottom>
              Check-in
            </Typography>

            {/* Project Selection */}
            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Chọn công trình</InputLabel>
              <Select
                value={selectedProject?._id || ''}
                onChange={(e) => handleProjectChange(e.target.value)}
                label="Chọn công trình"
              >
                {projects.map((project) => (
                  <MenuItem key={project._id} value={project._id}>
                    <Box>
                      <Typography variant="body1">{project.projectName}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {project.location.address}
                      </Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Check-in Note */}
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Ghi chú (tùy chọn)"
              placeholder="Nhập ghi chú nếu có (ví dụ: lý do đi trễ, tình hình công việc...)"
              value={checkinNote}
              onChange={(e) => setCheckinNote(e.target.value)}
              sx={{ mb: 3 }}
              helperText="Ghi chú sẽ được lưu cùng với thông tin check-in"
            />

            {/* Camera Capture */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                <CameraAlt sx={{ mr: 1, verticalAlign: 'middle' }} />
                Ảnh xác thực
              </Typography>
              
              {capturedImage ? (
                <Box sx={{ textAlign: 'center' }}>
                  <img
                    src={capturedImage}
                    alt="Captured"
                    style={{
                      maxWidth: '100%',
                      maxHeight: 200,
                      borderRadius: 8,
                      border: '2px solid #4caf50',
                    }}
                  />
                  <Typography variant="body2" color="success.main" sx={{ mt: 1 }}>
                    Ảnh đã được chụp thành công
                  </Typography>
                </Box>
              ) : (
                <Button
                  variant="outlined"
                  startIcon={<CameraAlt />}
                  onClick={() => setIsCameraOpen(true)}
                  sx={{ mb: 2 }}
                >
                  Chụp ảnh xác thực
                </Button>
              )}
            </Box>

            {/* Check-in Button */}
            <Button
              variant="contained"
              size="large"
              fullWidth
              onClick={handleCheckIn}
              disabled={isSubmitting || !selectedProject || !currentLocation || !capturedImage}
              sx={{
                py: 2,
                fontSize: '1.2rem',
                fontWeight: 'bold',
                background: 'linear-gradient(45deg, #4CAF50 30%, #45a049 90%)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #45a049 30%, #3d8b40 90%)',
                },
              }}
            >
              {isSubmitting ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                'Check-in'
              )}
            </Button>
          </>
        )}

        {/* Check-out Form */}
        {todayStatus?.hasCheckedIn && todayStatus.attendance?.status === 'checked_in' && (
          <>
            {console.log('Debug - isSubmitting:', isSubmitting)}
            {console.log('Debug - currentLocation:', currentLocation)}
            {console.log('Debug - capturedImage:', capturedImage)}
            {console.log('Debug - disabled:', isSubmitting || !currentLocation || !capturedImage)}
            <Divider sx={{ my: 3 }} />
            <Typography variant="h6" gutterBottom>
              Check-out
            </Typography>


            {/* Camera Capture */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                <CameraAlt sx={{ mr: 1, verticalAlign: 'middle' }} />
                Ảnh xác thực
              </Typography>
              
              {capturedImage ? (
                <Box sx={{ textAlign: 'center' }}>
                  <img
                    src={capturedImage}
                    alt="Captured"
                    style={{
                      maxWidth: '100%',
                      maxHeight: 200,
                      borderRadius: 8,
                      border: '2px solid #4caf50',
                    }}
                  />
                  <Typography variant="body2" color="success.main" sx={{ mt: 1 }}>
                    Ảnh đã được chụp thành công
                  </Typography>
                </Box>
              ) : (
                <Button
                  variant="outlined"
                  startIcon={<CameraAlt />}
                  onClick={() => setIsCameraOpen(true)}
                  sx={{ mb: 2 }}
                >
                  Chụp ảnh xác thực
                </Button>
              )}
            </Box>

            {/* Check-out Button */}
            <Button
              variant="contained"
              size="large"
              fullWidth
              onClick={() => {
                console.log('Check-out button clicked');
                console.log('isSubmitting:', isSubmitting);
                console.log('currentLocation:', currentLocation);
                console.log('capturedImage:', capturedImage);
                handleCheckOut();
              }}
              disabled={isSubmitting || !currentLocation}
              sx={{
                py: 2,
                fontSize: '1.2rem',
                fontWeight: 'bold',
                background: 'linear-gradient(45deg, #FF9800 30%, #F57C00 90%)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #F57C00 30%, #EF6C00 90%)',
                },
              }}
            >
              {isSubmitting ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                'Check-out'
              )}
            </Button>
          </>
        )}

          </Box>

          {/* Map Section */}
          <Box className="checkin-map-section">
            <Typography variant="h6" gutterBottom>
              <LocationOn sx={{ mr: 1, verticalAlign: 'middle' }} />
              Vị trí hiện tại
            </Typography>
            
            <MapDisplay
              currentLocation={currentLocation || undefined}
              targetLocation={
                // For check-out, use the project from today's attendance
                todayStatus?.hasCheckedIn && todayStatus.attendance?.status === 'checked_in'
                  ? {
                      lat: todayStatus.attendance!.project.location.coordinates.lat,
                      lng: todayStatus.attendance!.project.location.coordinates.lng,
                      address: todayStatus.attendance!.project.location.address,
                    }
                  : selectedProject
                  ? {
                      lat: selectedProject.location.coordinates.lat,
                      lng: selectedProject.location.coordinates.lng,
                      address: selectedProject.location.address,
                    }
                  : undefined
              }
              allowedRadius={
                todayStatus?.hasCheckedIn && todayStatus.attendance?.status === 'checked_in'
                  ? todayStatus.attendance!.project.allowedRadius
                  : selectedProject?.allowedRadius
              }
              onLocationUpdate={handleLocationUpdate}
              showTarget={
                (todayStatus?.hasCheckedIn && todayStatus.attendance?.status === 'checked_in') ||
                !!selectedProject
              }
            />
          </Box>
        </Box>

        {/* Camera Dialog */}
        <CameraCapture
          isOpen={isCameraOpen}
          onClose={() => setIsCameraOpen(false)}
          onCapture={handleImageCapture}
          title="Chụp ảnh xác thực"
        />
      </Paper>
    </Box>
  );
};

export default CheckInPage;

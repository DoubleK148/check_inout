import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Alert,
  CircularProgress,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Paper,
} from '@mui/material';
import {
  CameraAlt,
  LocationOn,
  CheckCircle,
  PhotoCamera,
  MyLocation,
  Refresh,
  Info,
  Close,
  Add,
  Edit,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';
import { attendanceAPI, projectsAPI } from '../../services/api';
import './MobileCheckInPage.css';

interface Project {
  _id: string;
  name: string;
  address: string;
  workingHours: {
    start: string;
    end: string;
  };
  allowedRadius: number;
  coordinates: {
    lat: number;
    lng: number;
  };
}

interface Location {
  lat: number;
  lng: number;
  accuracy: number;
  address?: string;
}

interface AttendanceData {
  projectId: string;
  checkinLocation: Location;
  checkinPhoto: string;
  checkinNote?: string;
  deviceInfo: {
    userAgent: string;
    platform: string;
    timestamp: string;
  };
}

const MobileCheckInPage: React.FC = () => {
  const { user } = useAuth();
  const { simulateCheckinNotification } = useNotifications();
  const [activeStep, setActiveStep] = useState(0);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [checkinNote, setCheckinNote] = useState<string>('');
  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [speedDialOpen, setSpeedDialOpen] = useState(false);
  const [showCameraDialog, setShowCameraDialog] = useState(false);
  const [showLocationDialog, setShowLocationDialog] = useState(false);

  useEffect(() => {
    loadProjects();
    getCurrentLocation();
  }, []);

  const loadProjects = async () => {
    try {
      const response = await projectsAPI.getProjects();
      if (response.data.success) {
        setProjects(response.data.data);
      }
    } catch (err) {
      console.error('Error loading projects:', err);
      setError('Không thể tải danh sách công trình');
    }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Trình duyệt không hỗ trợ định vị GPS');
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCurrentLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
        setLocationError(null);
        setLoading(false);
      },
      (error) => {
        console.error('Location error:', error);
        setLocationError('Không thể lấy vị trí hiện tại');
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  };

  const handleProjectSelect = (project: Project) => {
    setSelectedProject(project);
    setActiveStep(1);
  };

  const handleLocationConfirm = () => {
    if (currentLocation && selectedProject) {
      const distance = calculateDistance(
        currentLocation.lat,
        currentLocation.lng,
        selectedProject.coordinates.lat,
        selectedProject.coordinates.lng
      );

      if (distance <= selectedProject.allowedRadius) {
        setActiveStep(2);
        setLocationError(null);
      } else {
        setLocationError(
          `Bạn đang ở cách công trình ${distance.toFixed(0)}m, vượt quá bán kính cho phép ${selectedProject.allowedRadius}m`
        );
      }
    }
  };

  const handleCameraCapture = () => {
    setShowCameraDialog(true);
  };

  const handleImageCapture = (imageData: string) => {
    setCapturedImage(imageData);
    setShowCameraDialog(false);
    setActiveStep(3);
  };

  const handleCheckIn = async () => {
    if (!selectedProject || !currentLocation || !capturedImage) {
      setError('Vui lòng hoàn thành tất cả các bước');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const checkInData: AttendanceData = {
        projectId: selectedProject._id,
        checkinLocation: currentLocation,
        checkinPhoto: capturedImage,
        checkinNote: checkinNote.trim() || undefined,
        deviceInfo: {
          userAgent: navigator.userAgent,
          platform: navigator.platform,
          timestamp: new Date().toISOString(),
        },
      };

      const response = await attendanceAPI.checkIn(checkInData as unknown as Record<string, unknown>);

      if (response.data.success) {
        setSuccess('Check-in thành công!');
        setActiveStep(4);
        
        // Simulate notification
        simulateCheckinNotification(
          user?.fullName || 'Nhân viên',
          selectedProject.name
        );
      } else {
        setError(response.data.message || 'Check-in thất bại');
      }
    } catch (err: unknown) {
      console.error('Check-in error:', err);
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Có lỗi xảy ra khi check-in');
    } finally {
      setLoading(false);
    }
  };

  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lng2 - lng1) * Math.PI) / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) *
      Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  const resetCheckIn = () => {
    setActiveStep(0);
    setSelectedProject(null);
    setCapturedImage(null);
    setCheckinNote('');
    setError(null);
    setSuccess(null);
    setLocationError(null);
  };

  const steps = [
    {
      label: 'Chọn công trình',
      description: 'Chọn công trình bạn đang làm việc',
    },
    {
      label: 'Xác nhận vị trí',
      description: 'Kiểm tra vị trí hiện tại của bạn',
    },
    {
      label: 'Chụp ảnh',
      description: 'Chụp ảnh selfie để xác nhận',
    },
    {
      label: 'Ghi chú',
      description: 'Thêm ghi chú (tùy chọn)',
    },
    {
      label: 'Hoàn thành',
      description: 'Check-in thành công',
    },
  ];

  const speedDialActions = [
    {
      icon: <Refresh />,
      name: 'Làm mới vị trí',
      onClick: getCurrentLocation,
    },
    {
      icon: <Info />,
      name: 'Thông tin',
      onClick: () => setShowLocationDialog(true),
    },
  ];

  return (
    <Box className="mobile-checkin-container">
      {/* Header */}
      <Box className="mobile-checkin-header">
        <Typography variant="h5" component="h1" className="mobile-checkin-title">
          📱 Check-in Mobile
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {format(new Date(), 'dd/MM/yyyy HH:mm', { locale: vi })}
        </Typography>
      </Box>

      {/* Error/Success Messages */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      {/* Stepper */}
      <Card className="mobile-checkin-stepper">
        <CardContent>
          <Stepper activeStep={activeStep} orientation="vertical">
            {steps.map((step, index) => (
              <Step key={step.label}>
                <StepLabel>{step.label}</StepLabel>
                <StepContent>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {step.description}
                  </Typography>

                  {/* Step 0: Project Selection */}
                  {index === 0 && (
                    <Box>
                      <List>
                        {projects.map((project) => (
                          <ListItem
                            key={project._id}
                            component="div"
                            onClick={() => handleProjectSelect(project)}
                            className="mobile-project-item"
                            sx={{ cursor: 'pointer' }}
                          >
                            <ListItemAvatar>
                              <Avatar>
                                <LocationOn />
                              </Avatar>
                            </ListItemAvatar>
                            <ListItemText
                              primary={project.name}
                              secondary={
                                <Box>
                                  <Typography variant="caption" display="block">
                                    {project.address}
                                  </Typography>
                                  <Typography variant="caption" display="block">
                                    {project.workingHours.start} - {project.workingHours.end}
                                  </Typography>
                                </Box>
                              }
                            />
                            <ListItemSecondaryAction>
                              <IconButton edge="end">
                                <CheckCircle />
                              </IconButton>
                            </ListItemSecondaryAction>
                          </ListItem>
                        ))}
                      </List>
                    </Box>
                  )}

                  {/* Step 1: Location Confirmation */}
                  {index === 1 && (
                    <Box>
                      {isLoading ? (
                        <Box display="flex" justifyContent="center" p={3}>
                          <CircularProgress />
                        </Box>
                      ) : (
                        <Box>
                          {currentLocation ? (
                            <Paper className="mobile-location-info">
                              <Box p={2}>
                                <Typography variant="h6" gutterBottom>
                                  📍 Vị trí hiện tại
                                </Typography>
                                <Typography variant="body2">
                                  Lat: {currentLocation.lat.toFixed(6)}
                                </Typography>
                                <Typography variant="body2">
                                  Lng: {currentLocation.lng.toFixed(6)}
                                </Typography>
                                <Typography variant="body2">
                                  Độ chính xác: {currentLocation.accuracy.toFixed(0)}m
                                </Typography>
                                {selectedProject && (
                                  <Box mt={2}>
                                    <Typography variant="body2">
                                      Công trình: {selectedProject.name}
                                    </Typography>
                                    <Typography variant="body2">
                                      Bán kính cho phép: {selectedProject.allowedRadius}m
                                    </Typography>
                                  </Box>
                                )}
                              </Box>
                            </Paper>
                          ) : (
                            <Alert severity="warning">
                              Không thể lấy vị trí hiện tại
                            </Alert>
                          )}

                          {locationError && (
                            <Alert severity="error" sx={{ mt: 2 }}>
                              {locationError}
                            </Alert>
                          )}

                          <Box mt={2} display="flex" gap={2}>
                            <Button
                              variant="outlined"
                              startIcon={<MyLocation />}
                              onClick={getCurrentLocation}
                              disabled={isLoading}
                            >
                              Làm mới vị trí
                            </Button>
                            <Button
                              variant="contained"
                              onClick={handleLocationConfirm}
                              disabled={!currentLocation || !!locationError}
                            >
                              Xác nhận vị trí
                            </Button>
                          </Box>
                        </Box>
                      )}
                    </Box>
                  )}

                  {/* Step 2: Camera Capture */}
                  {index === 2 && (
                    <Box>
                      <Paper className="mobile-camera-section">
                        <Box p={2} textAlign="center">
                          <PhotoCamera sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                          <Typography variant="h6" gutterBottom>
                            Chụp ảnh selfie
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            Chụp ảnh để xác nhận danh tính
                          </Typography>
                          <Button
                            variant="contained"
                            startIcon={<CameraAlt />}
                            onClick={handleCameraCapture}
                            size="large"
                          >
                            Chụp ảnh
                          </Button>
                        </Box>
                      </Paper>

                      {capturedImage && (
                        <Box mt={2}>
                          <Typography variant="subtitle2" gutterBottom>
                            Ảnh đã chụp:
                          </Typography>
                          <img
                            src={capturedImage}
                            alt="Captured"
                            className="mobile-captured-image"
                          />
                          <Box mt={1}>
                            <Button
                              variant="outlined"
                              startIcon={<Edit />}
                              onClick={handleCameraCapture}
                            >
                              Chụp lại
                            </Button>
                          </Box>
                        </Box>
                      )}
                    </Box>
                  )}

                  {/* Step 3: Notes */}
                  {index === 3 && (
                    <Box>
                      <TextField
                        fullWidth
                        multiline
                        rows={4}
                        label="Ghi chú (tùy chọn)"
                        value={checkinNote}
                        onChange={(e) => setCheckinNote(e.target.value)}
                        placeholder="Thêm ghi chú về việc check-in..."
                        variant="outlined"
                      />
                      <Box mt={2}>
                        <Button
                          variant="contained"
                          onClick={handleCheckIn}
                          disabled={isLoading}
                          fullWidth
                          size="large"
                        >
                          {isLoading ? <CircularProgress size={24} /> : 'Check-in'}
                        </Button>
                      </Box>
                    </Box>
                  )}

                  {/* Step 4: Success */}
                  {index === 4 && (
                    <Box textAlign="center">
                      <CheckCircle sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
                      <Typography variant="h6" gutterBottom>
                        Check-in thành công!
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        Bạn đã check-in thành công tại {selectedProject?.name}
                      </Typography>
                      <Button
                        variant="contained"
                        onClick={resetCheckIn}
                        startIcon={<Add />}
                      >
                        Check-in mới
                      </Button>
                    </Box>
                  )}
                </StepContent>
              </Step>
            ))}
          </Stepper>
        </CardContent>
      </Card>

      {/* Speed Dial */}
      <SpeedDial
        ariaLabel="Check-in actions"
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
        icon={<SpeedDialIcon />}
        onClose={() => setSpeedDialOpen(false)}
        onOpen={() => setSpeedDialOpen(true)}
        open={speedDialOpen}
      >
        {speedDialActions.map((action) => (
          <SpeedDialAction
            key={action.name}
            icon={action.icon}
            tooltipTitle={action.name}
            onClick={action.onClick}
          />
        ))}
      </SpeedDial>

      {/* Camera Dialog */}
      <Dialog
        open={showCameraDialog}
        onClose={() => setShowCameraDialog(false)}
        maxWidth="sm"
        fullWidth
        fullScreen
      >
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">Chụp ảnh selfie</Typography>
            <IconButton onClick={() => setShowCameraDialog(false)}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box className="mobile-camera-container">
            <video
              id="camera-video"
              autoPlay
              playsInline
              className="mobile-camera-video"
            />
            <canvas
              id="camera-canvas"
              className="mobile-camera-canvas"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowCameraDialog(false)}>
            Hủy
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              // Camera capture logic would go here
              const mockImageData = 'data:image/jpeg;base64,mock-image-data';
              handleImageCapture(mockImageData);
            }}
          >
            Chụp ảnh
          </Button>
        </DialogActions>
      </Dialog>

      {/* Location Info Dialog */}
      <Dialog
        open={showLocationDialog}
        onClose={() => setShowLocationDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Thông tin vị trí</DialogTitle>
        <DialogContent>
          <Typography variant="body2" paragraph>
            Hệ thống sử dụng GPS để xác định vị trí của bạn và kiểm tra xem bạn có đang ở trong phạm vi cho phép của công trình hay không.
          </Typography>
          <Typography variant="body2" paragraph>
            Để có kết quả chính xác nhất, hãy:
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="• Cho phép trình duyệt truy cập vị trí" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Đảm bảo GPS được bật" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Ở nơi có tín hiệu tốt" />
            </ListItem>
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowLocationDialog(false)}>
            Đóng
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MobileCheckInPage;

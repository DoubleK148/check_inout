import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControlLabel,
  Switch,
  Typography,
  Box,
  Divider,
  Alert,
} from '@mui/material';
import {
  Settings,
  Notifications,
  Email,
  Smartphone,
  CheckCircle,
  Warning,
} from '@mui/icons-material';
import { useNotifications } from '../../hooks/useNotifications';
import type { NotificationSettings as NotificationSettingsType } from '../../services/notificationService';
import './NotificationSettings.css';

interface NotificationSettingsProps {
  open: boolean;
  onClose: () => void;
}

const NotificationSettings: React.FC<NotificationSettingsProps> = ({ open, onClose }) => {
  const { settings, updateSettings, requestPermission } = useNotifications();
  const [localSettings, setLocalSettings] = useState<NotificationSettingsType>(settings);
  const [isLoading, setIsLoading] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>('default');

  React.useEffect(() => {
    setLocalSettings(settings);
    checkPermissionStatus();
  }, [settings, open]);

  const checkPermissionStatus = async () => {
    if ('Notification' in window) {
      setPermissionStatus(Notification.permission);
    }
  };

  const handleSettingChange = (key: keyof NotificationSettingsType) => {
    setLocalSettings(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      updateSettings(localSettings);
      
      // Request permission if push notifications are enabled
      if (localSettings.pushNotifications && permissionStatus === 'default') {
        const permission = await requestPermission();
        setPermissionStatus(permission);
      }
      
      onClose();
    } catch (error) {
      console.error('Error saving notification settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestPermission = async () => {
    setIsLoading(true);
    try {
      const permission = await requestPermission();
      setPermissionStatus(permission);
    } catch (error) {
      console.error('Error requesting permission:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getPermissionStatusIcon = () => {
    switch (permissionStatus) {
      case 'granted':
        return <CheckCircle color="success" />;
      case 'denied':
        return <Warning color="error" />;
      default:
        return <Warning color="warning" />;
    }
  };

  const getPermissionStatusText = () => {
    switch (permissionStatus) {
      case 'granted':
        return 'Đã cấp quyền thông báo';
      case 'denied':
        return 'Bị từ chối quyền thông báo';
      default:
        return 'Chưa cấp quyền thông báo';
    }
  };

  const getPermissionStatusColor = () => {
    switch (permissionStatus) {
      case 'granted':
        return 'success';
      case 'denied':
        return 'error';
      default:
        return 'warning';
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={1}>
          <Settings color="primary" />
          <Typography variant="h6">Cài đặt thông báo</Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Box sx={{ pt: 2 }}>
          {/* Permission Status */}
          <Alert
            severity={getPermissionStatusColor() as 'success' | 'error' | 'warning' | 'info'}
            icon={getPermissionStatusIcon()}
            action={
              permissionStatus !== 'granted' && (
                <Button
                  color="inherit"
                  size="small"
                  onClick={handleRequestPermission}
                  disabled={isLoading}
                >
                  {permissionStatus === 'denied' ? 'Hướng dẫn' : 'Cấp quyền'}
                </Button>
              )
            }
            sx={{ mb: 3 }}
          >
            <Typography variant="body2">
              {getPermissionStatusText()}
            </Typography>
            {permissionStatus === 'denied' && (
              <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                Để nhận thông báo, hãy vào cài đặt trình duyệt và cho phép thông báo cho trang web này.
              </Typography>
            )}
          </Alert>

          {/* Notification Types */}
          <Typography variant="h6" gutterBottom>
            Loại thông báo
          </Typography>
          
          <Box sx={{ mb: 3 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={localSettings.checkinNotifications}
                  onChange={() => handleSettingChange('checkinNotifications')}
                  color="primary"
                />
              }
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  <Notifications color="success" />
                  <Box>
                    <Typography variant="body1">Thông báo check-in</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Thông báo khi check-in thành công
                    </Typography>
                  </Box>
                </Box>
              }
            />
          </Box>

          <Box sx={{ mb: 3 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={localSettings.checkoutNotifications}
                  onChange={() => handleSettingChange('checkoutNotifications')}
                  color="primary"
                />
              }
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  <Notifications color="info" />
                  <Box>
                    <Typography variant="body1">Thông báo check-out</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Thông báo khi check-out thành công
                    </Typography>
                  </Box>
                </Box>
              }
            />
          </Box>

          <Box sx={{ mb: 3 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={localSettings.leaveNotifications}
                  onChange={() => handleSettingChange('leaveNotifications')}
                  color="primary"
                />
              }
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  <Notifications color="warning" />
                  <Box>
                    <Typography variant="body1">Thông báo nghỉ phép</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Thông báo khi đơn xin nghỉ được duyệt/từ chối
                    </Typography>
                  </Box>
                </Box>
              }
            />
          </Box>

          <Box sx={{ mb: 3 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={localSettings.reminderNotifications}
                  onChange={() => handleSettingChange('reminderNotifications')}
                  color="primary"
                />
              }
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  <Notifications color="secondary" />
                  <Box>
                    <Typography variant="body1">Nhắc nhở chấm công</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Nhắc nhở giờ check-in/check-out
                    </Typography>
                  </Box>
                </Box>
              }
            />
          </Box>

          <Box sx={{ mb: 3 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={localSettings.systemNotifications}
                  onChange={() => handleSettingChange('systemNotifications')}
                  color="primary"
                />
              }
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  <Notifications color="inherit" />
                  <Box>
                    <Typography variant="body1">Thông báo hệ thống</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Thông báo cập nhật và bảo trì hệ thống
                    </Typography>
                  </Box>
                </Box>
              }
            />
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* Notification Methods */}
          <Typography variant="h6" gutterBottom>
            Phương thức thông báo
          </Typography>

          <Box sx={{ mb: 3 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={localSettings.pushNotifications}
                  onChange={() => handleSettingChange('pushNotifications')}
                  color="primary"
                  disabled={permissionStatus === 'denied'}
                />
              }
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  <Smartphone color="primary" />
                  <Box>
                    <Typography variant="body1">Thông báo trình duyệt</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Hiển thị thông báo popup trên màn hình
                    </Typography>
                  </Box>
                </Box>
              }
            />
          </Box>

          <Box sx={{ mb: 3 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={localSettings.emailNotifications}
                  onChange={() => handleSettingChange('emailNotifications')}
                  color="primary"
                />
              }
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  <Email color="primary" />
                  <Box>
                    <Typography variant="body1">Thông báo email</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Gửi thông báo qua email
                    </Typography>
                  </Box>
                </Box>
              }
            />
          </Box>

          {/* Info */}
          <Alert severity="info" sx={{ mt: 3 }}>
            <Typography variant="body2">
              <strong>Lưu ý:</strong> Thông báo trình duyệt cần được cấp quyền để hoạt động. 
              Thông báo email sẽ được gửi đến địa chỉ email đã đăng ký.
            </Typography>
          </Alert>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} disabled={isLoading}>
          Hủy
        </Button>
        <Button
          onClick={handleSave}
          variant="contained"
          disabled={isLoading}
        >
          Lưu cài đặt
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default NotificationSettings;

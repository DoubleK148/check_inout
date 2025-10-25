import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Alert,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  NotificationsOff as NotificationsOffIcon,
} from '@mui/icons-material';
import PWAService from '../../services/pwaService';

interface NotificationPermissionProps {
  open: boolean;
  onClose: () => void;
}

const NotificationPermission: React.FC<NotificationPermissionProps> = ({ open, onClose }) => {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const handleRequestPermission = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const pwaService = PWAService.getInstance();
      const granted = await pwaService.requestNotificationPermission();
      
      if (granted) {
        // Subscribe to push notifications
        await pwaService.subscribeToPushNotifications();
        setPermission('granted');
        onClose();
      } else {
        setPermission('denied');
        setError('Quyền thông báo đã bị từ chối');
      }
    } catch (err) {
      setError('Có lỗi xảy ra khi yêu cầu quyền thông báo');
      console.error('Notification permission error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getPermissionText = () => {
    switch (permission) {
      case 'granted':
        return 'Đã cho phép thông báo';
      case 'denied':
        return 'Đã từ chối thông báo';
      default:
        return 'Chưa xác định quyền thông báo';
    }
  };

  const getPermissionColor = () => {
    switch (permission) {
      case 'granted':
        return 'success';
      case 'denied':
        return 'error';
      default:
        return 'warning';
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <NotificationsIcon color="primary" />
          <Typography variant="h6">Thông báo Push</Typography>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Typography variant="body1" sx={{ mb: 2 }}>
          Cho phép SolarEV gửi thông báo để:
        </Typography>
        
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" sx={{ mb: 1 }}>
            • Nhắc nhở chấm công hàng ngày
          </Typography>
          <Typography variant="body2" sx={{ mb: 1 }}>
            • Thông báo cập nhật hệ thống
          </Typography>
          <Typography variant="body2" sx={{ mb: 1 }}>
            • Cảnh báo bảo mật
          </Typography>
        </Box>

        <Alert severity={getPermissionColor() as 'success' | 'error' | 'warning' | 'info'} sx={{ mb: 2 }}>
          <Typography variant="body2">
            <strong>Trạng thái:</strong> {getPermissionText()}
          </Typography>
        </Alert>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {permission === 'denied' && (
          <Alert severity="info" sx={{ mb: 2 }}>
            <Typography variant="body2">
              Để bật lại thông báo, hãy:
              <br />
              1. Nhấn vào biểu tượng 🔒 bên cạnh URL
              <br />
              2. Chọn "Quyền trang web"
              <br />
              3. Bật "Thông báo"
            </Typography>
          </Alert>
        )}
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose}>
          Đóng
        </Button>
        {permission !== 'granted' && (
          <Button
            onClick={handleRequestPermission}
            variant="contained"
            startIcon={permission === 'denied' ? <NotificationsOffIcon /> : <NotificationsIcon />}
            disabled={loading}
          >
            {loading ? 'Đang xử lý...' : permission === 'denied' ? 'Hướng dẫn bật' : 'Cho phép thông báo'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default NotificationPermission;







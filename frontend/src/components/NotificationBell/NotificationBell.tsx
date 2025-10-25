import React, { useState } from 'react';
import {
  IconButton,
  Badge,
  Popover,
  Typography,
  Box,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  IconButton as ListIconButton,
  Divider,
  Button,
  Chip,
  Tooltip,
  CircularProgress,
} from '@mui/material';
import {
  Notifications,
  NotificationsActive,
  CheckCircle,
  Delete,
  Event,
  Warning,
  Info,
  ClearAll,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { useNotifications } from '../../hooks/useNotifications';
import './NotificationBell.css';

const NotificationBell: React.FC = () => {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications,
  } = useNotifications();

  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const open = Boolean(anchorEl);
  const id = open ? 'notification-popover' : undefined;

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleMarkAsRead = async (notificationId: string) => {
    setIsLoading(true);
    try {
      markAsRead(notificationId);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAllAsRead = async () => {
    setIsLoading(true);
    try {
      markAllAsRead();
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteNotification = async (notificationId: string) => {
    setIsLoading(true);
    try {
      deleteNotification(notificationId);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearAll = async () => {
    setIsLoading(true);
    try {
      clearAllNotifications();
    } finally {
      setIsLoading(false);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'checkin':
        return <CheckCircle color="success" />;
      case 'checkout':
        return <CheckCircle color="info" />;
      case 'leave_approval':
        return <CheckCircle color="success" />;
      case 'leave_rejection':
        return <Warning color="error" />;
      case 'attendance_reminder':
        return <Event color="warning" />;
      case 'system':
        return <Info color="primary" />;
      default:
        return <Notifications color="inherit" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'checkin':
        return 'success';
      case 'checkout':
        return 'info';
      case 'leave_approval':
        return 'success';
      case 'leave_rejection':
        return 'error';
      case 'attendance_reminder':
        return 'warning';
      case 'system':
        return 'primary';
      default:
        return 'default';
    }
  };

  const formatNotificationTime = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Vừa xong';
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days < 7) return `${days} ngày trước`;
    return format(timestamp, 'dd/MM/yyyy HH:mm', { locale: vi });
  };

  const recentNotifications = notifications.slice(0, 10);

  return (
    <>
      <Tooltip title="Thông báo">
        <IconButton
          color="inherit"
          onClick={handleClick}
          aria-describedby={id}
          size="large"
        >
          <Badge badgeContent={unreadCount} color="error">
            {unreadCount > 0 ? <NotificationsActive /> : <Notifications />}
          </Badge>
        </IconButton>
      </Tooltip>

      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        PaperProps={{
          sx: {
            width: 400,
            maxHeight: 600,
            mt: 1,
          },
        }}
      >
        <Box sx={{ p: 2 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6" component="h2">
              Thông báo
            </Typography>
            <Box display="flex" gap={1}>
              {unreadCount > 0 && (
                <Button
                  size="small"
                  onClick={handleMarkAllAsRead}
                  disabled={isLoading}
                  startIcon={<CheckCircle />}
                >
                  Đọc tất cả
                </Button>
              )}
              {notifications.length > 0 && (
                <Button
                  size="small"
                  color="error"
                  onClick={handleClearAll}
                  disabled={isLoading}
                  startIcon={<ClearAll />}
                >
                  Xóa tất cả
                </Button>
              )}
            </Box>
          </Box>

          {isLoading && (
            <Box display="flex" justifyContent="center" p={2}>
              <CircularProgress size={24} />
            </Box>
          )}

          {notifications.length === 0 ? (
            <Box textAlign="center" py={4}>
              <Notifications sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
              <Typography variant="body2" color="text.secondary">
                Không có thông báo nào
              </Typography>
            </Box>
          ) : (
            <List sx={{ p: 0 }}>
              {recentNotifications.map((notification, index) => (
                <React.Fragment key={notification.id}>
                  <ListItem
                    sx={{
                      backgroundColor: notification.read ? 'transparent' : 'action.hover',
                      borderRadius: 1,
                      mb: 1,
                      '&:hover': {
                        backgroundColor: 'action.selected',
                      },
                    }}
                  >
                    <ListItemIcon>
                      {getNotificationIcon(notification.type)}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography
                            variant="body2"
                            fontWeight={notification.read ? 'normal' : 'bold'}
                            sx={{ flexGrow: 1 }}
                          >
                            {notification.title}
                          </Typography>
                          <Chip
                            label={notification.type}
                            size="small"
                            color={getNotificationColor(notification.type) as any}
                            variant="outlined"
                          />
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 0.5 }}
                          >
                            {notification.message}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatNotificationTime(notification.timestamp)}
                          </Typography>
                        </Box>
                      }
                    />
                    <ListItemSecondaryAction>
                      <Box display="flex" flexDirection="column" gap={0.5}>
                        {!notification.read && (
                          <Tooltip title="Đánh dấu đã đọc">
                            <ListIconButton
                              size="small"
                              onClick={() => handleMarkAsRead(notification.id)}
                              disabled={isLoading}
                            >
                              <CheckCircle fontSize="small" />
                            </ListIconButton>
                          </Tooltip>
                        )}
                        <Tooltip title="Xóa">
                          <ListIconButton
                            size="small"
                            onClick={() => handleDeleteNotification(notification.id)}
                            disabled={isLoading}
                          >
                            <Delete fontSize="small" />
                          </ListIconButton>
                        </Tooltip>
                      </Box>
                    </ListItemSecondaryAction>
                  </ListItem>
                  {index < recentNotifications.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          )}

          {notifications.length > 10 && (
            <Box textAlign="center" pt={2}>
              <Typography variant="body2" color="text.secondary">
                Hiển thị 10 thông báo gần nhất trong tổng số {notifications.length} thông báo
              </Typography>
            </Box>
          )}
        </Box>
      </Popover>
    </>
  );
};

export default NotificationBell;

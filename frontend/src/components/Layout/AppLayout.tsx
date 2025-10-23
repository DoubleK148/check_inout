import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Box,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Menu as MenuIcon,
  AccountCircle,
  Logout,
  Dashboard,
  CheckCircle,
  Assignment,
  People,
  Settings,
  LocationOn,
  Notifications,
  Schedule,
  BarChart,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationPermission from '../NotificationPermission/NotificationPermission';
import './AppLayout.css';

const drawerWidth = 240;

interface AppLayoutProps {
  children: React.ReactNode;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notificationDialogOpen, setNotificationDialogOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    handleProfileMenuClose();
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  // Menu items based on user role
  const getMenuItems = () => {
    const baseItems = [
      { text: 'Check-in/out', icon: <CheckCircle />, path: '/checkin', roles: ['employee', 'admin'] },
      { text: 'Lịch sử', icon: <Assignment />, path: '/my-records', roles: ['employee', 'manager', 'admin'] },
      { text: 'Xin phép nghỉ', icon: <Schedule />, path: '/leave-requests', roles: ['employee', 'admin'] },
    ];

    if (user?.role === 'manager' || user?.role === 'admin') {
      baseItems.push(
        { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard', roles: ['manager', 'admin'] },
        { text: 'Báo cáo', icon: <BarChart />, path: '/reports', roles: ['manager', 'admin'] },
        { text: 'Công trình', icon: <LocationOn />, path: '/projects', roles: ['manager', 'admin'] },
      );
    }

    // Manager-specific dashboard
    if (user?.role === 'manager') {
      baseItems.push(
        { text: 'Dashboard Quản Lý', icon: <Dashboard />, path: '/manager-dashboard', roles: ['manager'] },
        { text: 'Duyệt đơn xin phép', icon: <CheckCircle />, path: '/leave-approval', roles: ['manager'] },
      );
    }

    if (user?.role === 'admin') {
      baseItems.push(
        { text: 'Quản lý nhân viên', icon: <People />, path: '/users', roles: ['admin'] },
      );
    }

    return baseItems.filter(item => item.roles.includes(user?.role || ''));
  };

  const drawer = (
    <div>
      <Toolbar>
        <Typography variant="h6" noWrap component="div">
          Chấm Công
        </Typography>
      </Toolbar>
      <Divider />
      <List>
        {getMenuItems().map((item) => (
          <ListItem
            key={item.text}
            onClick={() => handleNavigation(item.path)}
            sx={{
              cursor: 'pointer',
              backgroundColor: location.pathname === item.path 
                ? theme.palette.primary.main 
                : 'transparent',
              color: location.pathname === item.path 
                ? theme.palette.primary.contrastText 
                : theme.palette.text.primary,
              '& .MuiListItemIcon-root': {
                color: location.pathname === item.path 
                  ? theme.palette.primary.contrastText 
                  : theme.palette.action.active,
              },
              '&:hover': {
                backgroundColor: location.pathname === item.path 
                  ? theme.palette.primary.dark 
                  : theme.palette.action.hover,
              },
            }}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
      </List>
    </div>
  );

  return (
    <Box sx={{ 
      display: 'flex', 
      height: '100vh', 
      width: '100vw',
      position: 'fixed',
      top: 0,
      left: 0,
      overflow: 'hidden'
    }}>
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            {import.meta.env.VITE_APP_NAME || 'Hệ thống Chấm Công'}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant="body2" sx={{ mr: 2 }}>
              {user?.fullName} ({user?.role})
            </Typography>
            <IconButton
              size="large"
              aria-label="notifications"
              onClick={() => setNotificationDialogOpen(true)}
              color="inherit"
              sx={{ mr: 1 }}
            >
              <Notifications />
            </IconButton>
            <IconButton
              size="large"
              edge="end"
              aria-label="account of current user"
              aria-controls="primary-search-account-menu"
              aria-haspopup="true"
              onClick={handleProfileMenuOpen}
              color="inherit"
            >
              <Avatar sx={{ width: 32, height: 32 }}>
                {user?.fullName?.charAt(0).toUpperCase()}
              </Avatar>
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      <Menu
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        keepMounted
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        open={Boolean(anchorEl)}
        onClose={handleProfileMenuClose}
      >
        <MenuItem onClick={() => { navigate('/profile'); handleProfileMenuClose(); }}>
          <ListItemIcon>
            <AccountCircle fontSize="small" />
          </ListItemIcon>
          <ListItemText>Hồ sơ</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { navigate('/settings'); handleProfileMenuClose(); }}>
          <ListItemIcon>
            <Settings fontSize="small" />
          </ListItemIcon>
          <ListItemText>Cài đặt</ListItemText>
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <Logout fontSize="small" />
          </ListItemIcon>
          <ListItemText>Đăng xuất</ListItemText>
        </MenuItem>
      </Menu>

      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
        aria-label="mailbox folders"
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          mt: 8,
          height: 'calc(100vh - 64px)', // Full height minus header
          overflow: 'auto',
          // Responsive padding - smaller on desktop to use more space
          px: { xs: 1, sm: 2, md: 1 },
          py: { xs: 1, sm: 2, md: 1 },
          // Ensure full width coverage
          minWidth: 0,
          backgroundColor: 'background.default',
          position: 'relative',
        }}
      >
        {children}
      </Box>
      
      {/* Notification Permission Dialog */}
      <NotificationPermission
        open={notificationDialogOpen}
        onClose={() => setNotificationDialogOpen(false)}
      />
    </Box>
  );
};

export default AppLayout;

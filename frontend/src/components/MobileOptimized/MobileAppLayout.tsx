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
  BottomNavigation,
  BottomNavigationAction,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  SwipeableDrawer,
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
  Schedule,
  BarChart,
  History,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useMobileDetection } from '../../hooks/useMobileDetection';
import NotificationBell from '../NotificationBell/NotificationBell';
import './MobileAppLayout.css';

const drawerWidth = 280;

interface MobileAppLayoutProps {
  children: React.ReactNode;
}

const MobileAppLayout: React.FC<MobileAppLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const mobileDetection = useMobileDetection();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [bottomNavValue, setBottomNavValue] = useState(0);
  const [speedDialOpen, setSpeedDialOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleProfileMenuClose();
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    setMobileOpen(false);
    handleProfileMenuClose();
  };

  const handleBottomNavChange = (_event: React.SyntheticEvent, newValue: number) => {
    setBottomNavValue(newValue);
    const paths = ['/checkin', '/my-records', '/dashboard', '/reports'];
    if (paths[newValue]) {
      navigate(paths[newValue]);
    }
  };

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

  const getBottomNavItems = () => {
    const items = [
      { label: 'Check-in', icon: <CheckCircle />, path: '/checkin' },
      { label: 'Lịch sử', icon: <History />, path: '/my-records' },
    ];

    if (user?.role === 'manager' || user?.role === 'admin') {
      items.push(
        { label: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
        { label: 'Báo cáo', icon: <BarChart />, path: '/reports' },
      );
    }

    return items;
  };

  const getSpeedDialActions = () => {
    const actions = [
      {
        icon: <CheckCircle />,
        name: 'Check-in',
        onClick: () => navigate('/checkin'),
      },
    ];

    if (user?.role === 'employee' || user?.role === 'admin') {
      actions.push({
        icon: <Schedule />,
        name: 'Xin phép nghỉ',
        onClick: () => navigate('/leave-requests'),
      });
    }

    if (user?.role === 'manager') {
      actions.push({
        icon: <CheckCircle />,
        name: 'Duyệt đơn',
        onClick: () => navigate('/leave-approval'),
      });
    }

    return actions;
  };

  const drawer = (
    <Box>
      <Box className="mobile-drawer-header">
        <Avatar className="mobile-drawer-avatar">
          {user?.fullName?.charAt(0).toUpperCase()}
        </Avatar>
        <Typography variant="h6" className="mobile-drawer-name">
          {user?.fullName}
        </Typography>
        <Typography variant="body2" className="mobile-drawer-role">
          {user?.role}
        </Typography>
      </Box>
      <Divider />
      <List>
        {getMenuItems().map((item) => (
          <ListItem
            key={item.path}
            component="div"
            onClick={() => handleNavigation(item.path)}
            className={`mobile-menu-item ${location.pathname === item.path ? 'active' : ''}`}
            sx={{ cursor: 'pointer' }}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
      </List>
      <Divider />
      <List>
        <ListItem component="div" onClick={handleLogout} className="mobile-menu-item" sx={{ cursor: 'pointer' }}>
          <ListItemIcon>
            <Logout />
          </ListItemIcon>
          <ListItemText primary="Đăng xuất" />
        </ListItem>
      </List>
    </Box>
  );

  const bottomNavItems = getBottomNavItems();

  return (
    <Box className="mobile-app-layout">
      {/* Top App Bar */}
      <AppBar
        position="fixed"
        className="mobile-app-bar"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
        }}
      >
        <Toolbar className="mobile-toolbar">
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" className="mobile-app-title">
            SolarEV Check-in
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <NotificationBell />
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

      {/* Profile Menu */}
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
        className="mobile-profile-menu"
      >
        <MenuItem onClick={handleProfileMenuClose}>
          <Avatar sx={{ width: 24, height: 24, mr: 1 }}>
            {user?.fullName?.charAt(0).toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="body2" fontWeight="bold">
              {user?.fullName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {user?.role}
            </Typography>
          </Box>
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => handleNavigation('/profile')}>
          <AccountCircle sx={{ mr: 1 }} />
          Hồ sơ
        </MenuItem>
        <MenuItem onClick={() => handleNavigation('/settings')}>
          <Settings sx={{ mr: 1 }} />
          Cài đặt
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout}>
          <Logout sx={{ mr: 1 }} />
          Đăng xuất
        </MenuItem>
      </Menu>

      {/* Side Drawer */}
      <SwipeableDrawer
        variant="temporary"
        anchor="left"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        onOpen={handleDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile.
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
        }}
        className="mobile-drawer"
      >
        {drawer}
      </SwipeableDrawer>

      {/* Desktop Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
        }}
        open
        className="desktop-drawer"
      >
        {drawer}
      </Drawer>

      {/* Main Content */}
      <Box
        component="main"
        className="mobile-main-content"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${drawerWidth}px)` },
        }}
      >
        <Toolbar />
        {children}
      </Box>

      {/* Bottom Navigation (Mobile only) */}
      {mobileDetection.isMobile && (
        <BottomNavigation
          value={bottomNavValue}
          onChange={handleBottomNavChange}
          className="mobile-bottom-nav"
          showLabels
        >
          {bottomNavItems.map((item) => (
            <BottomNavigationAction
              key={item.path}
              label={item.label}
              icon={item.icon}
              className={location.pathname === item.path ? 'active' : ''}
            />
          ))}
        </BottomNavigation>
      )}

      {/* Speed Dial (Mobile only) */}
      {mobileDetection.isMobile && (
        <SpeedDial
          ariaLabel="Quick actions"
          sx={{ position: 'fixed', bottom: 80, right: 16 }}
          icon={<SpeedDialIcon />}
          onClose={() => setSpeedDialOpen(false)}
          onOpen={() => setSpeedDialOpen(true)}
          open={speedDialOpen}
          className="mobile-speed-dial"
        >
          {getSpeedDialActions().map((action) => (
            <SpeedDialAction
              key={action.name}
              icon={action.icon}
              tooltipTitle={action.name}
              onClick={action.onClick}
            />
          ))}
        </SpeedDial>
      )}
    </Box>
  );
};

export default MobileAppLayout;

import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Avatar,
  IconButton,
  Tooltip,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  People as PeopleIcon,
  Work as WorkIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingUpIcon,
  Visibility as VisibilityIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { managerAPI } from '../../services/api';
import './ManagerDashboardPage.css';

interface DashboardStats {
  totalUsers: number;
  totalProjects: number;
  todayCheckins: number;
  todayCheckouts: number;
  activeUsers: number;
}

interface DepartmentStat {
  _id: string;
  count: number;
}

interface RecentActivity {
  _id: string;
  checkinTime: string;
  status: string;
  checkinNote?: string;
  isLateCheckin?: boolean;
  userId: {
    fullName: string;
    employeeId: string;
  };
  projectId: {
    name: string;
  };
}

const ManagerDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [departmentStats, setDepartmentStats] = useState<DepartmentStat[]>([]);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await managerAPI.getDashboard();
      const data = response.data.data;
      
      setStats(data.stats);
      setDepartmentStats(data.departmentStats);
      setRecentActivities(data.recentActivities);
    } catch (err: any) {
      console.error('Error fetching dashboard data:', err);
      setError(err.response?.data?.message || 'Lỗi khi tải dữ liệu dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'checked-in': return 'success';
      case 'checked-out': return 'info';
      case 'late': return 'warning';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'checked-in': return 'Đã check-in';
      case 'checked-out': return 'Đã check-out';
      case 'late': return 'Trễ';
      default: return status;
    }
  };

  const formatTime = (timeString: string) => {
    return new Date(timeString).toLocaleString('vi-VN');
  };

  if (loading) {
    return (
      <Box className="manager-dashboard-container">
        <Box display="flex" justifyContent="center" alignItems="center" height="100%">
          <CircularProgress />
        </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Box className="manager-dashboard-container">
        <Alert severity="error" action={
          <IconButton color="inherit" size="small" onClick={fetchDashboardData}>
            <RefreshIcon />
          </IconButton>
        }>
          {error}
        </Alert>
      </Box>
    );
  }

  return (
    <Box className="manager-dashboard-container">
      {/* Header */}
      <Box className="manager-dashboard-header">
        <Typography variant="h4" component="h1" gutterBottom>
          Dashboard Quản Lý
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Tổng quan hệ thống chấm công SolarEV
        </Typography>
        <IconButton onClick={fetchDashboardData} color="primary">
          <RefreshIcon />
        </IconButton>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} className="manager-stats-grid">
        <Grid item xs={12} sm={6} md={2.4}>
          <Card className="manager-stat-card">
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar className="manager-stat-avatar" sx={{ bgcolor: 'primary.main' }}>
                  <PeopleIcon />
                </Avatar>
                <Box ml={2}>
                  <Typography variant="h4" component="div">
                    {stats?.totalUsers || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Tổng nhân viên
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card className="manager-stat-card">
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar className="manager-stat-avatar" sx={{ bgcolor: 'success.main' }}>
                  <WorkIcon />
                </Avatar>
                <Box ml={2}>
                  <Typography variant="h4" component="div">
                    {stats?.totalProjects || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Tổng dự án
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card className="manager-stat-card">
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar className="manager-stat-avatar" sx={{ bgcolor: 'info.main' }}>
                  <CheckCircleIcon />
                </Avatar>
                <Box ml={2}>
                  <Typography variant="h4" component="div">
                    {stats?.todayCheckins || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Check-in hôm nay
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card className="manager-stat-card">
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar className="manager-stat-avatar" sx={{ bgcolor: 'warning.main' }}>
                  <ScheduleIcon />
                </Avatar>
                <Box ml={2}>
                  <Typography variant="h4" component="div">
                    {stats?.todayCheckouts || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Check-out hôm nay
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card className="manager-stat-card">
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar className="manager-stat-avatar" sx={{ bgcolor: 'secondary.main' }}>
                  <TrendingUpIcon />
                </Avatar>
                <Box ml={2}>
                  <Typography variant="h4" component="div">
                    {stats?.activeUsers || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Đang làm việc
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Content Grid */}
      <Grid container spacing={3} className="manager-content-grid">
        {/* Department Stats */}
        <Grid item xs={12} md={6}>
          <Paper className="manager-section-paper">
            <Typography variant="h6" gutterBottom>
              Thống kê theo phòng ban
            </Typography>
            <Box className="manager-department-stats">
              {departmentStats.map((dept) => (
                <Box key={dept._id} className="manager-department-item">
                  <Typography variant="body1" className="manager-department-name">
                    {dept._id === 'office' ? 'Văn phòng' : 
                     dept._id === 'technical' ? 'Kỹ thuật' : 
                     dept._id === 'management' ? 'Quản lý' : dept._id}
                  </Typography>
                  <Chip 
                    label={dept.count} 
                    color="primary" 
                    size="small"
                    className="manager-department-count"
                  />
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Recent Activities */}
        <Grid item xs={12} md={6}>
          <Paper className="manager-section-paper">
            <Typography variant="h6" gutterBottom>
              Hoạt động gần đây
            </Typography>
            <TableContainer className="manager-activities-table">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Nhân viên</TableCell>
                    <TableCell>Dự án</TableCell>
                    <TableCell>Thời gian</TableCell>
                    <TableCell>Trạng thái</TableCell>
                    <TableCell>Ghi chú</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentActivities.map((activity) => (
                    <TableRow key={activity._id}>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {activity.userId.fullName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {activity.userId.employeeId}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {activity.projectId?.name || 'N/A'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {formatTime(activity.checkinTime)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getStatusText(activity.status)}
                          color={getStatusColor(activity.status) as any}
                          size="small"
                        />
                        {activity.isLateCheckin && (
                          <Chip
                            label="Trễ"
                            color="warning"
                            size="small"
                            sx={{ ml: 1 }}
                          />
                        )}
                      </TableCell>
                      <TableCell>
                        {activity.checkinNote ? (
                          <Typography variant="caption" color="text.secondary">
                            {activity.checkinNote}
                          </Typography>
                        ) : (
                          <Typography variant="caption" color="text.disabled">
                            Không có
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Info Alert */}
      <Alert severity="info" className="manager-info-alert">
        <Typography variant="body2">
          <strong>Quyền Manager:</strong> Bạn có thể xem tất cả thông tin nhưng không thể thao tác chỉnh sửa. 
          Manager không cần check-in/out vì là vai trò quản lý. 
          Trong tương lai sẽ có thêm quyền duyệt lý do, duyệt phép, v.v.
        </Typography>
      </Alert>
    </Box>
  );
};

export default ManagerDashboardPage;

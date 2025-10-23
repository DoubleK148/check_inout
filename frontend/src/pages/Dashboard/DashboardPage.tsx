import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Avatar,
  CircularProgress,
  Alert,
  Button,
  IconButton,
} from '@mui/material';
import {
  People,
  LocationOn,
  CheckCircle,
  Schedule,
  Refresh,
} from '@mui/icons-material';
import { usersAPI, attendanceAPI } from '../../services/api';
import { format } from 'date-fns';
import './DashboardPage.css';

interface DashboardStats {
  totalUsers: number;
  totalProjects: number;
  todayCheckIns: number;
  activeUsers: number;
  completedUsers: number;
}

interface RecentAttendance {
  _id: string;
  checkinTime: string;
  checkoutTime?: string;
  status: string;
  userId: {
    _id: string;
    fullName: string;
    employeeId: string;
  };
  projectId: {
    _id: string;
    projectName: string;
    projectId: string;
  };
  workDuration?: number;
  isLateCheckin: boolean;
  isEarlyCheckout: boolean;
}

const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentAttendance, setRecentAttendance] = useState<RecentAttendance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Get today's date range
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);
      
      const [statsResponse, attendanceResponse] = await Promise.all([
        usersAPI.getDashboardStats(),
        attendanceAPI.getAllRecords({ 
          limit: 50, 
          page: 1,
          startDate: startOfDay.toISOString(),
          endDate: endOfDay.toISOString()
        })
      ]);

      setStats(statsResponse.data.dashboard);
      setRecentAttendance(attendanceResponse.data.attendances);
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Không thể tải dữ liệu dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'checked_in':
        return 'warning';
      case 'checked_out':
        return 'success';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'checked_in':
        return 'Đang làm việc';
      case 'checked_out':
        return 'Đã hoàn thành';
      default:
        return status;
    }
  };

  const StatCard: React.FC<{
    title: string;
    value: number;
    icon: React.ReactNode;
    color: string;
  }> = ({ title, value, icon, color }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography color="textSecondary" gutterBottom variant="h6">
              {title}
            </Typography>
            <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color }}>
              {value}
            </Typography>
          </Box>
          <Avatar sx={{ backgroundColor: color, width: 56, height: 56 }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  if (isLoading) {
    return (
      <Box className="dashboard-container">
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
          <CircularProgress />
        </Box>
      </Box>
    );
  }

  return (
    <Box className="dashboard-container">
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Dashboard
        </Typography>
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={loadDashboardData}
          disabled={isLoading}
        >
          Làm mới
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Statistics Cards */}
      {stats && (
        <Box className="dashboard-stats-grid">
          <StatCard
            title="Tổng nhân viên"
            value={stats.totalUsers}
            icon={<People />}
            color="#1976d2"
          />
          <StatCard
            title="Công trình"
            value={stats.totalProjects}
            icon={<LocationOn />}
            color="#388e3c"
          />
          <StatCard
            title="Check-in hôm nay"
            value={stats.todayCheckIns}
            icon={<CheckCircle />}
            color="#f57c00"
          />
          <StatCard
            title="Đang làm việc"
            value={stats.activeUsers}
            icon={<Schedule />}
            color="#7b1fa2"
          />
        </Box>
      )}

      {/* Content Grid */}
      <Box className="dashboard-content-grid">
        {/* Recent Attendance */}
        <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6" component="h2">
              Chấm công hôm nay
            </Typography>
            <IconButton onClick={loadDashboardData} disabled={isLoading}>
              <Refresh />
            </IconButton>
          </Box>

          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Nhân viên</TableCell>
                  <TableCell>Công trình</TableCell>
                  <TableCell>Check-in</TableCell>
                  <TableCell>Check-out</TableCell>
                  <TableCell>Thời gian làm việc</TableCell>
                  <TableCell>Trạng thái</TableCell>
                  <TableCell>Ghi chú</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentAttendance.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      <Typography variant="body2" color="text.secondary">
                        Chưa có nhân viên nào chấm công hôm nay
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  recentAttendance.map((attendance) => (
                    <TableRow key={attendance._id}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar sx={{ width: 32, height: 32 }}>
                            {attendance.userId.fullName.charAt(0).toUpperCase()}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight="medium">
                              {attendance.userId.fullName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {attendance.userId.employeeId}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {attendance.projectId.projectName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {attendance.projectId.projectId}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">
                            {format(new Date(attendance.checkinTime), 'HH:mm')}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {format(new Date(attendance.checkinTime), 'dd/MM/yyyy')}
                          </Typography>
                          {attendance.isLateCheckin && (
                            <Chip label="Trễ" color="warning" size="small" sx={{ ml: 1 }} />
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        {attendance.checkoutTime ? (
                          <Box>
                            <Typography variant="body2">
                              {format(new Date(attendance.checkoutTime), 'HH:mm')}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {format(new Date(attendance.checkoutTime), 'dd/MM/yyyy')}
                            </Typography>
                            {attendance.isEarlyCheckout && (
                              <Chip label="Sớm" color="info" size="small" sx={{ ml: 1 }} />
                            )}
                          </Box>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            Chưa check-out
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        {attendance.workDuration ? (
                          <Typography variant="body2">
                            {attendance.workDuration.toFixed(1)}h
                          </Typography>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            -
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getStatusText(attendance.status)}
                          color={getStatusColor(attendance.status) as 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          {attendance.isLateCheckin && (
                            <Chip label="Trễ giờ" color="warning" size="small" />
                          )}
                          {attendance.isEarlyCheckout && (
                            <Chip label="Về sớm" color="info" size="small" />
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
        </Card>

        {/* Right Column - Quick Actions & Info */}
        <Box className="dashboard-right-column">
          <Card>
            <CardContent>
              <Typography variant="h6" component="h2" gutterBottom>
                Thông tin nhanh
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CheckCircle color="success" />
                  <Typography variant="body2">
                    Hệ thống hoạt động bình thường
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Schedule color="primary" />
                  <Typography variant="body2">
                    Giờ làm việc: 8:00 - 17:00
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LocationOn color="secondary" />
                  <Typography variant="body2">
                    {stats?.totalProjects || 0} công trình đang hoạt động
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardPage;

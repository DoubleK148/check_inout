import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Tabs,
  Tab,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Avatar,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, subMonths } from 'date-fns';
import { vi } from 'date-fns/locale';
import { usersAPI, attendanceAPI, leaveRequestAPI } from '../../services/api';
import './ReportsPage.css';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`reports-tabpanel-${index}`}
      aria-labelledby={`reports-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface OverviewStats {
  totalEmployees: number;
  totalWorkHours: number;
  averageWorkHours: number;
  onTimePercentage: number;
  latePercentage: number;
  leaveDays: {
    sick: number;
    personal: number;
    vacation: number;
    emergency: number;
    other: number;
  };
}

interface EmployeeStats {
  _id: string;
  fullName: string;
  employeeId: string;
  totalWorkHours: number;
  lateCount: number;
  leaveDays: number;
  onTimePercentage: number;
}

const ReportsPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [timeRange, setTimeRange] = useState('month');
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [overviewStats, setOverviewStats] = useState<OverviewStats | null>(null);
  const [employeeStats, setEmployeeStats] = useState<EmployeeStats[]>([]);
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [leaveData, setLeaveData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const loadOverviewData = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const startDate = timeRange === 'week' 
        ? startOfWeek(selectedMonth, { weekStartsOn: 1 })
        : startOfMonth(selectedMonth);
      const endDate = timeRange === 'week'
        ? endOfWeek(selectedMonth, { weekStartsOn: 1 })
        : endOfMonth(selectedMonth);

      const [attendanceResponse, leaveResponse, usersResponse] = await Promise.all([
        attendanceAPI.getAllRecords({
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          limit: 1000
        }),
        leaveRequestAPI.getAllLeaveRequests({
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          status: 'approved'
        }),
        usersAPI.getUsers()
      ]);

      const attendances = attendanceResponse.data.attendances || [];
      const leaves = leaveResponse.data.data || [];
      const users = usersResponse.data.users || [];

      // Calculate overview stats
      const totalWorkHours = attendances.reduce((sum: number, att: any) => sum + (att.workDuration || 0), 0);
      const totalEmployees = users.filter((user: any) => user.role !== 'manager').length;
      const averageWorkHours = totalEmployees > 0 ? totalWorkHours / totalEmployees : 0;

      // Calculate on-time percentage
      const onTimeCount = attendances.filter((att: any) => {
        if (!att.checkinTime) return false;
        const checkinHour = new Date(att.checkinTime).getHours();
        return checkinHour <= 8; // 8 AM is considered on time
      }).length;
      const onTimePercentage = attendances.length > 0 ? (onTimeCount / attendances.length) * 100 : 0;
      const latePercentage = 100 - onTimePercentage;

      // Calculate leave days by type
      const leaveDays = {
        sick: leaves.filter((leave: any) => leave.leaveType === 'sick').reduce((sum: number, leave: any) => sum + leave.totalDays, 0),
        personal: leaves.filter((leave: any) => leave.leaveType === 'personal').reduce((sum: number, leave: any) => sum + leave.totalDays, 0),
        vacation: leaves.filter((leave: any) => leave.leaveType === 'vacation').reduce((sum: number, leave: any) => sum + leave.totalDays, 0),
        emergency: leaves.filter((leave: any) => leave.leaveType === 'emergency').reduce((sum: number, leave: any) => sum + leave.totalDays, 0),
        other: leaves.filter((leave: any) => leave.leaveType === 'other').reduce((sum: number, leave: any) => sum + leave.totalDays, 0),
      };

      setOverviewStats({
        totalEmployees,
        totalWorkHours,
        averageWorkHours,
        onTimePercentage,
        latePercentage,
        leaveDays
      });

      // Prepare chart data
      const dailyData = [];
      const currentDate = new Date(startDate);
      while (currentDate <= endDate) {
        const dayAttendances = attendances.filter((att: any) => {
          const attDate = new Date(att.date);
          return attDate.toDateString() === currentDate.toDateString();
        });
        
        dailyData.push({
          date: format(currentDate, 'dd/MM', { locale: vi }),
          workHours: dayAttendances.reduce((sum: number, att: any) => sum + (att.workDuration || 0), 0),
          employees: dayAttendances.length,
          onTime: dayAttendances.filter((att: any) => {
            if (!att.checkinTime) return false;
            const checkinHour = new Date(att.checkinTime).getHours();
            return checkinHour <= 8;
          }).length
        });
        
        currentDate.setDate(currentDate.getDate() + 1);
      }

      setAttendanceData(dailyData);

      // Prepare leave chart data
      const leaveChartData = [
        { name: 'Nghỉ ốm', value: leaveDays.sick, color: '#ff6b6b' },
        { name: 'Nghỉ phép cá nhân', value: leaveDays.personal, color: '#4ecdc4' },
        { name: 'Nghỉ phép năm', value: leaveDays.vacation, color: '#45b7d1' },
        { name: 'Nghỉ khẩn cấp', value: leaveDays.emergency, color: '#f9ca24' },
        { name: 'Nghỉ khác', value: leaveDays.other, color: '#6c5ce7' },
      ].filter(item => item.value > 0);

      setLeaveData(leaveChartData);

    } catch (err: any) {
      console.error('Load overview data error:', err);
      setError(err.response?.data?.message || 'Lỗi khi tải dữ liệu báo cáo');
    } finally {
      setIsLoading(false);
    }
  };

  const loadEmployeeData = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const startDate = timeRange === 'week' 
        ? startOfWeek(selectedMonth, { weekStartsOn: 1 })
        : startOfMonth(selectedMonth);
      const endDate = timeRange === 'week'
        ? endOfWeek(selectedMonth, { weekStartsOn: 1 })
        : endOfMonth(selectedMonth);

      const [attendanceResponse, leaveResponse, usersResponse] = await Promise.all([
        attendanceAPI.getAllRecords({
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          limit: 1000
        }),
        leaveRequestAPI.getAllLeaveRequests({
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          status: 'approved'
        }),
        usersAPI.getUsers()
      ]);

      const attendances = attendanceResponse.data.attendances || [];
      const leaves = leaveResponse.data.data || [];
      const users = usersResponse.data.users.filter((user: any) => user.role !== 'manager') || [];

      // Calculate employee stats
      const employeeStatsData = users.map((user: any) => {
        const userAttendances = attendances.filter((att: any) => att.userId._id === user._id);
        const userLeaves = leaves.filter((leave: any) => leave.userId._id === user._id);
        
        const totalWorkHours = userAttendances.reduce((sum: number, att: any) => sum + (att.workDuration || 0), 0);
        const lateCount = userAttendances.filter((att: any) => {
          if (!att.checkinTime) return false;
          const checkinHour = new Date(att.checkinTime).getHours();
          return checkinHour > 8;
        }).length;
        const leaveDays = userLeaves.reduce((sum: number, leave: any) => sum + leave.totalDays, 0);
        const onTimeCount = userAttendances.filter((att: any) => {
          if (!att.checkinTime) return false;
          const checkinHour = new Date(att.checkinTime).getHours();
          return checkinHour <= 8;
        }).length;
        const onTimePercentage = userAttendances.length > 0 ? (onTimeCount / userAttendances.length) * 100 : 0;

        return {
          _id: user._id,
          fullName: user.fullName,
          employeeId: user.employeeId,
          totalWorkHours,
          lateCount,
          leaveDays,
          onTimePercentage
        };
      });

      setEmployeeStats(employeeStatsData);

    } catch (err: any) {
      console.error('Load employee data error:', err);
      setError(err.response?.data?.message || 'Lỗi khi tải dữ liệu nhân viên');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (tabValue === 0) {
      loadOverviewData();
    } else {
      loadEmployeeData();
    }
  }, [tabValue, timeRange, selectedMonth]);

  const handleTimeRangeChange = (event: any) => {
    setTimeRange(event.target.value);
  };

  const handleMonthChange = (event: any) => {
    const selectedValue = event.target.value;
    // Parse the MM/yyyy string back to Date
    const [month, year] = selectedValue.split('/');
    const date = new Date(parseInt(year), parseInt(month) - 1, 1);
    setSelectedMonth(date);
  };


  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        📊 Báo Cáo & Thống Kê
      </Typography>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, sm: 4 }}>
              <FormControl fullWidth>
                <InputLabel>Khoảng thời gian</InputLabel>
                <Select value={timeRange} onChange={handleTimeRangeChange}>
                  <MenuItem value="week">Tuần</MenuItem>
                  <MenuItem value="month">Tháng</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <FormControl fullWidth>
                <InputLabel>Chọn thời gian</InputLabel>
                <Select value={format(selectedMonth, 'MM/yyyy', { locale: vi })} onChange={handleMonthChange}>
                  {Array.from({ length: 12 }, (_, i) => {
                    const date = subMonths(new Date(), i);
                    return (
                      <MenuItem key={i} value={format(date, 'MM/yyyy', { locale: vi })}>
                        {format(date, 'MM/yyyy', { locale: vi })}
                      </MenuItem>
                    );
                  })}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Button
                variant="contained"
                onClick={() => {
                  if (tabValue === 0) loadOverviewData();
                  else loadEmployeeData();
                }}
                disabled={isLoading}
                fullWidth
              >
                {isLoading ? <CircularProgress size={20} /> : 'Làm mới'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="📈 Báo Cáo Tổng Quan" />
            <Tab label="👥 Báo Cáo Nhân Viên" />
          </Tabs>
        </Box>

        {/* Overview Tab */}
        <TabPanel value={tabValue} index={0}>
          {isLoading ? (
            <Box display="flex" justifyContent="center" p={4}>
              <CircularProgress />
            </Box>
          ) : overviewStats ? (
            <Grid container spacing={3}>
              {/* Stats Cards */}
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card>
                  <CardContent>
                    <Typography color="textSecondary" gutterBottom>
                      Tổng nhân viên
                    </Typography>
                    <Typography variant="h4">
                      {overviewStats.totalEmployees}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card>
                  <CardContent>
                    <Typography color="textSecondary" gutterBottom>
                      Tổng giờ làm việc
                    </Typography>
                    <Typography variant="h4">
                      {overviewStats.totalWorkHours.toFixed(1)}h
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card>
                  <CardContent>
                    <Typography color="textSecondary" gutterBottom>
                      Giờ làm việc TB
                    </Typography>
                    <Typography variant="h4">
                      {overviewStats.averageWorkHours.toFixed(1)}h
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card>
                  <CardContent>
                    <Typography color="textSecondary" gutterBottom>
                      Tỷ lệ đúng giờ
                    </Typography>
                    <Typography variant="h4" color="success.main">
                      {overviewStats.onTimePercentage.toFixed(1)}%
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* Charts */}
              <Grid size={{ xs: 12, md: 8 }}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Thống kê chấm công theo thời gian
                    </Typography>
                    <Bar
                      data={{
                        labels: attendanceData.map(item => item.date),
                        datasets: [
                          {
                            label: 'Giờ làm việc',
                            data: attendanceData.map(item => item.workHours),
                            backgroundColor: '#8884d8',
                          },
                          {
                            label: 'Số nhân viên',
                            data: attendanceData.map(item => item.employees),
                            backgroundColor: '#82ca9d',
                          }
                        ]
                      }}
                      options={{
                        responsive: true,
                        plugins: {
                          legend: {
                            position: 'top' as const,
                          },
                          title: {
                            display: false,
                          },
                        },
                        scales: {
                          y: {
                            beginAtZero: true,
                          },
                        },
                      }}
                    />
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Phân bố nghỉ phép
                    </Typography>
                    <Pie
                      data={{
                        labels: leaveData.map(item => item.name),
                        datasets: [
                          {
                            data: leaveData.map(item => item.value),
                            backgroundColor: leaveData.map(item => item.color),
                            borderWidth: 1,
                          }
                        ]
                      }}
                      options={{
                        responsive: true,
                        plugins: {
                          legend: {
                            position: 'bottom' as const,
                          },
                        },
                      }}
                    />
                  </CardContent>
                </Card>
              </Grid>

              {/* On-time vs Late Chart */}
              <Grid size={{ xs: 12 }}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Tỷ lệ đúng giờ vs Đi trễ
                    </Typography>
                    <Bar
                      data={{
                        labels: ['Đúng giờ', 'Đi trễ'],
                        datasets: [
                          {
                            data: [overviewStats.onTimePercentage, overviewStats.latePercentage],
                            backgroundColor: ['#4caf50', '#f44336'],
                            borderWidth: 1,
                          }
                        ]
                      }}
                      options={{
                        responsive: true,
                        plugins: {
                          legend: {
                            display: false,
                          },
                        },
                        scales: {
                          y: {
                            beginAtZero: true,
                            max: 100,
                          },
                        },
                      }}
                    />
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          ) : (
            <Typography>Không có dữ liệu</Typography>
          )}
        </TabPanel>

        {/* Employee Tab */}
        <TabPanel value={tabValue} index={1}>
          {isLoading ? (
            <Box display="flex" justifyContent="center" p={4}>
              <CircularProgress />
            </Box>
          ) : (
            <Grid container spacing={3}>
              {/* Complete Employee List */}
              <Grid size={{ xs: 12 }}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      👥 Danh sách nhân viên chi tiết
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Thống kê theo {timeRange === 'week' ? 'tuần' : 'tháng'} {format(selectedMonth, 'MM/yyyy', { locale: vi })}
                    </Typography>
                    <TableContainer component={Paper} variant="outlined">
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>Nhân viên</TableCell>
                            <TableCell align="center">Số giờ làm việc</TableCell>
                            <TableCell align="center">Số lần đi trễ</TableCell>
                            <TableCell align="center">Số ngày nghỉ phép</TableCell>
                            <TableCell align="center">Tỷ lệ đúng giờ</TableCell>
                            <TableCell align="center">Đánh giá</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {employeeStats.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={6} align="center">
                                <Typography variant="body2" color="text.secondary">
                                  Không có dữ liệu nhân viên
                                </Typography>
                              </TableCell>
                            </TableRow>
                          ) : (
                            employeeStats
                              .sort((a, b) => b.totalWorkHours - a.totalWorkHours)
                              .map((emp) => {
                                const getPerformanceRating = (emp: EmployeeStats) => {
                                  if (emp.onTimePercentage >= 90 && emp.lateCount <= 2) return { label: 'Xuất sắc', color: 'success' as const };
                                  if (emp.onTimePercentage >= 80 && emp.lateCount <= 5) return { label: 'Tốt', color: 'primary' as const };
                                  if (emp.onTimePercentage >= 70 && emp.lateCount <= 8) return { label: 'Khá', color: 'warning' as const };
                                  return { label: 'Cần cải thiện', color: 'error' as const };
                                };
                                
                                const performance = getPerformanceRating(emp);
                                
                                return (
                                  <TableRow key={emp._id} hover>
                                    <TableCell>
                                      <Box display="flex" alignItems="center">
                                        <Avatar sx={{ width: 40, height: 40, mr: 2 }}>
                                          {emp.fullName.charAt(0)}
                                        </Avatar>
                                        <Box>
                                          <Typography variant="body1" fontWeight="bold">
                                            {emp.fullName}
                                          </Typography>
                                          <Typography variant="body2" color="text.secondary">
                                            {emp.employeeId}
                                          </Typography>
                                        </Box>
                                      </Box>
                                    </TableCell>
                                    <TableCell align="center">
                                      <Chip 
                                        label={`${emp.totalWorkHours.toFixed(1)}h`} 
                                        color="success" 
                                        variant="outlined"
                                      />
                                    </TableCell>
                                    <TableCell align="center">
                                      <Chip 
                                        label={emp.lateCount} 
                                        color={emp.lateCount > 5 ? "error" : emp.lateCount > 2 ? "warning" : "success"}
                                        variant="outlined"
                                      />
                                    </TableCell>
                                    <TableCell align="center">
                                      <Chip 
                                        label={`${emp.leaveDays.toFixed(1)} ngày`} 
                                        color={emp.leaveDays > 5 ? "warning" : "info"}
                                        variant="outlined"
                                      />
                                    </TableCell>
                                    <TableCell align="center">
                                      <Chip 
                                        label={`${emp.onTimePercentage.toFixed(1)}%`} 
                                        color={emp.onTimePercentage >= 80 ? "success" : emp.onTimePercentage >= 60 ? "warning" : "error"}
                                        variant="outlined"
                                      />
                                    </TableCell>
                                    <TableCell align="center">
                                      <Chip 
                                        label={performance.label} 
                                        color={performance.color}
                                        size="small"
                                      />
                                    </TableCell>
                                  </TableRow>
                                );
                              })
                          )}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </TabPanel>
      </Card>
    </Box>
  );
};

export default ReportsPage;

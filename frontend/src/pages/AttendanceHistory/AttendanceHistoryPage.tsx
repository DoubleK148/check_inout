import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Button,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  CalendarToday,
  AccessTime,
  LocationOn,
  Download,
  Visibility,
  Refresh,
} from '@mui/icons-material';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, parseISO } from 'date-fns';
import { vi } from 'date-fns/locale';
import { attendanceAPI } from '../../services/api';
import './AttendanceHistoryPage.css';

interface AttendanceRecord {
  _id: string;
  date: string;
  checkinTime: string;
  checkoutTime?: string;
  checkinLocation: {
    coordinates: { lat: number; lng: number };
    address?: string;
  };
  checkoutLocation?: {
    coordinates: { lat: number; lng: number };
    address?: string;
  };
  checkinPhoto: string;
  checkoutPhoto?: string;
  checkinNote?: string;
  checkoutNote?: string;
  workDuration?: number;
  isLateCheckin: boolean;
  isEarlyCheckout: boolean;
  isWithinRadius: {
    checkin: boolean;
    checkout?: boolean;
  };
  status: 'checked_in' | 'checked_out' | 'missed' | 'on_leave';
  leaveType?: string;
  project: {
    _id: string;
    name: string;
    workingHours: {
      start: string;
      end: string;
    };
  };
}

interface PersonalStats {
  totalWorkDays: number;
  totalWorkHours: number;
  averageWorkHours: number;
  lateCount: number;
  earlyLeaveCount: number;
  onTimePercentage: number;
  totalLeaveDays: number;
  currentStreak: number;
  longestStreak: number;
}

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
      id={`attendance-tabpanel-${index}`}
      aria-labelledby={`attendance-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const AttendanceHistoryPage: React.FC = () => {
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [personalStats, setPersonalStats] = useState<PersonalStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date());
  const [timeRange, setTimeRange] = useState<'month' | 'week'>('month');
  const [tabValue, setTabValue] = useState(0);
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

  useEffect(() => {
    loadAttendanceHistory();
  }, [selectedMonth, timeRange]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadAttendanceHistory = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const startDate = timeRange === 'week' 
        ? startOfWeek(selectedMonth, { locale: vi })
        : startOfMonth(selectedMonth);
      
      const endDate = timeRange === 'week'
        ? endOfWeek(selectedMonth, { locale: vi })
        : endOfMonth(selectedMonth);

      const response = await attendanceAPI.getMyRecords({
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        limit: 100,
        page: 1
      });

      if (response.data.success) {
        setAttendanceRecords(response.data.data.records || []);
        calculatePersonalStats(response.data.data.records || []);
      } else {
        setError('Không thể tải lịch sử chấm công');
      }
    } catch (err) {
      console.error('Error loading attendance history:', err);
      setError('Có lỗi xảy ra khi tải dữ liệu');
    } finally {
      setIsLoading(false);
    }
  };

  const calculatePersonalStats = (records: AttendanceRecord[]) => {
    const stats: PersonalStats = {
      totalWorkDays: 0,
      totalWorkHours: 0,
      averageWorkHours: 0,
      lateCount: 0,
      earlyLeaveCount: 0,
      onTimePercentage: 0,
      totalLeaveDays: 0,
      currentStreak: 0,
      longestStreak: 0,
    };

    let currentStreak = 0;
    let maxStreak = 0;
    let onTimeCount = 0;

    records.forEach(record => {
      if (record.status === 'on_leave') {
        stats.totalLeaveDays += 1;
      } else if (record.status === 'checked_out') {
        stats.totalWorkDays += 1;
        stats.totalWorkHours += record.workDuration || 0;
        
        if (record.isLateCheckin) stats.lateCount += 1;
        if (record.isEarlyCheckout) stats.earlyLeaveCount += 1;
        if (!record.isLateCheckin) onTimeCount += 1;
        
        currentStreak += 1;
        maxStreak = Math.max(maxStreak, currentStreak);
      } else if (record.status === 'checked_in') {
        currentStreak = 0; // Reset streak if not completed
      }
    });

    stats.averageWorkHours = stats.totalWorkDays > 0 ? stats.totalWorkHours / stats.totalWorkDays : 0;
    stats.onTimePercentage = stats.totalWorkDays > 0 ? (onTimeCount / stats.totalWorkDays) * 100 : 0;
    stats.currentStreak = currentStreak;
    stats.longestStreak = maxStreak;

    setPersonalStats(stats);
  };

  const handleMonthChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedValue = event.target.value;
    const [month, year] = selectedValue.split('/');
    const date = new Date(parseInt(year), parseInt(month) - 1, 1);
    setSelectedMonth(date);
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleViewDetails = (record: AttendanceRecord) => {
    setSelectedRecord(record);
    setDetailDialogOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'checked_out': return 'success';
      case 'checked_in': return 'warning';
      case 'on_leave': return 'info';
      case 'missed': return 'error';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'checked_out': return 'Hoàn thành';
      case 'checked_in': return 'Đang làm việc';
      case 'on_leave': return 'Nghỉ phép';
      case 'missed': return 'Vắng mặt';
      default: return status;
    }
  };

  const exportToCSV = () => {
    const headers = ['Ngày', 'Giờ vào', 'Giờ ra', 'Thời gian làm việc', 'Trạng thái', 'Ghi chú'];
    const csvContent = [
      headers.join(','),
      ...attendanceRecords.map(record => [
        format(parseISO(record.date), 'dd/MM/yyyy'),
        record.checkinTime ? format(parseISO(record.checkinTime), 'HH:mm') : '',
        record.checkoutTime ? format(parseISO(record.checkoutTime), 'HH:mm') : '',
        record.workDuration ? `${record.workDuration.toFixed(1)}h` : '',
        getStatusText(record.status),
        `"${record.checkinNote || ''}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `lich_su_cham_cong_${format(selectedMonth, 'MM_yyyy')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          📅 Lịch Sử Chấm Công
        </Typography>
        <Box display="flex" gap={2}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={loadAttendanceHistory}
          >
            Làm mới
          </Button>
          <Button
            variant="contained"
            startIcon={<Download />}
            onClick={exportToCSV}
            disabled={attendanceRecords.length === 0}
          >
            Xuất CSV
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={3} alignItems="center">
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <FormControl fullWidth>
                <InputLabel>Khoảng thời gian</InputLabel>
                <Select
                  value={timeRange}
                  label="Khoảng thời gian"
                  onChange={(e) => setTimeRange(e.target.value as 'month' | 'week')}
                >
                  <MenuItem value="month">Theo tháng</MenuItem>
                  <MenuItem value="week">Theo tuần</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                label="Chọn thời gian"
                type="month"
                value={format(selectedMonth, 'yyyy-MM')}
                onChange={handleMonthChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Typography variant="body2" color="text.secondary">
                Hiển thị: {attendanceRecords.length} bản ghi
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="📊 Thống kê cá nhân" />
            <Tab label="📋 Lịch sử chi tiết" />
          </Tabs>
        </Box>

        {/* Personal Statistics Tab */}
        <TabPanel value={tabValue} index={0}>
          {personalStats && (
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card>
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={2}>
                      <CalendarToday color="primary" sx={{ mr: 1 }} />
                      <Typography variant="h6">Ngày làm việc</Typography>
                    </Box>
                    <Typography variant="h4" color="primary">
                      {personalStats.totalWorkDays}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      ngày
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card>
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={2}>
                      <AccessTime color="success" sx={{ mr: 1 }} />
                      <Typography variant="h6">Tổng giờ làm</Typography>
                    </Box>
                    <Typography variant="h4" color="success.main">
                      {personalStats.totalWorkHours.toFixed(1)}h
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      TB: {personalStats.averageWorkHours.toFixed(1)}h/ngày
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card>
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Typography variant="h6" color="warning.main">Đúng giờ</Typography>
                    </Box>
                    <Typography variant="h4" color="warning.main">
                      {personalStats.onTimePercentage.toFixed(1)}%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {personalStats.lateCount} lần đi trễ
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card>
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Typography variant="h6" color="info.main">Chuỗi ngày</Typography>
                    </Box>
                    <Typography variant="h4" color="info.main">
                      {personalStats.currentStreak}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Cao nhất: {personalStats.longestStreak} ngày
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </TabPanel>

        {/* Detailed History Tab */}
        <TabPanel value={tabValue} index={1}>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Ngày</TableCell>
                  <TableCell>Giờ vào</TableCell>
                  <TableCell>Giờ ra</TableCell>
                  <TableCell>Thời gian làm việc</TableCell>
                  <TableCell>Trạng thái</TableCell>
                  <TableCell>Ghi chú</TableCell>
                  <TableCell>Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {attendanceRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      <Typography variant="body2" color="text.secondary">
                        Không có dữ liệu chấm công
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  attendanceRecords
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((record) => (
                      <TableRow key={record._id} hover>
                        <TableCell>
                          <Typography variant="body2">
                            {format(parseISO(record.date), 'dd/MM/yyyy', { locale: vi })}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {record.project.name}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Box display="flex" alignItems="center">
                            <AccessTime sx={{ mr: 1, fontSize: 16 }} />
                            <Typography variant="body2">
                              {record.checkinTime 
                                ? format(parseISO(record.checkinTime), 'HH:mm')
                                : '-'
                              }
                            </Typography>
                            {record.isLateCheckin && (
                              <Chip label="Trễ" color="error" size="small" sx={{ ml: 1 }} />
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box display="flex" alignItems="center">
                            <AccessTime sx={{ mr: 1, fontSize: 16 }} />
                            <Typography variant="body2">
                              {record.checkoutTime 
                                ? format(parseISO(record.checkoutTime), 'HH:mm')
                                : '-'
                              }
                            </Typography>
                            {record.isEarlyCheckout && (
                              <Chip label="Sớm" color="warning" size="small" sx={{ ml: 1 }} />
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {record.workDuration 
                              ? `${record.workDuration.toFixed(1)}h`
                              : '-'
                            }
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={getStatusText(record.status)} 
                            color={getStatusColor(record.status) as 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                            {record.checkinNote || '-'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Tooltip title="Xem chi tiết">
                            <IconButton 
                              size="small" 
                              onClick={() => handleViewDetails(record)}
                            >
                              <Visibility />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
      </Card>

      {/* Detail Dialog */}
      <Dialog 
        open={detailDialogOpen} 
        onClose={() => setDetailDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Chi tiết chấm công - {selectedRecord && format(parseISO(selectedRecord.date), 'dd/MM/yyyy')}
        </DialogTitle>
        <DialogContent>
          {selectedRecord && (
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="h6" gutterBottom>Thông tin Check-in</Typography>
                <Box display="flex" alignItems="center" mb={1}>
                  <AccessTime sx={{ mr: 1 }} />
                  <Typography>
                    {format(parseISO(selectedRecord.checkinTime), 'HH:mm:ss - dd/MM/yyyy')}
                  </Typography>
                </Box>
                <Box display="flex" alignItems="center" mb={1}>
                  <LocationOn sx={{ mr: 1 }} />
                  <Typography variant="body2">
                    {selectedRecord.checkinLocation.address || 'Không có địa chỉ'}
                  </Typography>
                </Box>
                {selectedRecord.checkinNote && (
                  <Typography variant="body2" color="text.secondary">
                    Ghi chú: {selectedRecord.checkinNote}
                  </Typography>
                )}
              </Grid>
              
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="h6" gutterBottom>Thông tin Check-out</Typography>
                {selectedRecord.checkoutTime ? (
                  <>
                    <Box display="flex" alignItems="center" mb={1}>
                      <AccessTime sx={{ mr: 1 }} />
                      <Typography>
                        {format(parseISO(selectedRecord.checkoutTime), 'HH:mm:ss - dd/MM/yyyy')}
                      </Typography>
                    </Box>
                    <Box display="flex" alignItems="center" mb={1}>
                      <LocationOn sx={{ mr: 1 }} />
                      <Typography variant="body2">
                        {selectedRecord.checkoutLocation?.address || 'Không có địa chỉ'}
                      </Typography>
                    </Box>
                    {selectedRecord.checkoutNote && (
                      <Typography variant="body2" color="text.secondary">
                        Ghi chú: {selectedRecord.checkoutNote}
                      </Typography>
                    )}
                  </>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Chưa check-out
                  </Typography>
                )}
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Typography variant="h6" gutterBottom>Ảnh chấm công</Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="subtitle2" gutterBottom>Ảnh check-in</Typography>
                    <img 
                      src={selectedRecord.checkinPhoto} 
                      alt="Check-in photo"
                      style={{ width: '100%', maxWidth: 300, borderRadius: 8 }}
                    />
                  </Grid>
                  {selectedRecord.checkoutPhoto && (
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="subtitle2" gutterBottom>Ảnh check-out</Typography>
                      <img 
                        src={selectedRecord.checkoutPhoto} 
                        alt="Check-out photo"
                        style={{ width: '100%', maxWidth: 300, borderRadius: 8 }}
                      />
                    </Grid>
                  )}
                </Grid>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailDialogOpen(false)}>Đóng</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AttendanceHistoryPage;

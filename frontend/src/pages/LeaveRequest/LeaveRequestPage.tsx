import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Grid,
  Card,
  CardContent,
  Chip,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { vi } from 'date-fns/locale';
import { leaveRequestAPI } from '../../services/api';
import './LeaveRequestPage.css';

interface LeaveRequest {
  _id: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: string;
  isHalfDay: boolean;
  halfDayType?: string;
  createdAt: string;
  approvedAt?: string;
  rejectionReason?: string;
}

const LeaveRequestPage: React.FC = () => {
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState<LeaveRequest | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    leaveType: '',
    startDate: null as Date | null,
    endDate: null as Date | null,
    reason: '',
    isHalfDay: false,
    halfDayType: '',
    emergencyContact: {
      name: '',
      phone: '',
      relationship: ''
    },
    workHandover: ''
  });

  const leaveTypes = [
    { value: 'sick', label: 'Nghỉ ốm' },
    { value: 'personal', label: 'Nghỉ phép cá nhân' },
    { value: 'vacation', label: 'Nghỉ phép năm' },
    { value: 'emergency', label: 'Nghỉ khẩn cấp' },
    { value: 'other', label: 'Nghỉ khác' }
  ];

  const statusColors = {
    pending: 'warning',
    approved: 'success',
    rejected: 'error',
    cancelled: 'default'
  } as const;

  const statusLabels = {
    pending: 'Chờ duyệt',
    approved: 'Đã duyệt',
    rejected: 'Từ chối',
    cancelled: 'Đã hủy'
  };

  useEffect(() => {
    loadLeaveRequests();
  }, []);

  const loadLeaveRequests = async () => {
    try {
      setLoading(true);
      const response = await leaveRequestAPI.getMyLeaveRequests();
      setLeaveRequests(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi tải danh sách đơn xin phép');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      setError(null);

      const submitData = {
        ...formData,
        startDate: formData.startDate?.toISOString(),
        endDate: formData.endDate?.toISOString(),
        emergencyContact: formData.emergencyContact.name ? formData.emergencyContact : undefined,
        workHandover: formData.workHandover || undefined
      };

      if (editingRequest) {
        // Update existing request (if needed)
        console.log('Update not implemented yet');
      } else {
        await leaveRequestAPI.createLeaveRequest(submitData);
        setSuccess('Đơn xin phép đã được gửi thành công!');
      }

      setDialogOpen(false);
      resetForm();
      loadLeaveRequests();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi gửi đơn xin phép');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (requestId: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn hủy đơn xin phép này?')) return;

    try {
      await leaveRequestAPI.cancelLeaveRequest(requestId);
      setSuccess('Đơn xin phép đã được hủy');
      loadLeaveRequests();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi hủy đơn xin phép');
    }
  };

  const validateForm = () => {
    if (!formData.leaveType) {
      setError('Vui lòng chọn loại nghỉ phép');
      return false;
    }
    if (!formData.startDate) {
      setError('Vui lòng chọn ngày bắt đầu');
      return false;
    }
    if (!formData.endDate) {
      setError('Vui lòng chọn ngày kết thúc');
      return false;
    }
    if (formData.startDate > formData.endDate) {
      setError('Ngày bắt đầu không thể sau ngày kết thúc');
      return false;
    }
    if (!formData.reason.trim()) {
      setError('Vui lòng nhập lý do nghỉ phép');
      return false;
    }
    if (formData.isHalfDay && !formData.halfDayType) {
      setError('Vui lòng chọn loại nghỉ nửa ngày');
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setFormData({
      leaveType: '',
      startDate: null,
      endDate: null,
      reason: '',
      isHalfDay: false,
      halfDayType: '',
      emergencyContact: {
        name: '',
        phone: '',
        relationship: ''
      },
      workHandover: ''
    });
    setEditingRequest(null);
  };

  const openDialog = (request?: LeaveRequest) => {
    if (request) {
      setEditingRequest(request);
      setFormData({
        leaveType: request.leaveType,
        startDate: new Date(request.startDate),
        endDate: new Date(request.endDate),
        reason: request.reason,
        isHalfDay: request.isHalfDay,
        halfDayType: request.halfDayType || '',
        emergencyContact: {
          name: '',
          phone: '',
          relationship: ''
        },
        workHandover: ''
      });
    } else {
      resetForm();
    }
    setDialogOpen(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  if (loading) {
    return (
      <Box className="leave-request-container">
        <Box display="flex" justifyContent="center" alignItems="center" height="100%">
          <CircularProgress />
        </Box>
      </Box>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={vi}>
      <Box className="leave-request-container">
        {/* Header */}
        <Box className="leave-request-header">
          <Typography variant="h4" component="h1" gutterBottom>
            Đơn xin phép nghỉ
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Quản lý đơn xin phép nghỉ của bạn
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => openDialog()}
            sx={{ mt: 2 }}
          >
            Tạo đơn xin phép mới
          </Button>
        </Box>

        {/* Error/Success Messages */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess(null)}>
            {success}
          </Alert>
        )}

        {/* Leave Requests Table */}
        <Paper className="leave-request-table-container">
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Loại nghỉ</TableCell>
                  <TableCell>Thời gian</TableCell>
                  <TableCell>Số ngày</TableCell>
                  <TableCell>Lý do</TableCell>
                  <TableCell>Trạng thái</TableCell>
                  <TableCell>Ngày tạo</TableCell>
                  <TableCell>Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {leaveRequests.map((request) => (
                  <TableRow key={request._id}>
                    <TableCell>
                      {leaveTypes.find(t => t.value === request.leaveType)?.label}
                    </TableCell>
                    <TableCell>
                      {formatDate(request.startDate)} - {formatDate(request.endDate)}
                    </TableCell>
                    <TableCell>
                      {request.totalDays} {request.isHalfDay ? 'nửa ngày' : 'ngày'}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" noWrap>
                        {request.reason}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={statusLabels[request.status as keyof typeof statusLabels]}
                        color={statusColors[request.status as keyof typeof statusColors]}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {formatDate(request.createdAt)}
                    </TableCell>
                    <TableCell>
                      {request.status === 'pending' && (
                        <Tooltip title="Hủy đơn">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleCancel(request._id)}
                          >
                            <CancelIcon />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Create/Edit Dialog */}
        <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>
            {editingRequest ? 'Chỉnh sửa đơn xin phép' : 'Tạo đơn xin phép mới'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Loại nghỉ phép</InputLabel>
                  <Select
                    value={formData.leaveType}
                    onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
                    label="Loại nghỉ phép"
                  >
                    {leaveTypes.map((type) => (
                      <MenuItem key={type.value} value={type.value}>
                        {type.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Nghỉ nửa ngày</InputLabel>
                  <Select
                    value={formData.isHalfDay ? 'yes' : 'no'}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      isHalfDay: e.target.value === 'yes',
                      halfDayType: e.target.value === 'yes' ? formData.halfDayType : ''
                    })}
                    label="Nghỉ nửa ngày"
                  >
                    <MenuItem value="no">Cả ngày</MenuItem>
                    <MenuItem value="yes">Nửa ngày</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              {formData.isHalfDay && (
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Loại nghỉ nửa ngày</InputLabel>
                    <Select
                      value={formData.halfDayType}
                      onChange={(e) => setFormData({ ...formData, halfDayType: e.target.value })}
                      label="Loại nghỉ nửa ngày"
                    >
                      <MenuItem value="morning">Sáng</MenuItem>
                      <MenuItem value="afternoon">Chiều</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              )}

              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="Ngày bắt đầu"
                  value={formData.startDate}
                  onChange={(date) => setFormData({ ...formData, startDate: date })}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="Ngày kết thúc"
                  value={formData.endDate}
                  onChange={(date) => setFormData({ ...formData, endDate: date })}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Lý do nghỉ phép"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder="Mô tả chi tiết lý do nghỉ phép..."
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Bàn giao công việc (tùy chọn)"
                  value={formData.workHandover}
                  onChange={(e) => setFormData({ ...formData, workHandover: e.target.value })}
                  placeholder="Mô tả công việc cần bàn giao..."
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Hủy</Button>
            <Button
              onClick={handleSubmit}
              variant="contained"
              disabled={submitting}
            >
              {submitting ? <CircularProgress size={20} /> : 'Gửi đơn'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default LeaveRequestPage;





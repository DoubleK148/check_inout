import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Card,
  CardContent,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Visibility as ViewIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { leaveRequestAPI } from '../../services/api';
import './LeaveApprovalPage.css';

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
  userId: {
    _id: string;
    fullName: string;
    employeeId: string;
    department: string;
    position: string;
  };
  approvedBy?: {
    fullName: string;
    employeeId: string;
  };
}

const LeaveApprovalPage: React.FC = () => {
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Dialog states
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  
  // Filter states
  const [statusFilter, setStatusFilter] = useState('all');
  const [leaveTypeFilter, setLeaveTypeFilter] = useState('all');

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
      const response = await leaveRequestAPI.getAllLeaveRequests();
      setLeaveRequests(response.data.data);
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Lỗi khi tải danh sách đơn xin phép');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn duyệt đơn xin phép này?')) return;

    try {
      setProcessing(requestId);
      setError(null);
      
      await leaveRequestAPI.approveLeaveRequest(requestId);
      setSuccess('Đơn xin phép đã được duyệt thành công!');
      
      loadLeaveRequests();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Lỗi khi duyệt đơn xin phép');
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async () => {
    if (!selectedRequest || !rejectionReason.trim()) {
      setError('Vui lòng nhập lý do từ chối');
      return;
    }

    try {
      setProcessing(selectedRequest._id);
      setError(null);
      
      await leaveRequestAPI.rejectLeaveRequest(selectedRequest._id, {
        rejectionReason: rejectionReason.trim()
      });
      
      setSuccess('Đơn xin phép đã bị từ chối');
      setRejectDialogOpen(false);
      setRejectionReason('');
      setSelectedRequest(null);
      
      loadLeaveRequests();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Lỗi khi từ chối đơn xin phép');
    } finally {
      setProcessing(null);
    }
  };

  const openViewDialog = (request: LeaveRequest) => {
    setSelectedRequest(request);
    setViewDialogOpen(true);
  };

  const openRejectDialog = (request: LeaveRequest) => {
    setSelectedRequest(request);
    setRejectDialogOpen(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('vi-VN');
  };

  const filteredRequests = leaveRequests.filter(request => {
    const statusMatch = statusFilter === 'all' || request.status === statusFilter;
    const typeMatch = leaveTypeFilter === 'all' || request.leaveType === leaveTypeFilter;
    return statusMatch && typeMatch;
  });

  const pendingCount = leaveRequests.filter(r => r.status === 'pending').length;
  const approvedCount = leaveRequests.filter(r => r.status === 'approved').length;
  const rejectedCount = leaveRequests.filter(r => r.status === 'rejected').length;

  if (loading) {
    return (
      <Box className="leave-approval-container">
        <Box display="flex" justifyContent="center" alignItems="center" height="100%">
          <CircularProgress />
        </Box>
      </Box>
    );
  }

  return (
    <Box className="leave-approval-container">
      {/* Header */}
      <Box className="leave-approval-header">
        <Typography variant="h4" component="h1" gutterBottom>
          Duyệt đơn xin phép nghỉ
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Quản lý và duyệt đơn xin phép nghỉ của nhân viên
        </Typography>
        <Box sx={{ mt: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadLeaveRequests}
          >
            Làm mới
          </Button>
        </Box>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Chờ duyệt
              </Typography>
              <Typography variant="h4" color="warning.main">
                {pendingCount}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Đã duyệt
              </Typography>
              <Typography variant="h4" color="success.main">
                {approvedCount}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Từ chối
              </Typography>
              <Typography variant="h4" color="error.main">
                {rejectedCount}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, sm: 4 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Trạng thái</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                label="Trạng thái"
              >
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value="pending">Chờ duyệt</MenuItem>
                <MenuItem value="approved">Đã duyệt</MenuItem>
                <MenuItem value="rejected">Từ chối</MenuItem>
                <MenuItem value="cancelled">Đã hủy</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Loại nghỉ</InputLabel>
              <Select
                value={leaveTypeFilter}
                onChange={(e) => setLeaveTypeFilter(e.target.value)}
                label="Loại nghỉ"
              >
                <MenuItem value="all">Tất cả</MenuItem>
                {leaveTypes.map((type) => (
                  <MenuItem key={type.value} value={type.value}>
                    {type.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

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
      <Paper className="leave-approval-table-container">
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Nhân viên</TableCell>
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
              {filteredRequests.map((request) => (
                <TableRow key={request._id}>
                  <TableCell>
                    <Box>
                      <Typography variant="body2" fontWeight="medium">
                        {request.userId.fullName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {request.userId.employeeId} - {request.userId.department}
                      </Typography>
                    </Box>
                  </TableCell>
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
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Tooltip title="Xem chi tiết">
                        <IconButton
                          size="small"
                          onClick={() => openViewDialog(request)}
                        >
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                      
                      {request.status === 'pending' && (
                        <>
                          <Tooltip title="Duyệt">
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => handleApprove(request._id)}
                              disabled={processing === request._id}
                            >
                              {processing === request._id ? (
                                <CircularProgress size={16} />
                              ) : (
                                <ApproveIcon />
                              )}
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Từ chối">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => openRejectDialog(request)}
                              disabled={processing === request._id}
                            >
                              <RejectIcon />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* View Details Dialog */}
      <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Chi tiết đơn xin phép</DialogTitle>
        <DialogContent>
          {selectedRequest && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Nhân viên
                </Typography>
                <Typography variant="body1">
                  {selectedRequest.userId.fullName} ({selectedRequest.userId.employeeId})
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedRequest.userId.position} - {selectedRequest.userId.department}
                </Typography>
              </Grid>
              
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Loại nghỉ
                </Typography>
                <Typography variant="body1">
                  {leaveTypes.find(t => t.value === selectedRequest.leaveType)?.label}
                </Typography>
              </Grid>
              
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Thời gian
                </Typography>
                <Typography variant="body1">
                  {formatDate(selectedRequest.startDate)} - {formatDate(selectedRequest.endDate)}
                </Typography>
                {selectedRequest.isHalfDay && (
                  <Typography variant="body2" color="text.secondary">
                    Nửa ngày: {selectedRequest.halfDayType === 'morning' ? 'Sáng' : 'Chiều'}
                  </Typography>
                )}
              </Grid>
              
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Số ngày
                </Typography>
                <Typography variant="body1">
                  {selectedRequest.totalDays} {selectedRequest.isHalfDay ? 'nửa ngày' : 'ngày'}
                </Typography>
              </Grid>
              
              <Grid size={{ xs: 12 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Lý do
                </Typography>
                <Typography variant="body1">
                  {selectedRequest.reason}
                </Typography>
              </Grid>
              
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Trạng thái
                </Typography>
                <Chip
                  label={statusLabels[selectedRequest.status as keyof typeof statusLabels]}
                  color={statusColors[selectedRequest.status as keyof typeof statusColors]}
                  size="small"
                />
              </Grid>
              
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Ngày tạo
                </Typography>
                <Typography variant="body1">
                  {formatDateTime(selectedRequest.createdAt)}
                </Typography>
              </Grid>
              
              {selectedRequest.approvedAt && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Ngày duyệt
                  </Typography>
                  <Typography variant="body1">
                    {formatDateTime(selectedRequest.approvedAt)}
                  </Typography>
                </Grid>
              )}
              
              {selectedRequest.approvedBy && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Người duyệt
                  </Typography>
                  <Typography variant="body1">
                    {selectedRequest.approvedBy.fullName}
                  </Typography>
                </Grid>
              )}
              
              {selectedRequest.rejectionReason && (
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Lý do từ chối
                  </Typography>
                  <Typography variant="body1" color="error.main">
                    {selectedRequest.rejectionReason}
                  </Typography>
                </Grid>
              )}
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>Đóng</Button>
        </DialogActions>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onClose={() => setRejectDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Từ chối đơn xin phép</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Lý do từ chối"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Nhập lý do từ chối đơn xin phép..."
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialogOpen(false)}>Hủy</Button>
          <Button
            onClick={handleReject}
            variant="contained"
            color="error"
            disabled={!rejectionReason.trim() || processing === selectedRequest?._id}
          >
            {processing === selectedRequest?._id ? <CircularProgress size={20} /> : 'Từ chối'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LeaveApprovalPage;






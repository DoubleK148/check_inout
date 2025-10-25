import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  MoreVert as MoreVertIcon,
  Person as PersonIcon,
  AdminPanelSettings as AdminIcon,
  SupervisorAccount as ManagerIcon,
  Badge as EmployeeIcon,
} from '@mui/icons-material';
import { usersAPI } from '../../services/api';
import './UserManagementPage.css';

interface User {
  _id: string;
  email: string;
  fullName: string;
  position: string;
  department: string;
  role: string;
  employeeId: string;
  phoneNumber: string;
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
}

interface UserFormData {
  email: string;
  password: string;
  fullName: string;
  position: string;
  department: string;
  role: string;
  employeeId: string;
  phoneNumber: string;
  isActive: boolean;
}

const UserManagementPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<UserFormData>({
    email: '',
    password: '',
    fullName: '',
    position: '',
    department: '',
    role: 'employee',
    employeeId: '',
    phoneNumber: '',
    isActive: true,
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getUsers();
      console.log('Users API response:', response.data);
      setUsers(response.data.users || []);
    } catch (err) {
      setError('Không thể tải danh sách nhân viên');
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        email: user.email,
        password: '', // Don't pre-fill password
        fullName: user.fullName,
        position: user.position,
        department: user.department,
        role: user.role,
        employeeId: user.employeeId,
        phoneNumber: user.phoneNumber,
        isActive: user.isActive,
      });
    } else {
      setEditingUser(null);
      setFormData({
        email: '',
        password: '',
        fullName: '',
        position: '',
        department: '',
        role: 'employee',
        employeeId: '',
        phoneNumber: '',
        isActive: true,
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingUser(null);
    setFormData({
      email: '',
      password: '',
      fullName: '',
      position: '',
      department: '',
      role: 'employee',
      employeeId: '',
      phoneNumber: '',
      isActive: true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      console.log('Form data before submit:', formData);
      
      if (editingUser) {
        await usersAPI.updateUser(editingUser._id, formData as unknown as Record<string, unknown>);
      } else {
        await usersAPI.createUser(formData as unknown as Record<string, unknown>);
      }
      
      await fetchUsers();
      handleCloseDialog();
    } catch (err) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const handleDelete = async (userId: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa nhân viên này?')) {
      try {
        await usersAPI.deleteUser(userId);
        await fetchUsers();
      } catch (err) {
        setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Có lỗi xảy ra');
      }
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, user: User) => {
    setAnchorEl(event.currentTarget);
    setSelectedUser(user);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedUser(null);
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'error';
      case 'manager': return 'warning';
      case 'employee': return 'success';
      default: return 'default';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return <AdminIcon />;
      case 'manager': return <ManagerIcon />;
      case 'employee': return <EmployeeIcon />;
      default: return <PersonIcon />;
    }
  };

  const getRoleText = (role: string) => {
    switch (role) {
      case 'admin': return 'Quản trị viên';
      case 'manager': return 'Quản lý';
      case 'employee': return 'Nhân viên';
      default: return role;
    }
  };

  if (loading) {
    return (
      <Box className="user-management-container">
        <Box className="user-management-loading">
          <CircularProgress />
          <Typography variant="body1" className="user-management-loading-text">
            Đang tải danh sách nhân viên...
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="user-management-container">
      <Box className="user-management-header">
        <Box className="user-management-title-section">
          <Typography variant="h4" component="h1" className="user-management-title">
            Quản lý Nhân viên
          </Typography>
          <Typography variant="body1" className="user-management-subtitle">
            Quản lý thông tin và quyền hạn của nhân viên
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
          className="user-management-add-button"
        >
          Thêm nhân viên
        </Button>
      </Box>

      {error && (
        <Alert severity="error" onClose={() => setError(null)} className="user-management-error">
          {error}
        </Alert>
      )}

      <Box className="user-management-table-container">
        {users.length === 0 ? (
          <Box className="user-management-empty-state">
            <PersonIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              Chưa có nhân viên nào
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Hãy thêm nhân viên đầu tiên để bắt đầu
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog()}
            >
              Thêm nhân viên
            </Button>
          </Box>
        ) : (
          <TableContainer component={Paper} sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Nhân viên</TableCell>
                  <TableCell>Vai trò</TableCell>
                  <TableCell>Phòng ban</TableCell>
                  <TableCell>Trạng thái</TableCell>
                  <TableCell>Đăng nhập cuối</TableCell>
                  <TableCell align="right">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user._id}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: '50%',
                            backgroundColor: 'primary.main',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontWeight: 'bold',
                          }}
                        >
                          {user.fullName.charAt(0).toUpperCase()}
                        </Box>
                        <Box>
                          <Typography variant="subtitle2" fontWeight="bold">
                            {user.fullName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {user.email}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ID: {user.employeeId}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getRoleIcon(user.role)}
                        label={getRoleText(user.role)}
                        color={getRoleColor(user.role) as "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning"}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{user.department}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {user.position}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={user.isActive ? 'Hoạt động' : 'Không hoạt động'}
                        color={user.isActive ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {user.lastLogin ? (
                        <Typography variant="body2">
                          {new Date(user.lastLogin).toLocaleDateString('vi-VN')}
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Chưa đăng nhập
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        onClick={(e) => handleMenuOpen(e, user)}
                        size="small"
                      >
                        <MoreVertIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => {
          handleOpenDialog(selectedUser || undefined);
          handleMenuClose();
        }}>
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Chỉnh sửa</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => {
          if (selectedUser) {
            handleDelete(selectedUser._id);
          }
          handleMenuClose();
        }}>
          <ListItemIcon>
            <DeleteIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Xóa</ListItemText>
        </MenuItem>
      </Menu>

      {/* Add/Edit User Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingUser ? 'Chỉnh sửa nhân viên' : 'Thêm nhân viên mới'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Box className="user-management-form-grid">
              <Box className="user-management-form-row">
                <TextField
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  fullWidth
                  className="user-management-form-field"
                />
                <TextField
                  label="Mật khẩu"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required={!editingUser}
                  fullWidth
                  className="user-management-form-field"
                  helperText={editingUser ? "Để trống nếu không muốn thay đổi mật khẩu" : ""}
                />
              </Box>
              
              <Box className="user-management-form-row">
                <TextField
                  label="Họ và tên"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  required
                  fullWidth
                  className="user-management-form-field"
                />
                <TextField
                  label="Mã nhân viên"
                  value={formData.employeeId}
                  onChange={(e) => setFormData({ ...formData, employeeId: e.target.value.toUpperCase() })}
                  required
                  fullWidth
                  className="user-management-form-field"
                />
              </Box>

              <Box className="user-management-form-row">
                <TextField
                  label="Chức vụ"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  required
                  fullWidth
                  className="user-management-form-field"
                />
                <TextField
                  label="Số điện thoại"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  fullWidth
                  className="user-management-form-field"
                />
              </Box>

              <Box className="user-management-form-row">
                <TextField
                  select
                  label="Vai trò"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  required
                  fullWidth
                  className="user-management-form-field"
                >
                  <MenuItem value="employee">Nhân viên</MenuItem>
                  <MenuItem value="manager">Quản lý</MenuItem>
                  <MenuItem value="admin">Quản trị viên</MenuItem>
                </TextField>
                <TextField
                  select
                  label="Phòng ban"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  required
                  fullWidth
                  className="user-management-form-field"
                >
                  <MenuItem value="office">Văn phòng</MenuItem>
                  <MenuItem value="technical">Kỹ thuật</MenuItem>
                  <MenuItem value="management">Quản lý</MenuItem>
                </TextField>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>
              Hủy
            </Button>
            <Button type="submit" variant="contained" className="user-management-save-button">
              {editingUser ? 'Cập nhật' : 'Tạo mới'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default UserManagementPage;

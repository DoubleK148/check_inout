import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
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
  LocationOn as LocationIcon,
  MoreVert as MoreVertIcon,
  Business as BusinessIcon,
} from '@mui/icons-material';
import { projectsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import './ProjectManagementPage.css';

interface Project {
  _id: string;
  projectId: string;
  projectName: string;
  description?: string;
  location: {
    address: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  managerId: string;
  managerName?: string;
  allowedRadius: number;
  status: 'active' | 'inactive' | 'completed' | 'suspended';
  startDate: string;
  endDate?: string;
  workingHours: {
    start: string;
    end: string;
  };
  isOfficeProject: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ProjectFormData {
  projectId: string;
  projectName: string;
  description: string;
  address: string;
  lat: number;
  lng: number;
  managerId: string;
  allowedRadius: number;
  status: string;
  startDate: string;
  endDate: string;
  workingHours: {
    start: string;
    end: string;
  };
  isOfficeProject: boolean;
}

const ProjectManagementPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [formData, setFormData] = useState<ProjectFormData>({
    projectId: '',
    projectName: '',
    description: '',
    address: '',
    lat: 0,
    lng: 0,
    managerId: '',
    allowedRadius: 300,
    status: 'active',
    startDate: '',
    endDate: '',
    workingHours: {
      start: '08:00',
      end: '17:00',
    },
    isOfficeProject: false,
  });

  const { user } = useAuth();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await projectsAPI.getProjects();
      console.log('Projects API response:', response.data);
      setProjects(response.data.projects || []);
    } catch (err) {
      setError('Không thể tải danh sách công trình');
      console.error('Error fetching projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (project?: Project) => {
    if (project) {
      setEditingProject(project);
      setFormData({
        projectId: project.projectId,
        projectName: project.projectName,
        description: project.description || '',
        address: project.location.address,
        lat: project.location.coordinates.lat,
        lng: project.location.coordinates.lng,
        managerId: project.managerId,
        allowedRadius: project.allowedRadius,
        status: project.status,
        startDate: project.startDate.split('T')[0],
        endDate: project.endDate ? project.endDate.split('T')[0] : '',
        workingHours: project.workingHours,
        isOfficeProject: project.isOfficeProject,
      });
    } else {
      setEditingProject(null);
      setFormData({
        projectId: '',
        projectName: '',
        description: '',
        address: '',
        lat: 0,
        lng: 0,
        managerId: user?.id || '',
        allowedRadius: 300,
        status: 'active',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        workingHours: {
          start: '08:00',
          end: '17:00',
        },
        isOfficeProject: false,
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingProject(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      console.log('Form data before submit:', formData);
      
      const projectData = {
        projectId: formData.projectId,
        projectName: formData.projectName,
        description: formData.description,
        location: {
          address: formData.address,
          coordinates: {
            lat: formData.lat, // Latitude (vĩ độ) - should be 10.865...
            lng: formData.lng, // Longitude (kinh độ) - should be 106.727...
          },
        },
        managerId: formData.managerId,
        allowedRadius: formData.allowedRadius,
        status: formData.status,
        startDate: formData.startDate,
        endDate: formData.endDate || undefined,
        workingHours: formData.workingHours,
        isOfficeProject: formData.isOfficeProject,
      };

      if (editingProject) {
        await projectsAPI.updateProject(editingProject._id, projectData);
      } else {
        await projectsAPI.createProject(projectData);
      }

      await fetchProjects();
      handleCloseDialog();
    } catch (err) {
      setError('Không thể lưu công trình');
      console.error('Error saving project:', err);
    }
  };

  const handleDelete = async (projectId: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa công trình này?')) {
      try {
        await projectsAPI.deleteProject(projectId);
        await fetchProjects();
      } catch (err) {
        setError('Không thể xóa công trình');
        console.error('Error deleting project:', err);
      }
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, project: Project) => {
    setAnchorEl(event.currentTarget);
    setSelectedProject(project);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedProject(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'default';
      case 'completed': return 'primary';
      case 'suspended': return 'warning';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Hoạt động';
      case 'inactive': return 'Không hoạt động';
      case 'completed': return 'Hoàn thành';
      case 'suspended': return 'Tạm dừng';
      default: return status;
    }
  };

  if (loading) {
    return (
      <Box className="project-management-container">
        <Box className="project-management-loading">
          <CircularProgress />
          <Typography variant="body1" className="project-management-loading-text">
            Đang tải danh sách công trình...
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="project-management-container">
      <Box className="project-management-header">
        <Box className="project-management-title-section">
          <Typography variant="h4" component="h1" className="project-management-title">
            Quản lý Công trình
          </Typography>
          <Typography variant="body1" className="project-management-subtitle">
            Quản lý thông tin và vị trí các công trình
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
          className="project-management-add-button"
        >
          Thêm Công trình
        </Button>
      </Box>

      {error && (
        <Alert severity="error" className="project-management-alert">
          {error}
        </Alert>
      )}

      <Paper className="project-management-table-container">
        {projects.length === 0 ? (
          <Box className="project-management-empty-state">
            <BusinessIcon className="project-management-empty-icon" />
            <Typography variant="h6" className="project-management-empty-title">
              Chưa có công trình nào
            </Typography>
            <Typography variant="body2" className="project-management-empty-description">
              Bắt đầu bằng cách thêm công trình đầu tiên để quản lý thông tin và vị trí
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog()}
              className="project-management-add-button"
            >
              Thêm Công trình Đầu tiên
            </Button>
          </Box>
        ) : (
          <TableContainer sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <Table stickyHeader>
              <TableHead className="project-management-table-header">
                <TableRow>
                  <TableCell>Mã Công trình</TableCell>
                  <TableCell>Tên Công trình</TableCell>
                  <TableCell>Địa chỉ</TableCell>
                  <TableCell>Trạng thái</TableCell>
                  <TableCell>Ngày bắt đầu</TableCell>
                  <TableCell>Bán kính (m)</TableCell>
                  <TableCell align="center">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {projects.map((project) => (
                  <TableRow key={project._id} className="project-management-table-row">
                    <TableCell>
                      <Typography variant="body2" className="project-management-project-id">
                        {project.projectId}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body1" className="project-management-project-name">
                        {project.projectName}
                      </Typography>
                      {project.description && (
                        <Typography variant="caption" className="project-management-project-description">
                          {project.description}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Box className="project-management-location">
                        <LocationIcon className="project-management-location-icon" />
                        <Typography variant="body2" className="project-management-address">
                          {project.location.address}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getStatusText(project.status)}
                        color={getStatusColor(project.status) as 'success' | 'default' | 'primary' | 'warning'}
                        size="small"
                        className="project-management-status-chip"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {new Date(project.startDate).toLocaleDateString('vi-VN')}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {project.allowedRadius}m
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        onClick={(e) => handleMenuOpen(e, project)}
                        className="project-management-menu-button"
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
      </Paper>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        className="project-management-action-menu"
      >
        <MenuItem onClick={() => { handleOpenDialog(selectedProject!); handleMenuClose(); }}>
          <ListItemIcon>
            <EditIcon />
          </ListItemIcon>
          <ListItemText>Chỉnh sửa</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { handleDelete(selectedProject!._id); handleMenuClose(); }}>
          <ListItemIcon>
            <DeleteIcon />
          </ListItemIcon>
          <ListItemText>Xóa</ListItemText>
        </MenuItem>
      </Menu>

      {/* Add/Edit Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
        className="project-management-dialog"
      >
        <DialogTitle className="project-management-dialog-title">
          {editingProject ? 'Chỉnh sửa Công trình' : 'Thêm Công trình Mới'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent className="project-management-dialog-content">
            <Box className="project-management-form-grid">
              <Box className="project-management-form-row">
                <TextField
                  fullWidth
                  label="Mã Công trình"
                  value={formData.projectId}
                  onChange={(e) => setFormData({ ...formData, projectId: e.target.value.toUpperCase() })}
                  required
                  className="project-management-form-field"
                />
                <TextField
                  fullWidth
                  label="Tên Công trình"
                  value={formData.projectName}
                  onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                  required
                  className="project-management-form-field"
                />
              </Box>
              
              <TextField
                fullWidth
                label="Mô tả"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                multiline
                rows={2}
                className="project-management-form-field"
              />
              
              <TextField
                fullWidth
                label="Địa chỉ"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                required
                className="project-management-form-field"
              />
              
              <Box className="project-management-form-row">
                <TextField
                  fullWidth
                  label="Vĩ độ"
                  type="number"
                  value={formData.lat}
                  onChange={(e) => setFormData({ ...formData, lat: parseFloat(e.target.value) })}
                  required
                  className="project-management-form-field"
                />
                <TextField
                  fullWidth
                  label="Kinh độ"
                  type="number"
                  value={formData.lng}
                  onChange={(e) => setFormData({ ...formData, lng: parseFloat(e.target.value) })}
                  required
                  className="project-management-form-field"
                />
                <TextField
                  fullWidth
                  label="Bán kính cho phép (m)"
                  type="number"
                  value={formData.allowedRadius}
                  onChange={(e) => setFormData({ ...formData, allowedRadius: parseInt(e.target.value) })}
                  required
                  className="project-management-form-field"
                />
              </Box>
              
              <Box className="project-management-form-row">
                <TextField
                  fullWidth
                  label="Ngày bắt đầu"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  required
                  InputLabelProps={{ shrink: true }}
                  className="project-management-form-field"
                />
                <TextField
                  fullWidth
                  label="Ngày kết thúc"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                  className="project-management-form-field"
                />
              </Box>
              
              <Box className="project-management-form-row">
                <TextField
                  fullWidth
                  label="Giờ bắt đầu"
                  type="time"
                  value={formData.workingHours.start}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    workingHours: { ...formData.workingHours, start: e.target.value }
                  })}
                  InputLabelProps={{ shrink: true }}
                  className="project-management-form-field"
                />
                <TextField
                  fullWidth
                  label="Giờ kết thúc"
                  type="time"
                  value={formData.workingHours.end}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    workingHours: { ...formData.workingHours, end: e.target.value }
                  })}
                  InputLabelProps={{ shrink: true }}
                  className="project-management-form-field"
                />
              </Box>
            </Box>
          </DialogContent>
          <DialogActions className="project-management-dialog-actions">
            <Button onClick={handleCloseDialog} className="project-management-cancel-button">
              Hủy
            </Button>
            <Button type="submit" variant="contained" className="project-management-save-button">
              {editingProject ? 'Cập nhật' : 'Tạo mới'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default ProjectManagementPage;
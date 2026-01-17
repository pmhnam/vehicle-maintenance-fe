import { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  CircularProgress,
  Alert,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { maintenanceApi } from '../api';
import type { MaintenanceProfile, CreateProfileDto, UpdateProfileDto } from '../types';

export function ProfilesPage() {
  const [profiles, setProfiles] = useState<MaintenanceProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<MaintenanceProfile | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [profileToDelete, setProfileToDelete] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreateProfileDto>({
    name: '',
    code: '',
    description: '',
  });

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    try {
      setLoading(true);
      const { data } = await maintenanceApi.getProfiles();
      setProfiles(data);
      setError(null);
    } catch (err) {
      setError('Không thể tải danh sách profile');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (profile?: MaintenanceProfile) => {
    if (profile) {
      setEditingProfile(profile);
      setFormData({
        name: profile.name,
        code: profile.code,
        description: profile.description || '',
      });
    } else {
      setEditingProfile(null);
      setFormData({ name: '', code: '', description: '' });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingProfile(null);
    setFormData({ name: '', code: '', description: '' });
  };

  const handleSubmit = async () => {
    try {
      if (editingProfile) {
        const updateData: UpdateProfileDto = {};
        if (formData.name !== editingProfile.name) updateData.name = formData.name;
        if (formData.code !== editingProfile.code) updateData.code = formData.code;
        if (formData.description !== (editingProfile.description || '')) {
          updateData.description = formData.description;
        }
        await maintenanceApi.updateProfile(editingProfile.id, updateData);
      } else {
        await maintenanceApi.createProfile(formData);
      }
      handleCloseDialog();
      loadProfiles();
    } catch (err) {
      console.error('Error saving profile:', err);
      setError('Không thể lưu profile');
    }
  };

  const handleDeleteClick = (profileId: string) => {
    setProfileToDelete(profileId);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!profileToDelete) return;
    try {
      await maintenanceApi.deleteProfile(profileToDelete);
      loadProfiles();
    } catch (err) {
      console.error('Error deleting profile:', err);
      setError('Không thể xóa profile');
    } finally {
      setDeleteConfirmOpen(false);
      setProfileToDelete(null);
    }
  };

  const handleCodeChange = (value: string) => {
    // Auto-uppercase and replace spaces with underscores
    const formattedCode = value.toUpperCase().replace(/\s+/g, '_').replace(/[^A-Z0-9_]/g, '');
    setFormData({ ...formData, code: formattedCode });
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Quản lý Profile bảo dưỡng</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Thêm Profile
        </Button>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Card>
        <CardContent>
          {profiles.length > 0 ? (
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Tên Profile</TableCell>
                    <TableCell>Mã</TableCell>
                    <TableCell>Mô tả</TableCell>
                    <TableCell width={100}></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {profiles.map((profile) => (
                    <TableRow key={profile.id}>
                      <TableCell>
                        <Typography fontWeight={500}>{profile.name}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          component="code"
                          sx={{
                            backgroundColor: 'grey.100',
                            px: 1,
                            py: 0.5,
                            borderRadius: 1,
                            fontSize: '0.875rem',
                          }}
                        >
                          {profile.code}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography color="text.secondary">
                          {profile.description || '-'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleOpenDialog(profile)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteClick(profile.id)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Alert severity="info">
              Chưa có profile nào. Hãy thêm profile để bắt đầu cấu hình bảo dưỡng.
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingProfile ? 'Chỉnh sửa Profile' : 'Thêm Profile mới'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Tên Profile"
              fullWidth
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="VD: Honda Airblade (HCM - Severe)"
            />
            
            <TextField
              label="Mã Profile"
              fullWidth
              value={formData.code}
              onChange={(e) => handleCodeChange(e.target.value)}
              placeholder="VD: HONDA_AIRBLADE_HCM"
              helperText="Chỉ chứa chữ in hoa, số và dấu gạch dưới"
            />
            
            <TextField
              label="Mô tả"
              fullWidth
              multiline
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="VD: Lịch bảo dưỡng cho điều kiện khắc nghiệt tại TP.HCM"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Hủy</Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={!formData.name || !formData.code}
          >
            {editingProfile ? 'Lưu' : 'Thêm'}
          </Button>
        </DialogActions>
      </Dialog>
      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
        <DialogTitle>Xác nhận xóa</DialogTitle>
        <DialogContent>
          Bạn có chắc muốn xóa profile này? Tất cả cấu hình bảo dưỡng liên quan cũng sẽ bị xóa.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)}>Hủy</Button>
          <Button variant="contained" color="error" onClick={handleDeleteConfirm}>
            Xóa
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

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
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { maintenanceApi } from '../api';
import type { MaintenanceProfile, MaintenanceConfig, CreateConfigDto, MaintenanceType } from '../types';

export function MaintenanceConfigsPage() {
  const [profiles, setProfiles] = useState<MaintenanceProfile[]>([]);
  const [configs, setConfigs] = useState<MaintenanceConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingConfig, setEditingConfig] = useState<MaintenanceConfig | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [configToDelete, setConfigToDelete] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreateConfigDto>({
    profileId: '',
    itemName: '',
    maintenanceType: 'replace' as MaintenanceType,
    intervalKm: undefined,
    intervalMonths: undefined,
  });

  useEffect(() => {
    loadProfiles();
  }, []);

  useEffect(() => {
    if (selectedProfileId) {
      loadConfigs(selectedProfileId);
    } else {
      setConfigs([]);
    }
  }, [selectedProfileId]);

  const loadProfiles = async () => {
    try {
      setLoading(true);
      const { data } = await maintenanceApi.getProfiles();
      setProfiles(data);
      if (data.length > 0) {
        setSelectedProfileId(data[0].id);
      }
      setError(null);
    } catch (err) {
      setError('Không thể tải danh sách profile');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadConfigs = async (profileId: string) => {
    try {
      const { data } = await maintenanceApi.getConfigsByProfile(profileId);
      setConfigs(data);
    } catch (err) {
      console.error('Error loading configs:', err);
    }
  };

  const handleOpenDialog = (config?: MaintenanceConfig) => {
    if (config) {
      setEditingConfig(config);
      setFormData({
        profileId: selectedProfileId,
        itemName: config.itemName,
        maintenanceType: config.maintenanceType as MaintenanceType,
        intervalKm: config.intervalKm || undefined,
        intervalMonths: config.intervalMonths || undefined,
      });
    } else {
      setEditingConfig(null);
      setFormData({
        profileId: selectedProfileId,
        itemName: '',
        maintenanceType: 'replace' as MaintenanceType,
        intervalKm: undefined,
        intervalMonths: undefined,
      });
    }
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    try {
      if (editingConfig) {
        await maintenanceApi.updateConfig(editingConfig.id, {
          itemName: formData.itemName,
          maintenanceType: formData.maintenanceType,
          intervalKm: formData.intervalKm,
          intervalMonths: formData.intervalMonths,
        });
      } else {
        await maintenanceApi.createConfig(formData);
      }
      setDialogOpen(false);
      setEditingConfig(null);
      loadConfigs(selectedProfileId);
    } catch (err) {
      console.error('Error saving config:', err);
    }
  };

  const handleDeleteClick = (configId: string) => {
    setConfigToDelete(configId);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!configToDelete) return;
    try {
      await maintenanceApi.deleteConfig(configToDelete);
      loadConfigs(selectedProfileId);
    } catch (err) {
      console.error('Error deleting config:', err);
    } finally {
      setDeleteConfirmOpen(false);
      setConfigToDelete(null);
    }
  };

  const getMaintenanceTypeLabel = (type: MaintenanceType) => {
    switch (type) {
      case 'replace': return 'Thay thế';
      case 'check': return 'Kiểm tra';
      case 'clean': return 'Vệ sinh';
      default: return type;
    }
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
        <Typography variant="h4">Cấu hình bảo dưỡng</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
          disabled={!selectedProfileId}
        >
          Thêm cấu hình
        </Button>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {profiles.length === 0 ? (
        <Alert severity="info">
          Chưa có profile nào. Hãy thêm profile trước khi cấu hình bảo dưỡng.
        </Alert>
      ) : (
        <>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <TextField
                select
                label="Chọn Profile"
                fullWidth
                value={selectedProfileId}
                onChange={(e) => setSelectedProfileId(e.target.value)}
              >
                {profiles.map((profile) => (
                  <MenuItem key={profile.id} value={profile.id}>
                    {profile.name}
                  </MenuItem>
                ))}
              </TextField>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Danh sách cấu hình
              </Typography>

              {configs.length > 0 ? (
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Hạng mục</TableCell>
                        <TableCell>Loại</TableCell>
                        <TableCell>Chu kỳ (km)</TableCell>
                        <TableCell>Chu kỳ (tháng)</TableCell>
                        <TableCell width={60}></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {configs.map((config) => (
                        <TableRow key={config.id}>
                          <TableCell>
                            <Typography fontWeight={500}>{config.itemName}</Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={getMaintenanceTypeLabel(config.maintenanceType)}
                              size="small"
                              color={
                                config.maintenanceType === 'replace' ? 'error' :
                                config.maintenanceType === 'check' ? 'info' : 'default'
                              }
                            />
                          </TableCell>
                          <TableCell>
                            {config.intervalKm ? `${config.intervalKm.toLocaleString()} km` : '-'}
                          </TableCell>
                          <TableCell>
                            {config.intervalMonths ? `${config.intervalMonths} tháng` : '-'}
                          </TableCell>
                          <TableCell>
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleOpenDialog(config)}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDeleteClick(config.id)}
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
                  Profile này chưa có cấu hình bảo dưỡng. Hãy thêm cấu hình để theo dõi.
                </Alert>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* Create/Edit Config Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingConfig ? 'Chỉnh sửa cấu hình' : 'Thêm cấu hình bảo dưỡng'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Hạng mục"
              fullWidth
              value={formData.itemName}
              onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
              placeholder="VD: Thay nhớt, Thay bugi..."
            />
            
            <TextField
              select
              label="Loại bảo dưỡng"
              fullWidth
              value={formData.maintenanceType}
              onChange={(e) => setFormData({ ...formData, maintenanceType: e.target.value as MaintenanceType })}
            >
              <MenuItem value="replace">Thay thế</MenuItem>
              <MenuItem value="check">Kiểm tra</MenuItem>
              <MenuItem value="clean">Vệ sinh</MenuItem>
            </TextField>
            
            <TextField
              label="Chu kỳ theo km"
              type="number"
              fullWidth
              value={formData.intervalKm || ''}
              onChange={(e) => setFormData({ ...formData, intervalKm: parseInt(e.target.value) || undefined })}
              placeholder="VD: 2000"
              helperText="Để trống nếu không tính theo km"
            />
            
            <TextField
              label="Chu kỳ theo tháng"
              type="number"
              fullWidth
              value={formData.intervalMonths || ''}
              onChange={(e) => setFormData({ ...formData, intervalMonths: parseInt(e.target.value) || undefined })}
              placeholder="VD: 6"
              helperText="Để trống nếu không tính theo thời gian"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Hủy</Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={!formData.itemName || (!formData.intervalKm && !formData.intervalMonths)}
          >
            Thêm
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
        <DialogTitle>Xác nhận xóa</DialogTitle>
        <DialogContent>
          Bạn có chắc muốn xóa cấu hình này? Hành động này không thể hoàn tác.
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

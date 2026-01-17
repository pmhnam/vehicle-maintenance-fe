import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Grid,
  CircularProgress,
  Alert,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  Chip,
  MenuItem,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SpeedIcon from '@mui/icons-material/Speed';
import { vehiclesApi, maintenanceApi } from '../api';
import { StatusBadge } from '../components';
import type { Vehicle, CreateVehicleDto, UpdateVehicleDto, MaintenanceStatusReport, MaintenanceProfile } from '../types';

export function VehiclesPage() {
  const [vehicles, setVehicles] = useState<(Vehicle & { status?: MaintenanceStatusReport })[]>([]);
  const [profiles, setProfiles] = useState<MaintenanceProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [formData, setFormData] = useState<CreateVehicleDto>({
    name: '',
    licensePlate: '',
    initialOdo: 0,
    purchaseDate: new Date().toISOString().split('T')[0],
    profileId: '',
  });
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [vehicleToDelete, setVehicleToDelete] = useState<Vehicle | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadVehicles();
    loadProfiles();
  }, []);

  const loadVehicles = async () => {
    try {
      setLoading(true);
      const { data } = await vehiclesApi.getAll();
      
      // Load status for each vehicle
      const vehiclesWithStatus = await Promise.all(
        data.map(async (vehicle) => {
          try {
            const { data: status } = await maintenanceApi.getStatus(vehicle.id);
            return { ...vehicle, status };
          } catch {
            return vehicle;
          }
        })
      );
      
      setVehicles(vehiclesWithStatus);
      setError(null);
    } catch (err) {
      setError('Không thể tải danh sách xe');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadProfiles = async () => {
    try {
      const { data } = await maintenanceApi.getProfiles();
      setProfiles(data);
    } catch (err) {
      console.error('Error loading profiles:', err);
    }
  };

  const handleOpenDialog = (vehicle?: Vehicle) => {
    if (vehicle) {
      setEditingVehicle(vehicle);
      setFormData({
        name: vehicle.name,
        licensePlate: vehicle.licensePlate,
        initialOdo: vehicle.initialOdo,
        purchaseDate: vehicle.purchaseDate.split('T')[0],
        profileId: vehicle.profileId || '',
      });
    } else {
      setEditingVehicle(null);
      setFormData({
        name: '',
        licensePlate: '',
        initialOdo: 0,
        purchaseDate: new Date().toISOString().split('T')[0],
        profileId: profiles.length > 0 ? profiles[0].id : '',
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingVehicle(null);
  };

  const handleSubmit = async () => {
    try {
      if (editingVehicle) {
        const updateData: UpdateVehicleDto = {
          name: formData.name,
          licensePlate: formData.licensePlate,
          purchaseDate: formData.purchaseDate,
        };
        await vehiclesApi.update(editingVehicle.id, updateData);
      } else {
        await vehiclesApi.create(formData);
      }
      handleCloseDialog();
      loadVehicles();
    } catch (err) {
      console.error('Error saving vehicle:', err);
    }
  };

  const handleDelete = async () => {
    if (!vehicleToDelete) return;
    try {
      await vehiclesApi.delete(vehicleToDelete.id);
      setDeleteConfirmOpen(false);
      setVehicleToDelete(null);
      loadVehicles();
    } catch (err) {
      console.error('Error deleting vehicle:', err);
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
        <Typography variant="h4">Danh sách xe</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Thêm xe
        </Button>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {vehicles.length === 0 ? (
        <Alert severity="info">
          Chưa có xe nào. Hãy thêm xe đầu tiên của bạn!
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {vehicles.map((vehicle) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={vehicle.id}>
              <Card
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4,
                  },
                }}
                onClick={() => navigate(`/vehicles/${vehicle.id}`)}
              >
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Typography variant="h6" gutterBottom>
                      {vehicle.name}
                    </Typography>
                    {vehicle.status && (
                      <StatusBadge status={vehicle.status.overallStatus} />
                    )}
                  </Stack>
                  
                  <Chip
                    label={vehicle.licensePlate}
                    size="small"
                    sx={{ mb: 2 }}
                  />
                  
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <SpeedIcon color="action" fontSize="small" />
                    <Typography variant="body2" color="text.secondary">
                      {vehicle.currentOdo.toLocaleString()} km
                    </Typography>
                  </Stack>
                </CardContent>
                <CardActions sx={{ justifyContent: 'flex-end' }}>
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenDialog(vehicle);
                    }}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={(e) => {
                      e.stopPropagation();
                      setVehicleToDelete(vehicle);
                      setDeleteConfirmOpen(true);
                    }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingVehicle ? 'Chỉnh sửa xe' : 'Thêm xe mới'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Tên xe"
              fullWidth
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="VD: Honda Airblade 2024"
            />
            <TextField
              label="Biển số"
              fullWidth
              value={formData.licensePlate}
              onChange={(e) => setFormData({ ...formData, licensePlate: e.target.value })}
              placeholder="VD: 59-A1 12345"
            />
            <TextField
              label="Số km ban đầu"
              type="number"
              fullWidth
              value={formData.initialOdo}
              onChange={(e) => setFormData({ ...formData, initialOdo: parseInt(e.target.value) || 0 })}
              disabled={!!editingVehicle}
            />
            <TextField
              label="Ngày mua"
              type="date"
              fullWidth
              value={formData.purchaseDate}
              onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              select
              label="Profile bảo dưỡng"
              fullWidth
              required
              value={formData.profileId}
              onChange={(e) => setFormData({ ...formData, profileId: e.target.value })}
              helperText="Bắt buộc chọn profile bảo dưỡng"
              disabled={!!editingVehicle}
              error={!editingVehicle && !formData.profileId}
            >
              {profiles.map((profile) => (
                <MenuItem key={profile.id} value={profile.id}>
                  {profile.name}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Hủy</Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={!formData.name || !formData.licensePlate || (!editingVehicle && !formData.profileId)}
          >
            {editingVehicle ? 'Cập nhật' : 'Thêm'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
        <DialogTitle>Xác nhận xóa</DialogTitle>
        <DialogContent>
          Bạn có chắc muốn xóa xe "{vehicleToDelete?.name}"? Hành động này không thể hoàn tác.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)}>Hủy</Button>
          <Button variant="contained" color="error" onClick={handleDelete}>
            Xóa
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

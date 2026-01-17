import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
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
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  MenuItem,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import SpeedIcon from '@mui/icons-material/Speed';
import { vehiclesApi, maintenanceApi } from '../api';
import { StatusBadge } from '../components';
import type { 
  Vehicle, 
  MaintenanceStatusReport, 
  MaintenanceLog, 
  MaintenanceConfig,
  LogMaintenanceDto,
  UpdateVehicleDto 
} from '../types';

export function VehicleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [status, setStatus] = useState<MaintenanceStatusReport | null>(null);
  const [logs, setLogs] = useState<MaintenanceLog[]>([]);
  const [configs, setConfigs] = useState<MaintenanceConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // ODO Update dialog
  const [odoDialogOpen, setOdoDialogOpen] = useState(false);
  const [newOdo, setNewOdo] = useState(0);
  
  // Log maintenance dialog
  const [logDialogOpen, setLogDialogOpen] = useState(false);
  const [logFormData, setLogFormData] = useState<LogMaintenanceDto>({
    vehicleId: '',
    itemName: '',
    performedAtKm: 0,
    performedAtDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    if (id) {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [vehicleRes, statusRes, logsRes, configsRes] = await Promise.all([
        vehiclesApi.getById(id),
        maintenanceApi.getStatus(id),
        maintenanceApi.getLogs(id),
        maintenanceApi.getConfigs(id),
      ]);
      
      setVehicle(vehicleRes.data);
      setStatus(statusRes.data);
      setLogs(logsRes.data);
      setConfigs(configsRes.data);
      setNewOdo(vehicleRes.data.currentOdo);
      setLogFormData(prev => ({
        ...prev,
        vehicleId: id,
        performedAtKm: vehicleRes.data.currentOdo,
      }));
      setError(null);
    } catch (err) {
      setError('Không thể tải dữ liệu xe');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOdo = async () => {
    if (!vehicle) return;
    try {
      const updateData: UpdateVehicleDto = { currentOdo: newOdo };
      await vehiclesApi.update(vehicle.id, updateData);
      setOdoDialogOpen(false);
      loadData();
    } catch (err) {
      console.error('Error updating ODO:', err);
    }
  };

  const handleLogMaintenance = async () => {
    try {
      await maintenanceApi.logMaintenance(logFormData);
      setLogDialogOpen(false);
      setLogFormData({
        vehicleId: id || '',
        itemName: '',
        performedAtKm: vehicle?.currentOdo || 0,
        performedAtDate: new Date().toISOString().split('T')[0],
      });
      loadData();
    } catch (err) {
      console.error('Error logging maintenance:', err);
    }
  };

  const handleDeleteLog = async (logId: string) => {
    if (!confirm('Bạn có chắc muốn xóa log này?')) return;
    try {
      await maintenanceApi.deleteLog(logId);
      loadData();
    } catch (err) {
      console.error('Error deleting log:', err);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error || !vehicle) {
    return (
      <Box>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/vehicles')} sx={{ mb: 2 }}>
          Quay lại
        </Button>
        <Alert severity="error">{error || 'Không tìm thấy xe'}</Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/vehicles')} sx={{ mb: 2 }}>
        Quay lại
      </Button>

      {/* Vehicle Info */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
            <Box>
              <Typography variant="h4" gutterBottom>
                {vehicle.name}
              </Typography>
              <Chip label={vehicle.licensePlate} sx={{ mr: 1 }} />
              {status && <StatusBadge status={status.overallStatus} size="medium" />}
            </Box>
            <Stack direction="row" spacing={1}>
              <Button
                variant="outlined"
                startIcon={<SpeedIcon />}
                onClick={() => setOdoDialogOpen(true)}
              >
                Cập nhật ODO
              </Button>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setLogDialogOpen(true)}
              >
                Ghi nhận bảo dưỡng
              </Button>
            </Stack>
          </Stack>

          <Grid container spacing={3} sx={{ mt: 2 }}>
            <Grid size={{ xs: 6, md: 3 }}>
              <Typography variant="body2" color="text.secondary">ODO hiện tại</Typography>
              <Typography variant="h5">{vehicle.currentOdo.toLocaleString()} km</Typography>
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <Typography variant="body2" color="text.secondary">ODO ban đầu</Typography>
              <Typography variant="h5">{vehicle.initialOdo.toLocaleString()} km</Typography>
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <Typography variant="body2" color="text.secondary">Ngày mua</Typography>
              <Typography variant="h5">{new Date(vehicle.purchaseDate).toLocaleDateString('vi-VN')}</Typography>
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <Typography variant="body2" color="text.secondary">Đã đi được</Typography>
              <Typography variant="h5">{(vehicle.currentOdo - vehicle.initialOdo).toLocaleString()} km</Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Maintenance Status */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            Trạng thái bảo dưỡng
          </Typography>
          <Divider sx={{ mb: 2 }} />

          {status && status.items.length > 0 ? (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Hạng mục</TableCell>
                    <TableCell>Trạng thái</TableCell>
                    <TableCell>Còn lại (km)</TableCell>
                    <TableCell>Còn lại (ngày)</TableCell>
                    <TableCell>Lần cuối</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {status.items.map((item) => (
                    <TableRow key={item.configId}>
                      <TableCell>
                        <Typography fontWeight={500}>{item.itemName}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {item.maintenanceType}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={item.overallStatus} />
                      </TableCell>
                      <TableCell>
                        {item.remainingKm !== null ? (
                          <Typography color={item.remainingKm < 0 ? 'error' : 'inherit'}>
                            {item.remainingKm.toLocaleString()} km
                          </Typography>
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        {item.remainingDays !== null ? (
                          <Typography color={item.remainingDays < 0 ? 'error' : 'inherit'}>
                            {item.remainingDays} ngày
                          </Typography>
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        {item.lastPerformedDate ? (
                          <Typography variant="body2">
                            {new Date(item.lastPerformedDate).toLocaleDateString('vi-VN')}
                            {item.lastPerformedKm && ` @ ${item.lastPerformedKm.toLocaleString()} km`}
                          </Typography>
                        ) : 'Chưa bảo dưỡng'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Alert severity="info">
              Xe chưa có cấu hình bảo dưỡng. Hãy thêm tại trang Maintenance Configs.
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Maintenance Logs */}
      <Card>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            Lịch sử bảo dưỡng
          </Typography>
          <Divider sx={{ mb: 2 }} />

          {logs.length > 0 ? (
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Hạng mục</TableCell>
                    <TableCell>Ngày</TableCell>
                    <TableCell>ODO</TableCell>
                    <TableCell>Chi phí</TableCell>
                    <TableCell>Ghi chú</TableCell>
                    <TableCell width={60}></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {logs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>{log.itemName}</TableCell>
                      <TableCell>{new Date(log.performedAtDate).toLocaleDateString('vi-VN')}</TableCell>
                      <TableCell>{log.performedAtKm.toLocaleString()} km</TableCell>
                      <TableCell>
                        {log.cost ? `${log.cost.toLocaleString()} đ` : '-'}
                      </TableCell>
                      <TableCell>{log.note || '-'}</TableCell>
                      <TableCell>
                        <IconButton size="small" color="error" onClick={() => handleDeleteLog(log.id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Alert severity="info">Chưa có lịch sử bảo dưỡng.</Alert>
          )}
        </CardContent>
      </Card>

      {/* Update ODO Dialog */}
      <Dialog open={odoDialogOpen} onClose={() => setOdoDialogOpen(false)}>
        <DialogTitle>Cập nhật ODO</DialogTitle>
        <DialogContent>
          <TextField
            label="ODO hiện tại (km)"
            type="number"
            fullWidth
            value={newOdo}
            onChange={(e) => setNewOdo(parseInt(e.target.value) || 0)}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOdoDialogOpen(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleUpdateOdo}>Cập nhật</Button>
        </DialogActions>
      </Dialog>

      {/* Log Maintenance Dialog */}
      <Dialog open={logDialogOpen} onClose={() => setLogDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Ghi nhận bảo dưỡng</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              select
              label="Hạng mục"
              fullWidth
              value={logFormData.itemName}
              onChange={(e) => {
                const selectedConfig = configs.find(c => c.itemName === e.target.value);
                setLogFormData({ 
                  ...logFormData, 
                  itemName: e.target.value,
                  configId: selectedConfig?.id,
                });
              }}
            >
              {configs.map((config) => (
                <MenuItem key={config.id} value={config.itemName}>
                  {config.itemName}
                </MenuItem>
              ))}
              <MenuItem value="">
                <em>Nhập tùy chỉnh</em>
              </MenuItem>
            </TextField>
            
            {!configs.find(c => c.itemName === logFormData.itemName) && (
              <TextField
                label="Tên hạng mục"
                fullWidth
                value={logFormData.itemName}
                onChange={(e) => setLogFormData({ ...logFormData, itemName: e.target.value, configId: undefined })}
              />
            )}
            
            <TextField
              label="ODO khi bảo dưỡng (km)"
              type="number"
              fullWidth
              value={logFormData.performedAtKm}
              onChange={(e) => setLogFormData({ ...logFormData, performedAtKm: parseInt(e.target.value) || 0 })}
            />
            
            <TextField
              label="Ngày bảo dưỡng"
              type="date"
              fullWidth
              value={logFormData.performedAtDate}
              onChange={(e) => setLogFormData({ ...logFormData, performedAtDate: e.target.value })}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            
            <TextField
              label="Chi phí (VND)"
              type="number"
              fullWidth
              value={logFormData.cost || ''}
              onChange={(e) => setLogFormData({ ...logFormData, cost: parseInt(e.target.value) || undefined })}
            />
            
            <TextField
              label="Ghi chú"
              multiline
              rows={2}
              fullWidth
              value={logFormData.note || ''}
              onChange={(e) => setLogFormData({ ...logFormData, note: e.target.value || undefined })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLogDialogOpen(false)}>Hủy</Button>
          <Button 
            variant="contained" 
            onClick={handleLogMaintenance}
            disabled={!logFormData.itemName}
          >
            Lưu
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

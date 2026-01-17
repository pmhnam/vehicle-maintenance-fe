import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  CircularProgress,
  Alert,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Stack,
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import WarningIcon from '@mui/icons-material/Warning';
import ErrorIcon from '@mui/icons-material/Error';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { vehiclesApi, maintenanceApi } from '../api';
import { StatusBadge } from '../components';
import type { Vehicle, MaintenanceStatusReport, MaintenanceStatus } from '../types';

interface VehicleWithStatus extends Vehicle {
  maintenanceStatus?: MaintenanceStatusReport;
}

export function HomePage() {
  const [vehicles, setVehicles] = useState<VehicleWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const { data: vehicleList } = await vehiclesApi.getAll();
      
      // Load maintenance status for each vehicle
      const vehiclesWithStatus = await Promise.all(
        vehicleList.map(async (vehicle) => {
          try {
            const { data: status } = await maintenanceApi.getStatus(vehicle.id);
            return { ...vehicle, maintenanceStatus: status };
          } catch {
            return { ...vehicle };
          }
        })
      );
      
      setVehicles(vehiclesWithStatus);
      setError(null);
    } catch (err) {
      setError('Không thể tải dữ liệu. Vui lòng kiểm tra kết nối server.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Filter items that need attention (DUE_SOON or OVERDUE)
  const getActionItems = () => {
    const items: { vehicle: Vehicle; itemName: string; status: MaintenanceStatus; remainingKm: number | null; remainingDays: number | null }[] = [];
    
    vehicles.forEach((vehicle) => {
      vehicle.maintenanceStatus?.items.forEach((item) => {
        if (item.overallStatus !== 'OK') {
          items.push({
            vehicle,
            itemName: item.itemName,
            status: item.overallStatus,
            remainingKm: item.remainingKm,
            remainingDays: item.remainingDays,
          });
        }
      });
    });
    
    // Sort: OVERDUE first, then DUE_SOON
    return items.sort((a, b) => {
      if (a.status === 'OVERDUE' && b.status !== 'OVERDUE') return -1;
      if (a.status !== 'OVERDUE' && b.status === 'OVERDUE') return 1;
      return 0;
    });
  };

  const actionItems = getActionItems();
  const overdueCount = actionItems.filter(i => i.status === 'OVERDUE').length;
  const dueSoonCount = actionItems.filter(i => i.status === 'DUE_SOON').length;

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card sx={{ bgcolor: 'error.light', color: 'white' }}>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={1}>
                <ErrorIcon />
                <Typography variant="h6">Quá hạn</Typography>
              </Stack>
              <Typography variant="h3" sx={{ fontWeight: 700, mt: 1 }}>
                {overdueCount}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card sx={{ bgcolor: 'warning.light', color: 'white' }}>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={1}>
                <WarningIcon />
                <Typography variant="h6">Sắp đến hạn</Typography>
              </Stack>
              <Typography variant="h3" sx={{ fontWeight: 700, mt: 1 }}>
                {dueSoonCount}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card sx={{ bgcolor: 'success.light', color: 'white' }}>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={1}>
                <CheckCircleIcon />
                <Typography variant="h6">Xe đang quản lý</Typography>
              </Stack>
              <Typography variant="h3" sx={{ fontWeight: 700, mt: 1 }}>
                {vehicles.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Action Items */}
      <Card>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            Công việc cần làm
          </Typography>
          <Divider sx={{ mb: 2 }} />
          
          {actionItems.length === 0 ? (
            <Alert severity="success" icon={<CheckCircleIcon />}>
              Tuyệt vời! Không có công việc bảo dưỡng nào cần làm.
            </Alert>
          ) : (
            <List>
              {actionItems.map((item, index) => (
                <ListItem
                  key={`${item.vehicle.id}-${item.itemName}-${index}`}
                  divider={index < actionItems.length - 1}
                  sx={{ py: 2 }}
                >
                  <ListItemText
                    primary={
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <Typography variant="subtitle1" fontWeight={600}>
                          {item.itemName}
                        </Typography>
                        <StatusBadge status={item.status} />
                      </Stack>
                    }
                    secondary={
                      <Stack direction="row" spacing={2} mt={0.5}>
                        <Chip
                          label={item.vehicle.name}
                          size="small"
                          variant="outlined"
                        />
                        <Typography variant="body2" color="text.secondary">
                          {item.remainingKm !== null && `${item.remainingKm} km`}
                          {item.remainingKm !== null && item.remainingDays !== null && ' • '}
                          {item.remainingDays !== null && `${item.remainingDays} ngày`}
                        </Typography>
                      </Stack>
                    }
                  />
                  <ListItemSecondaryAction>
                    <IconButton
                      edge="end"
                      onClick={() => navigate(`/vehicles/${item.vehicle.id}`)}
                    >
                      <ArrowForwardIcon />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}

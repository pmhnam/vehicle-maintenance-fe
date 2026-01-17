import { Chip } from '@mui/material';
import { MaintenanceStatus } from '../types';

interface StatusBadgeProps {
  status: MaintenanceStatus;
  size?: 'small' | 'medium';
}

export function StatusBadge({ status, size = 'small' }: StatusBadgeProps) {
  const getColor = () => {
    switch (status) {
      case MaintenanceStatus.OK:
        return 'success';
      case MaintenanceStatus.DUE_SOON:
        return 'warning';
      case MaintenanceStatus.OVERDUE:
        return 'error';
      default:
        return 'default';
    }
  };

  const getLabel = () => {
    switch (status) {
      case MaintenanceStatus.OK:
        return 'OK';
      case MaintenanceStatus.DUE_SOON:
        return 'Sắp đến hạn';
      case MaintenanceStatus.OVERDUE:
        return 'Quá hạn';
      default:
        return status;
    }
  };

  return (
    <Chip
      label={getLabel()}
      color={getColor()}
      size={size}
      sx={{ fontWeight: 500 }}
    />
  );
}

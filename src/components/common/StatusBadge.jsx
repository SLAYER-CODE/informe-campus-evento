import Chip from '@mui/material/Chip';
import { STATUS_COLOR } from '../../utils/constants.js';

export default function StatusBadge({ status, size = 'small' }) {
  return (
    <Chip
      label={status}
      size={size}
      color={STATUS_COLOR[status] ?? 'default'}
      variant={status === 'Finalizado' ? 'outlined' : 'filled'}
      sx={{ fontWeight: 600 }}
    />
  );
}

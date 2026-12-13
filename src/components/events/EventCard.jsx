import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/Edit';
import PlaceIcon from '@mui/icons-material/Place';
import PersonIcon from '@mui/icons-material/Person';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CapacityBar from '../common/CapacityBar.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import { TYPE_COLOR } from '../../utils/constants.js';
import { formatDate, formatTime, truncate } from '../../utils/format.js';

export default function EventCard({ event, onView, onEdit, onDelete }) {
  return (
    <Card sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1} mb={1.5}>
          <Chip
            label={event.type}
            size="small"
            color={TYPE_COLOR[event.type] ?? 'default'}
            variant="outlined"
          />
          <StatusBadge status={event.status} />
        </Stack>

        <Typography variant="h4" sx={{ mb: 0.75 }}>
          {event.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ minHeight: 40 }}>
          {truncate(event.description, 110)}
        </Typography>

        <Stack spacing={0.75} sx={{ mt: 2 }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <CalendarMonthIcon fontSize="small" sx={{ color: 'text.secondary' }} />
            <Typography variant="body2">
              {formatDate(event.date)} · {formatTime(event.startTime)}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            <PlaceIcon fontSize="small" sx={{ color: 'text.secondary' }} />
            <Typography variant="body2">
              {event.location} ({event.modality})
            </Typography>
          </Stack>
          {event.speaker && (
            <Stack direction="row" spacing={1} alignItems="center">
              <PersonIcon fontSize="small" sx={{ color: 'text.secondary' }} />
              <Typography variant="body2">{event.speaker}</Typography>
            </Stack>
          )}
        </Stack>

        <Box sx={{ mt: 2 }}>
          <CapacityBar enrolled={event.enrolledCount} capacity={event.capacity} />
        </Box>
      </CardContent>

      <Divider />
      <CardActions sx={{ px: 2, py: 1 }}>
        <Button size="small" startIcon={<VisibilityIcon />} onClick={() => onView?.(event)}>
          Ver
        </Button>
        <Button size="small" startIcon={<EditIcon />} onClick={() => onEdit?.(event)}>
          Editar
        </Button>
        <Box sx={{ flexGrow: 1 }} />
        <IconButton
          size="small"
          color="error"
          aria-label={`Eliminar ${event.title}`}
          onClick={() => onDelete?.(event)}
        >
          <DeleteOutlineIcon />
        </IconButton>
      </CardActions>
    </Card>
  );
}

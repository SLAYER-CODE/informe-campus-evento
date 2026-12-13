import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import DeleteIcon from '@mui/icons-material/Delete';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/Edit';
import GroupsIcon from '@mui/icons-material/Groups';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import PersonIcon from '@mui/icons-material/Person';
import ScheduleIcon from '@mui/icons-material/Schedule';
import PageHeader from '../components/common/PageHeader.jsx';
import Loading from '../components/common/Loading.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import CapacityBar from '../components/common/CapacityBar.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import EnrollDialog from '../components/participants/EnrollDialog.jsx';
import {
  deleteEvent,
  enrollParticipant,
  getEvent,
  removeEnrollment,
} from '../api/events.js';
import { listParticipants } from '../api/participants.js';
import { useApi } from '../hooks/useApi.js';
import { extractApiError } from '../api/client.js';
import { useNotification } from '../context/NotificationContext.jsx';
import { formatDate, formatTime, getInitials } from '../utils/format.js';

export default function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notify } = useNotification();

  const event = useApi(() => getEvent(id), [id]);
  const participants = useApi(() => listParticipants(), []);

  const [enrollOpen, setEnrollOpen] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [removeTarget, setRemoveTarget] = useState(null);
  const [removing, setRemoving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (event.loading) return <Loading label="Cargando evento…" />;
  if (event.error) return <ErrorState message={event.error} onRetry={event.reload} />;

  const data = event.data;
  if (!data) return null;

  const enrolled = data.participants ?? [];
  const enrolledIds = enrolled.map((participant) => participant.id);

  const handleEnroll = async (participantId) => {
    setEnrolling(true);
    try {
      await enrollParticipant(id, participantId);
      notify('Participante inscrito correctamente.');
      setEnrollOpen(false);
      event.reload();
      participants.reload();
    } catch (err) {
      notify(extractApiError(err), 'error');
    } finally {
      setEnrolling(false);
    }
  };

  const handleRemove = async () => {
    if (!removeTarget) return;
    setRemoving(true);
    try {
      await removeEnrollment(removeTarget.enrollmentId);
      notify('Inscripción eliminada.');
      setRemoveTarget(null);
      event.reload();
      participants.reload();
    } catch (err) {
      notify(extractApiError(err), 'error');
    } finally {
      setRemoving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteEvent(id);
      notify('Evento eliminado correctamente.');
      navigate('/eventos');
    } catch (err) {
      notify(extractApiError(err), 'error');
      setDeleting(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title={data.title}
        subtitle={`${data.type} · ${data.modality}`}
        action={
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/eventos')}>
              Volver
            </Button>
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/eventos/${id}/editar`)}
            >
              Editar
            </Button>
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={() => setDeleteOpen(true)}
            >
              Eliminar
            </Button>
          </Stack>
        }
      />

      <Stack direction="row" spacing={1} sx={{ mb: 2 }} alignItems="center">
        <StatusBadge status={data.status} size="medium" />
        <Chip label={data.type} size="medium" variant="outlined" />
      </Stack>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.6fr 1fr' }, gap: 2, mb: 3 }}>
        <Paper sx={{ p: { xs: 2, md: 3 } }}>
          <Typography variant="h3" gutterBottom>
            Descripción
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            {data.description || 'Este evento no tiene descripción registrada.'}
          </Typography>

          <Divider sx={{ mb: 2 }} />

          <Stack spacing={1.5}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <CalendarMonthIcon color="primary" />
              <Typography variant="body2">
                {formatDate(data.date)} · {formatTime(data.startTime)} – {formatTime(data.endTime)}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <LocationOnIcon color="primary" />
              <Typography variant="body2">
                {data.location} ({data.modality})
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <PersonIcon color="primary" />
              <Typography variant="body2">{data.speaker || 'Por confirmar'}</Typography>
            </Stack>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <ScheduleIcon color="primary" />
              <Typography variant="body2">Aforo máximo: {data.capacity} personas</Typography>
            </Stack>
          </Stack>
        </Paper>

        <Card>
          <CardContent>
            <Typography variant="h3" gutterBottom>
              Inscripciones
            </Typography>
            <Typography variant="h1" sx={{ mb: 1 }}>
              {data.enrolledCount}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              personas inscritas de {data.capacity} disponibles
            </Typography>
            <CapacityBar enrolled={data.enrolledCount} capacity={data.capacity} />
            <Button
              variant="contained"
              fullWidth
              startIcon={<PersonAddIcon />}
              sx={{ mt: 3 }}
              onClick={() => setEnrollOpen(true)}
              disabled={data.status === 'Cancelado' || enrolled.length >= data.capacity}
            >
              Inscribir participante
            </Button>
            {data.status === 'Cancelado' && (
              <Typography variant="caption" color="error" display="block" sx={{ mt: 1 }}>
                El evento está cancelado.
              </Typography>
            )}
          </CardContent>
        </Card>
      </Box>

      <Paper sx={{ p: { xs: 2, md: 3 } }}>
        <Stack direction="row" spacing={1} alignItems="center" mb={2}>
          <GroupsIcon color="primary" />
          <Typography variant="h3">Participantes inscritos</Typography>
        </Stack>

        {enrolled.length === 0 ? (
          <EmptyState
            icon={<GroupsIcon />}
            title="Aún no hay inscritos"
            message="Inscriba al primer participante en este evento."
            action={
              <Button variant="contained" startIcon={<PersonAddIcon />} onClick={() => setEnrollOpen(true)}>
                Inscribir participante
              </Button>
            }
          />
        ) : (
          <TableContainer>
            <Table sx={{ minWidth: 600 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Participante</TableCell>
                  <TableCell>Rol</TableCell>
                  <TableCell>Programa</TableCell>
                  <TableCell align="right">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {enrolled.map((participant) => (
                  <TableRow key={participant.id} hover>
                    <TableCell>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Avatar sx={{ bgcolor: 'secondary.main', width: 34, height: 34, fontSize: 13 }}>
                          {getInitials(participant.name)}
                        </Avatar>
                        <div>
                          <Typography variant="body2" fontWeight={600}>
                            {participant.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {participant.email}
                          </Typography>
                        </div>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Chip label={participant.role} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell>{participant.program}</TableCell>
                    <TableCell align="right">
                      <Tooltip title="Quitar del evento">
                        <IconButton
                          size="small"
                          color="error"
                          aria-label={`Quitar a ${participant.name}`}
                          onClick={() => setRemoveTarget(participant)}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <EnrollDialog
        open={enrollOpen}
        event={data}
        participants={participants.data ?? []}
        enrolledIds={enrolledIds}
        loading={enrolling}
        onClose={() => setEnrollOpen(false)}
        onEnroll={handleEnroll}
      />

      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="Quitar inscripción"
        message={`¿Desea quitar a "${removeTarget?.name}" de este evento?`}
        confirmLabel="Quitar"
        loading={removing}
        onConfirm={handleRemove}
        onClose={() => setRemoveTarget(null)}
      />

      <ConfirmDialog
        open={deleteOpen}
        title="Eliminar evento"
        message={`Se eliminará "${data.title}" y todas sus inscripciones. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteOpen(false)}
      />
    </Box>
  );
}

import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import PageHeader from '../components/common/PageHeader.jsx';
import Loading from '../components/common/Loading.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import { listEnrollments } from '../api/stats.js';
import { removeEnrollment } from '../api/events.js';
import { extractApiError } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import { useNotification } from '../context/NotificationContext.jsx';
import { formatDate, getInitials } from '../utils/format.js';

export default function EnrollmentsPage() {
  const { notify } = useNotification();
  const { data, loading, error, reload } = useApi(() => listEnrollments(), []);
  const [target, setTarget] = useState(null);
  const [removing, setRemoving] = useState(false);

  const enrollments = data ?? [];

  const handleRemove = async () => {
    if (!target) return;
    setRemoving(true);
    try {
      await removeEnrollment(target.id);
      notify('Inscripción eliminada.');
      setTarget(null);
      reload();
    } catch (err) {
      notify(extractApiError(err), 'error');
    } finally {
      setRemoving(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Inscripciones"
        subtitle="Registro de participantes inscritos en cada evento académico."
        action={
          <Button variant="outlined" component={RouterLink} to="/eventos">
            Ir a eventos
          </Button>
        }
      />

      {loading && <Loading label="Cargando inscripciones…" />}
      {!loading && error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && enrollments.length === 0 && (
        <EmptyState
          icon={<HowToRegIcon />}
          title="No hay inscripciones"
          message="Inscriba participantes desde el detalle de cada evento."
          action={
            <Button variant="contained" component={RouterLink} to="/eventos">
              Ver eventos
            </Button>
          }
        />
      )}

      {!loading && !error && enrollments.length > 0 && (
        <Paper>
          <TableContainer>
            <Table sx={{ minWidth: 720 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Participante</TableCell>
                  <TableCell>Evento</TableCell>
                  <TableCell>Estado del evento</TableCell>
                  <TableCell>Fecha de inscripción</TableCell>
                  <TableCell align="right">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {enrollments.map((enrollment) => (
                  <TableRow key={enrollment.id} hover>
                    <TableCell>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Avatar sx={{ bgcolor: 'secondary.main', width: 34, height: 34, fontSize: 13 }}>
                          {getInitials(enrollment.participant?.name)}
                        </Avatar>
                        <div>
                          <Typography variant="body2" fontWeight={600}>
                            {enrollment.participant?.name ?? 'Participante eliminado'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {enrollment.participant?.email}
                          </Typography>
                        </div>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {enrollment.event?.title ?? 'Evento eliminado'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {enrollment.event ? formatDate(enrollment.event.date) : ''}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {enrollment.event ? (
                        <Chip
                          label={enrollment.event.status}
                          size="small"
                          color={enrollment.event.status === 'Cancelado' ? 'error' : 'default'}
                          variant="outlined"
                        />
                      ) : (
                        '—'
                      )}
                    </TableCell>
                    <TableCell>
                      {new Date(enrollment.enrolledAt).toLocaleDateString('es-PE')}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        color="error"
                        aria-label="Eliminar inscripción"
                        onClick={() => setTarget(enrollment)}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title="Eliminar inscripción"
        message={`¿Desea anular la inscripción de "${target?.participant?.name}" en "${target?.event?.title}"?`}
        confirmLabel="Eliminar"
        loading={removing}
        onConfirm={handleRemove}
        onClose={() => setTarget(null)}
      />
    </Box>
  );
}

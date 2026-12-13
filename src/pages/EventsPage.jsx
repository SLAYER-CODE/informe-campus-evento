import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import AddIcon from '@mui/icons-material/Add';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import PageHeader from '../components/common/PageHeader.jsx';
import SearchBar from '../components/common/SearchBar.jsx';
import Loading from '../components/common/Loading.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import EventCard from '../components/events/EventCard.jsx';
import { deleteEvent, listEvents } from '../api/events.js';
import { useApi } from '../hooks/useApi.js';
import { useNotification } from '../context/NotificationContext.jsx';
import { EVENT_STATUS, EVENT_TYPES, MODALITIES } from '../utils/constants.js';
import { extractApiError } from '../api/client.js';

const initialFilters = { q: '', type: '', modality: '', status: '' };

export default function EventsPage() {
  const navigate = useNavigate();
  const { notify } = useNotification();
  const [filters, setFilters] = useState(initialFilters);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { data, loading, error, reload } = useApi(
    () => listEvents(filters),
    [filters.q, filters.type, filters.modality, filters.status],
  );

  const events = data ?? [];

  const updateFilter = (field) => (event) => {
    setFilters((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleDelete = async () => {
    if (!eventToDelete) return;
    setDeleting(true);
    try {
      await deleteEvent(eventToDelete.id);
      notify('Evento eliminado correctamente.');
      setEventToDelete(null);
      reload();
    } catch (err) {
      notify(extractApiError(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Eventos académicos"
        subtitle="Conferencias, talleres, seminarios y congresos disponibles."
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            component={RouterLink}
            to="/eventos/nuevo"
          >
            Nuevo evento
          </Button>
        }
      />

      <Paper sx={{ p: 2, mb: 3 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr 1fr 1fr' },
            gap: 2,
          }}
        >
          <SearchBar
            value={filters.q}
            onChange={(value) => setFilters((current) => ({ ...current, q: value }))}
            placeholder="Buscar por título, expositor o lugar…"
          />
          <TextField select size="small" label="Tipo" value={filters.type} onChange={updateFilter('type')}>
            <MenuItem value="">Todos</MenuItem>
            {EVENT_TYPES.map((type) => (
              <MenuItem key={type} value={type}>
                {type}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Modalidad"
            value={filters.modality}
            onChange={updateFilter('modality')}
          >
            <MenuItem value="">Todas</MenuItem>
            {MODALITIES.map((modality) => (
              <MenuItem key={modality} value={modality}>
                {modality}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Estado"
            value={filters.status}
            onChange={updateFilter('status')}
          >
            <MenuItem value="">Todos</MenuItem>
            {EVENT_STATUS.map((status) => (
              <MenuItem key={status} value={status}>
                {status}
              </MenuItem>
            ))}
          </TextField>
        </Box>
      </Paper>

      {loading && <Loading />}
      {!loading && error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && events.length === 0 && (
        <EmptyState
          icon={<EventBusyIcon />}
          title="No se encontraron eventos"
          message="Pruebe con otros filtros o registre un nuevo evento académico."
          action={
            <Button variant="contained" component={RouterLink} to="/eventos/nuevo" startIcon={<AddIcon />}>
              Registrar evento
            </Button>
          }
        />
      )}

      {!loading && !error && events.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', xl: 'repeat(3, 1fr)' },
            gap: 2.5,
          }}
        >
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onView={(item) => navigate(`/eventos/${item.id}`)}
              onEdit={(item) => navigate(`/eventos/${item.id}/editar`)}
              onDelete={setEventToDelete}
            />
          ))}
        </Box>
      )}

      <ConfirmDialog
        open={Boolean(eventToDelete)}
        title="Eliminar evento"
        message={`¿Seguro que desea eliminar "${eventToDelete?.title}"? También se eliminarán sus inscripciones.`}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setEventToDelete(null)}
      />
    </Box>
  );
}

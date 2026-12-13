import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import AddIcon from '@mui/icons-material/Add';
import GroupsIcon from '@mui/icons-material/Groups';
import PageHeader from '../components/common/PageHeader.jsx';
import SearchBar from '../components/common/SearchBar.jsx';
import Loading from '../components/common/Loading.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import ParticipantTable from '../components/participants/ParticipantTable.jsx';
import { deleteParticipant, listParticipants } from '../api/participants.js';
import { extractApiError } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import { useNotification } from '../context/NotificationContext.jsx';

export default function ParticipantsPage() {
  const navigate = useNavigate();
  const { notify } = useNotification();
  const [query, setQuery] = useState('');
  const [participantToDelete, setParticipantToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { data, loading, error, reload } = useApi(
    () => listParticipants({ q: query }),
    [query],
  );

  const participants = data ?? [];

  const handleDelete = async () => {
    if (!participantToDelete) return;
    setDeleting(true);
    try {
      await deleteParticipant(participantToDelete.id);
      notify('Participante eliminado correctamente.');
      setParticipantToDelete(null);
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
        title="Participantes"
        subtitle="Estudiantes y docentes registrados en la plataforma."
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            component={RouterLink}
            to="/participantes/nuevo"
          >
            Nuevo participante
          </Button>
        }
      />

      <Paper sx={{ p: 2, mb: 3 }}>
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Buscar por nombre, correo, documento o programa…"
        />
      </Paper>

      {loading && <Loading label="Cargando participantes…" />}
      {!loading && error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && participants.length === 0 && (
        <EmptyState
          icon={<GroupsIcon />}
          title="Sin participantes"
          message="No se encontraron participantes con ese criterio de búsqueda."
          action={
            <Button variant="contained" component={RouterLink} to="/participantes/nuevo" startIcon={<AddIcon />}>
              Registrar participante
            </Button>
          }
        />
      )}

      {!loading && !error && participants.length > 0 && (
        <Paper>
          <ParticipantTable
            participants={participants}
            onEdit={(participant) => navigate(`/participantes/${participant.id}/editar`)}
            onDelete={setParticipantToDelete}
          />
        </Paper>
      )}

      <ConfirmDialog
        open={Boolean(participantToDelete)}
        title="Eliminar participante"
        message={`¿Seguro que desea eliminar a "${participantToDelete?.name}"? También se eliminarán sus inscripciones.`}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setParticipantToDelete(null)}
      />
    </Box>
  );
}

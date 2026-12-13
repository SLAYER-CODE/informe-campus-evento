import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PageHeader from '../components/common/PageHeader.jsx';
import Loading from '../components/common/Loading.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import ParticipantForm from '../components/participants/ParticipantForm.jsx';
import {
  createParticipant,
  getParticipant,
  updateParticipant,
} from '../api/participants.js';
import { extractApiError } from '../api/client.js';
import { useNotification } from '../context/NotificationContext.jsx';
import { EMPTY_PARTICIPANT } from '../utils/constants.js';

export default function ParticipantFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { notify } = useNotification();

  const [initialValues, setInitialValues] = useState(EMPTY_PARTICIPANT);
  const [loadingParticipant, setLoadingParticipant] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  useEffect(() => {
    if (!isEdit) return undefined;
    let active = true;
    setLoadingParticipant(true);

    getParticipant(id)
      .then((participant) => {
        if (!active) return;
        setInitialValues({
          name: participant.name,
          email: participant.email,
          documentId: participant.documentId,
          role: participant.role,
          program: participant.program,
          phone: participant.phone ?? '',
        });
      })
      .catch((err) => active && setLoadError(extractApiError(err)))
      .finally(() => active && setLoadingParticipant(false));

    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleSubmit = async (values) => {
    setSaving(true);
    setServerErrors({});
    try {
      if (isEdit) {
        await updateParticipant(id, values);
        notify('Participante actualizado correctamente.');
      } else {
        await createParticipant(values);
        notify('Participante registrado correctamente.');
      }
      navigate('/participantes');
    } catch (err) {
      if (err.response?.data?.errors) setServerErrors(err.response.data.errors);
      notify(extractApiError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title={isEdit ? 'Editar participante' : 'Nuevo participante'}
        subtitle={
          isEdit
            ? 'Actualice los datos del participante.'
            : 'Registre a un estudiante o docente para inscribirlo en eventos.'
        }
        action={
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/participantes')}>
            Volver
          </Button>
        }
      />

      {loadingParticipant && <Loading label="Cargando participante…" />}
      {!loadingParticipant && loadError && (
        <ErrorState message={loadError} onRetry={() => navigate('/participantes')} />
      )}
      {!loadingParticipant && !loadError && (
        <Paper sx={{ p: { xs: 2, md: 3 } }}>
          <ParticipantForm
            initialValues={initialValues}
            serverErrors={serverErrors}
            loading={saving}
            submitLabel={isEdit ? 'Guardar cambios' : 'Registrar participante'}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/participantes')}
          />
        </Paper>
      )}
    </Box>
  );
}

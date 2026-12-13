import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PageHeader from '../components/common/PageHeader.jsx';
import Loading from '../components/common/Loading.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import EventForm from '../components/events/EventForm.jsx';
import { createEvent, getEvent, updateEvent } from '../api/events.js';
import { extractApiError } from '../api/client.js';
import { useNotification } from '../context/NotificationContext.jsx';
import { EMPTY_EVENT } from '../utils/constants.js';

export default function EventFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { notify } = useNotification();

  const [initialValues, setInitialValues] = useState(EMPTY_EVENT);
  const [loadingEvent, setLoadingEvent] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  useEffect(() => {
    if (!isEdit) return undefined;
    let active = true;
    setLoadingEvent(true);

    getEvent(id)
      .then((event) => {
        if (!active) return;
        setInitialValues({
          title: event.title,
          type: event.type,
          description: event.description ?? '',
          date: event.date,
          startTime: event.startTime,
          endTime: event.endTime,
          location: event.location,
          modality: event.modality,
          capacity: event.capacity,
          speaker: event.speaker ?? '',
        });
      })
      .catch((err) => active && setLoadError(extractApiError(err)))
      .finally(() => active && setLoadingEvent(false));

    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleSubmit = async (values) => {
    setSaving(true);
    setServerErrors({});
    try {
      if (isEdit) {
        await updateEvent(id, values);
        notify('Evento actualizado correctamente.');
      } else {
        await createEvent(values);
        notify('Evento registrado correctamente.');
      }
      navigate('/eventos');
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
        title={isEdit ? 'Editar evento' : 'Nuevo evento'}
        subtitle={
          isEdit
            ? 'Actualice la información del evento académico.'
            : 'Complete los datos para registrar un evento académico.'
        }
        action={
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/eventos')}>
            Volver
          </Button>
        }
      />

      {loadingEvent && <Loading label="Cargando evento…" />}
      {!loadingEvent && loadError && (
        <ErrorState message={loadError} onRetry={() => navigate('/eventos')} />
      )}
      {!loadingEvent && !loadError && (
        <Paper sx={{ p: { xs: 2, md: 3 } }}>
          <EventForm
            initialValues={initialValues}
            serverErrors={serverErrors}
            loading={saving}
            submitLabel={isEdit ? 'Guardar cambios' : 'Registrar evento'}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/eventos')}
          />
        </Paper>
      )}
    </Box>
  );
}

import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { EMPTY_EVENT, EVENT_TYPES, MODALITIES } from '../../utils/constants.js';
import { hasErrors, validateEvent } from '../../utils/validators.js';

export default function EventForm({
  initialValues = EMPTY_EVENT,
  onSubmit,
  onCancel,
  submitLabel = 'Guardar evento',
  loading = false,
  serverErrors = {},
}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues(initialValues);
  }, [initialValues]);

  const setField = (field) => (event) => {
    const value = event.target.value;
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validation = validateEvent(values);
    if (hasErrors(validation)) {
      setErrors(validation);
      return;
    }
    onSubmit?.(values);
  };

  const fieldError = (field) => errors[field] || serverErrors[field];

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          gap: 2,
        }}
      >
        <TextField
          label="Título del evento"
          value={values.title}
          onChange={setField('title')}
          error={Boolean(fieldError('title'))}
          helperText={fieldError('title')}
          required
          sx={{ gridColumn: { sm: '1 / -1' } }}
        />

        <TextField select label="Tipo" value={values.type} onChange={setField('type')} required>
          {EVENT_TYPES.map((type) => (
            <MenuItem key={type} value={type}>
              {type}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          label="Modalidad"
          value={values.modality}
          onChange={setField('modality')}
        >
          {MODALITIES.map((modality) => (
            <MenuItem key={modality} value={modality}>
              {modality}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          label="Fecha"
          type="date"
          value={values.date}
          onChange={setField('date')}
          error={Boolean(fieldError('date'))}
          helperText={fieldError('date')}
          InputLabelProps={{ shrink: true }}
          required
        />

        <TextField
          label="Aforo"
          type="number"
          value={values.capacity}
          onChange={setField('capacity')}
          error={Boolean(fieldError('capacity'))}
          helperText={fieldError('capacity')}
          inputProps={{ min: 1 }}
          required
        />

        <TextField
          label="Hora de inicio"
          type="time"
          value={values.startTime}
          onChange={setField('startTime')}
          error={Boolean(fieldError('startTime'))}
          helperText={fieldError('startTime')}
          InputLabelProps={{ shrink: true }}
        />

        <TextField
          label="Hora de fin"
          type="time"
          value={values.endTime}
          onChange={setField('endTime')}
          error={Boolean(fieldError('endTime'))}
          helperText={fieldError('endTime')}
          InputLabelProps={{ shrink: true }}
        />

        <TextField
          label="Lugar"
          value={values.location}
          onChange={setField('location')}
          error={Boolean(fieldError('location'))}
          helperText={fieldError('location')}
          required
        />

        <TextField
          label="Expositor / responsable"
          value={values.speaker}
          onChange={setField('speaker')}
        />

        <TextField
          label="Descripción"
          value={values.description}
          onChange={setField('description')}
          multiline
          minRows={3}
          sx={{ gridColumn: { sm: '1 / -1' } }}
        />
      </Box>

      <Stack direction="row" spacing={1.5} justifyContent="flex-end" sx={{ mt: 3 }}>
        <Button onClick={onCancel} color="inherit" disabled={loading}>
          Cancelar
        </Button>
        <Button type="submit" variant="contained" disabled={loading}>
          {loading ? 'Guardando…' : submitLabel}
        </Button>
      </Stack>
    </Box>
  );
}

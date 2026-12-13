import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { EMPTY_PARTICIPANT, PARTICIPANT_ROLES } from '../../utils/constants.js';
import { hasErrors, validateParticipant } from '../../utils/validators.js';

export default function ParticipantForm({
  initialValues = EMPTY_PARTICIPANT,
  onSubmit,
  onCancel,
  submitLabel = 'Guardar participante',
  loading = false,
  serverErrors = {},
}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues(initialValues);
  }, [initialValues]);

  const setField = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validation = validateParticipant(values);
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
          label="Nombre completo"
          value={values.name}
          onChange={setField('name')}
          error={Boolean(fieldError('name'))}
          helperText={fieldError('name')}
          required
          sx={{ gridColumn: { sm: '1 / -1' } }}
        />

        <TextField
          label="Correo institucional"
          type="email"
          value={values.email}
          onChange={setField('email')}
          error={Boolean(fieldError('email'))}
          helperText={fieldError('email')}
          required
        />

        <TextField
          label="Documento de identidad"
          value={values.documentId}
          onChange={setField('documentId')}
          error={Boolean(fieldError('documentId'))}
          helperText={fieldError('documentId')}
          required
        />

        <TextField select label="Rol" value={values.role} onChange={setField('role')} required>
          {PARTICIPANT_ROLES.map((role) => (
            <MenuItem key={role} value={role}>
              {role}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          label="Programa académico"
          value={values.program}
          onChange={setField('program')}
          error={Boolean(fieldError('program'))}
          helperText={fieldError('program')}
          required
        />

        <TextField label="Teléfono" value={values.phone} onChange={setField('phone')} />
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

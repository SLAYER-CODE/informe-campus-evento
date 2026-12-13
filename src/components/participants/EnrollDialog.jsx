import { useEffect, useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export default function EnrollDialog({
  open,
  event,
  participants = [],
  enrolledIds = [],
  loading = false,
  onClose,
  onEnroll,
}) {
  const [selectedId, setSelectedId] = useState('');
  const [error, setError] = useState('');

  const available = participants.filter(
    (participant) => !enrolledIds.includes(participant.id),
  );

  useEffect(() => {
    if (open) {
      setSelectedId('');
      setError('');
    }
  }, [open]);

  const handleEnroll = () => {
    if (!selectedId) {
      setError('Seleccione un participante.');
      return;
    }
    onEnroll?.(selectedId);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Inscribir participante</DialogTitle>
      <DialogContent>
        {event && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Evento: <strong>{event.title}</strong>. Aforo disponible:{' '}
            {Math.max(event.capacity - enrolledIds.length, 0)}.
          </Typography>
        )}

        {available.length === 0 ? (
          <Alert severity="info">
            No hay participantes disponibles para inscribir. Registre uno nuevo primero.
          </Alert>
        ) : (
          <TextField
            select
            fullWidth
            label="Participante"
            value={selectedId}
            onChange={(event) => {
              setSelectedId(event.target.value);
              setError('');
            }}
            error={Boolean(error)}
            helperText={error}
            sx={{ mt: 1 }}
          >
            {available.map((participant) => (
              <MenuItem key={participant.id} value={participant.id}>
                {participant.name} — {participant.role}
              </MenuItem>
            ))}
          </TextField>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} color="inherit" disabled={loading}>
          Cancelar
        </Button>
        <Button
          onClick={handleEnroll}
          variant="contained"
          disabled={loading || available.length === 0}
        >
          {loading ? 'Inscribiendo…' : 'Inscribir'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

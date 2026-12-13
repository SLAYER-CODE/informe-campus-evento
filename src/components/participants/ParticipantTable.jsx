import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/Edit';
import { getInitials } from '../../utils/format.js';

export default function ParticipantTable({ participants, onEdit, onDelete }) {
  return (
    <TableContainer sx={{ overflowX: 'auto' }}>
      <Table sx={{ minWidth: 720 }}>
        <TableHead>
          <TableRow>
            <TableCell>Participante</TableCell>
            <TableCell>Documento</TableCell>
            <TableCell>Rol</TableCell>
            <TableCell>Programa</TableCell>
            <TableCell align="center">Inscripciones</TableCell>
            <TableCell align="right">Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {participants.map((participant) => (
            <TableRow key={participant.id} hover>
              <TableCell>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36, fontSize: 14 }}>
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
              <TableCell>{participant.documentId}</TableCell>
              <TableCell>
                <Chip
                  label={participant.role}
                  size="small"
                  color={participant.role === 'Docente' ? 'warning' : 'info'}
                  variant="outlined"
                />
              </TableCell>
              <TableCell>{participant.program}</TableCell>
              <TableCell align="center">{participant.enrolledCount ?? 0}</TableCell>
              <TableCell align="right">
                <IconButton
                  size="small"
                  aria-label={`Editar ${participant.name}`}
                  onClick={() => onEdit?.(participant)}
                >
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  color="error"
                  aria-label={`Eliminar ${participant.name}`}
                  onClick={() => onDelete?.(participant)}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

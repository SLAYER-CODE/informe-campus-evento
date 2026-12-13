import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <Box sx={{ textAlign: 'center', py: 10 }}>
      <Typography variant="h1" sx={{ fontSize: '4rem', color: 'primary.main' }}>
        404
      </Typography>
      <Typography variant="h3" gutterBottom>
        Página no encontrada
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        La ruta que buscás no existe en CampusEventos.
      </Typography>
      <Button variant="contained" component={RouterLink} to="/">
        Volver al panel
      </Button>
    </Box>
  );
}

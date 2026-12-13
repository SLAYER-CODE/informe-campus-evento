import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function EmptyState({ icon, title, message, action }) {
  return (
    <Box
      sx={{
        textAlign: 'center',
        py: 8,
        px: 2,
        border: '1px dashed #cfd8e0',
        borderRadius: 3,
        bgcolor: 'background.paper',
      }}
    >
      {icon && <Box sx={{ color: 'text.secondary', mb: 1, '& svg': { fontSize: 44 } }}>{icon}</Box>}
      <Typography variant="h3" gutterBottom>
        {title}
      </Typography>
      {message && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {message}
        </Typography>
      )}
      {action}
    </Box>
  );
}

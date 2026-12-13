import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';

export default function CapacityBar({ enrolled = 0, capacity = 0 }) {
  const percent = capacity > 0 ? Math.min(Math.round((enrolled / capacity) * 100), 100) : 0;
  const color = percent >= 90 ? 'error' : percent >= 70 ? 'warning' : 'secondary';

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="caption" color="text.secondary">
          Inscritos
        </Typography>
        <Typography variant="caption" fontWeight={600}>
          {enrolled} / {capacity}
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={percent}
        color={color}
        sx={{ height: 7, borderRadius: 4 }}
      />
    </Box>
  );
}

import { useMemo } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import EventIcon from '@mui/icons-material/Event';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import PeopleIcon from '@mui/icons-material/People';
import PageHeader from '../components/common/PageHeader.jsx';
import StatCard from '../components/common/StatCard.jsx';
import Loading from '../components/common/Loading.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import { getStats } from '../api/stats.js';
import { listEvents } from '../api/events.js';
import { useApi } from '../hooks/useApi.js';
import { formatDate, formatTime } from '../utils/format.js';

export default function DashboardPage() {
  const navigate = useNavigate();
  const stats = useApi(getStats, []);
  const events = useApi(() => listEvents(), []);

  const upcoming = useMemo(() => {
    const list = events.data ?? [];
    return list
      .filter((event) => event.status === 'Programado')
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 4);
  }, [events.data]);

  const maxTypeCount = useMemo(() => {
    const counts = stats.data?.byType ?? [];
    return Math.max(...counts.map((item) => item.count), 1);
  }, [stats.data]);

  const loading = stats.loading || events.loading;
  const error = stats.error || events.error;

  if (loading) return <Loading label="Cargando panel…" />;
  if (error) return <ErrorState message={error} onRetry={() => { stats.reload(); events.reload(); }} />;

  return (
    <Box>
      <PageHeader
        title="Panel de control"
        subtitle="Resumen de la actividad académica registrada en la plataforma."
        action={
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" startIcon={<AddIcon />} component={RouterLink} to="/participantes/nuevo">
              Participante
            </Button>
            <Button variant="contained" startIcon={<AddIcon />} component={RouterLink} to="/eventos/nuevo">
              Evento
            </Button>
          </Stack>
        }
      />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, 1fr)' },
          gap: 2,
          mb: 3,
        }}
      >
        <StatCard icon={<EventIcon />} label="Eventos registrados" value={stats.data?.totalEvents ?? 0} />
        <StatCard icon={<PeopleIcon />} label="Participantes" value={stats.data?.totalParticipants ?? 0} color="secondary.main" />
        <StatCard icon={<HowToRegIcon />} label="Inscripciones" value={stats.data?.totalEnrollments ?? 0} color="warning.main" />
        <StatCard
          icon={<EventAvailableIcon />}
          label="Próximos eventos"
          value={stats.data?.upcomingEvents ?? 0}
          color="#7b4bd1"
        />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.4fr 1fr' }, gap: 2 }}>
        <Card>
          <CardContent>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h3">Próximos eventos</Typography>
              <Button size="small" component={RouterLink} to="/eventos">
                Ver todos
              </Button>
            </Stack>

            {upcoming.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No hay eventos programados por el momento.
              </Typography>
            ) : (
              <Stack divider={<Divider flexItem />} spacing={1.5}>
                {upcoming.map((event) => (
                  <Stack
                    key={event.id}
                    direction="row"
                    spacing={2}
                    alignItems="center"
                    sx={{ cursor: 'pointer', py: 0.5 }}
                    onClick={() => navigate(`/eventos/${event.id}`)}
                  >
                    <Box
                      sx={{
                        width: 56,
                        borderRadius: 2,
                        bgcolor: 'rgba(15, 61, 92, 0.06)',
                        textAlign: 'center',
                        py: 0.75,
                        flexShrink: 0,
                      }}
                    >
                      <Typography variant="caption" color="text.secondary" display="block">
                        {formatDate(event.date).split(' de ')[0]}
                      </Typography>
                      <Typography variant="body2" fontWeight={700} sx={{ textTransform: 'capitalize' }}>
                        {formatDate(event.date).split(' de ')[1]}
                      </Typography>
                    </Box>
                    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                      <Typography variant="body2" fontWeight={600} noWrap>
                        {event.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatTime(event.startTime)} · {event.location}
                      </Typography>
                    </Box>
                    <StatusBadge status={event.status} />
                  </Stack>
                ))}
              </Stack>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h3" gutterBottom>
              Uso del aforo
            </Typography>
            <Typography variant="h1" sx={{ mb: 0.5 }}>
              {stats.data?.capacityUsage ?? 0}%
            </Typography>
            <LinearProgress
              variant="determinate"
              value={stats.data?.capacityUsage ?? 0}
              color="secondary"
              sx={{ height: 8, borderRadius: 4, mb: 3 }}
            />

            <Typography variant="h4" gutterBottom>
              Eventos por tipo
            </Typography>
            <Stack spacing={1.5}>
              {(stats.data?.byType ?? []).map((item) => (
                <Box key={item.type}>
                  <Stack direction="row" justifyContent="space-between" mb={0.5}>
                    <Typography variant="body2">{item.type}</Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {item.count}
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={(item.count / maxTypeCount) * 100}
                    sx={{ height: 6, borderRadius: 4 }}
                  />
                </Box>
              ))}
            </Stack>
          </CardContent>
        </Card>
      </Box>

      <Box sx={{ mt: 3 }}>
        <Chip
          label="Los datos se actualizan en tiempo real desde la API REST"
          size="small"
          color="secondary"
          variant="outlined"
        />
      </Box>
    </Box>
  );
}

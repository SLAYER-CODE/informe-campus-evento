import { Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import EventsPage from './pages/EventsPage.jsx';
import EventFormPage from './pages/EventFormPage.jsx';
import EventDetailPage from './pages/EventDetailPage.jsx';
import ParticipantsPage from './pages/ParticipantsPage.jsx';
import ParticipantFormPage from './pages/ParticipantFormPage.jsx';
import EnrollmentsPage from './pages/EnrollmentsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="eventos" element={<EventsPage />} />
        <Route path="eventos/nuevo" element={<EventFormPage />} />
        <Route path="eventos/:id" element={<EventDetailPage />} />
        <Route path="eventos/:id/editar" element={<EventFormPage />} />
        <Route path="participantes" element={<ParticipantsPage />} />
        <Route path="participantes/nuevo" element={<ParticipantFormPage />} />
        <Route path="participantes/:id/editar" element={<ParticipantFormPage />} />
        <Route path="inscripciones" element={<EnrollmentsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

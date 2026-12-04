
import { Container } from 'react-bootstrap';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

import NavbarApp from './components/NavbarApp';
import CrudEntidadPage from './pages/CrudEntidadPage';
import InicioPage from './pages/InicioPage';
import PlanesPage from './pages/PlanesPage';
import SociosPage from './pages/SociosPage';
import ReservasPage from './pages/ReservasPage';

export default function App() {
  return (
    <BrowserRouter>
      <NavbarApp titulo="Pulso Urbano Gym" />

      <Container>
        <Routes>
          <Route path="/" element={<InicioPage />} />
          <Route path="/sucursales" element={<CrudEntidadPage />} />
          <Route path="/planes" element={<PlanesPage />} />
          <Route path="/socios" element={<SociosPage />} />
          <Route path="/reservas" element={<ReservasPage />} />
        </Routes>
      </Container>
    </BrowserRouter>
  );
}

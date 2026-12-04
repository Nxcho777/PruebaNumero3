
import { Container, Nav, Navbar } from 'react-bootstrap';
import { Link, NavLink } from 'react-router-dom';

export default function NavbarApp({ titulo }) {
  return (
    <Navbar bg="dark" variant="dark" expand="lg">
      <Container>
        <Navbar.Brand as={Link} to="/">
          {titulo}
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="navbar-menu" />

        <Navbar.Collapse id="navbar-menu">
          <Nav>
            <Nav.Link as={NavLink} to="/" end>
              Inicio
            </Nav.Link>

            <Nav.Link as={NavLink} to="/sucursales">
              Sucursales
            </Nav.Link>

            <Nav.Link as={NavLink} to="/planes">
              Planes
            </Nav.Link>

            <Nav.Link as={NavLink} to="/socios">
              Socios
            </Nav.Link>

            <Nav.Link as={NavLink} to="/reservas">
              Reservas
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

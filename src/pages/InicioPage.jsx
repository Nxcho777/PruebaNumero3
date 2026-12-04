import { Button, Card, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function InicioPage() {
  const modulos = [
    {
      titulo: 'Sucursales',
      descripcion: 'Administra las sedes del gimnasio.',
      ruta: '/sucursales',
      icono: '🏢',
    },
    {
      titulo: 'Planes de Membresía',
      descripcion: 'Gestiona los planes disponibles.',
      ruta: '/planes',
      icono: '📋',
    },
    {
      titulo: 'Gestión de Socios',
      descripcion: 'Registra y administra los socios.',
      ruta: '/socios',
      icono: '👥',
    },
    {
      titulo: 'Reservas de Clases',
      descripcion: 'Gestiona las reservas y los cupos.',
      ruta: '/reservas',
      icono: '📅',
    },
  ];

  return (
    <div className="py-4">
      <div className="bg-dark text-white rounded p-5 mb-4">
        <h1>Pulso Urbano Gym</h1>
        <p className="lead mb-0">
          Sistema de gestión integral del gimnasio.
        </p>
      </div>

      <h3 className="mb-4">Panel de Administración</h3>

      <Row className="g-4">
        {modulos.map((modulo) => (
          <Col xs={12} md={6} key={modulo.ruta}>
            <Card className="h-100 shadow-sm">
              <Card.Body>
                <h2>{modulo.icono}</h2>
                <Card.Title>{modulo.titulo}</Card.Title>
                <Card.Text>
                  {modulo.descripcion}
                </Card.Text>
                <Button
                  as={Link}
                  to={modulo.ruta}
                  variant="dark"
                >
                  Ir al módulo
                </Button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
}

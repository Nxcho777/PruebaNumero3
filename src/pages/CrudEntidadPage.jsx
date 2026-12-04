
import { useEffect, useState } from 'react';
import {
  Button, Card, Col, Form, Row, Spinner, Table, Alert
} from 'react-bootstrap';
import { sucursalService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

export default function CrudEntidadPage() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const [formulario, setFormulario] = useState({
    nombre: '',
    comuna: '',
    direccion: '',
  });

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');
      const data = await sucursalService.listar();
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleChange = (e) => {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError('');
      setExito('');

      await sucursalService.crear(formulario);

      setFormulario({
        nombre: '',
        comuna: '',
        direccion: '',
      });

      setExito('Sucursal registrada correctamente.');
      await cargarDatos();

    } catch (err) {
      setError(err.message);
    }
  };

  const handleEliminar = async (id) => {
    try {
      setError('');
      setExito('');

      await sucursalService.eliminar(id);

      setExito('Sucursal eliminada correctamente.');
      await cargarDatos();

    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="py-4">
      <h2 className="mb-3">Gestión de Sucursales</h2>

      <AlertaError
        mensaje={error}
        onClose={() => setError('')}
      />

      {exito && (
        <Alert
          variant="success"
          dismissible
          onClose={() => setExito('')}
        >
          {exito}
        </Alert>
      )}

      <Row className="g-4">
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Header as="h5">
              Nueva Sucursal
            </Card.Header>

            <Card.Body>
              <Form onSubmit={handleSubmit}>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="nombre">
                    Nombre
                  </Form.Label>
                  <Form.Control
                    id="nombre"
                    name="nombre"
                    value={formulario.nombre}
                    onChange={handleChange}
                    placeholder="Ej: Pulso Urbano Centro"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="comuna">
                    Comuna
                  </Form.Label>
                  <Form.Control
                    id="comuna"
                    name="comuna"
                    value={formulario.comuna}
                    onChange={handleChange}
                    placeholder="Ej: Puerto Montt"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="direccion">
                    Dirección
                  </Form.Label>
                  <Form.Control
                    id="direccion"
                    name="direccion"
                    value={formulario.direccion}
                    onChange={handleChange}
                    placeholder="Ej: Av. Principal 123"
                  />
                </Form.Group>

                <Button
                  type="submit"
                  variant="success"
                  className="w-100"
                >
                  Guardar Registro
                </Button>

              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">
              Registros Existentes
            </Card.Header>

            <Card.Body>
              {cargando ? (
                <div className="text-center py-4">
                  <Spinner
                    animation="border"
                    role="status"
                  />
                </div>
              ) : (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Comuna</th>
                      <th>Dirección</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>

                  <tbody>
                    {items.length === 0 ? (
                      <tr>
                        <td
                          colSpan="5"
                          className="text-center text-muted"
                        >
                          No hay registros disponibles.
                        </td>
                      </tr>
                    ) : (
                      items.map((item) => (
                        <tr key={item.id}>
                          <td>{item.id}</td>
                          <td>{item.nombre}</td>
                          <td>{item.comuna}</td>
                          <td>{item.direccion}</td>
                          <td>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() =>
                                handleEliminar(item.id)
                              }
                            >
                              Eliminar
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

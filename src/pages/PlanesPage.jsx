
import { useEffect, useState } from 'react';
import {
  Button, Card, Col, Form, Row, Spinner, Table, Alert
} from 'react-bootstrap';
import { planService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

export default function PlanesPage() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const [formulario, setFormulario] = useState({
    nombre: '',
    precioMensual: '',
    clasesSemanalesMax: '',
  });

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');
      const data = await planService.listar();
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
    setError('');
    setExito('');

    const payload = {
      nombre: formulario.nombre.trim(),
      precioMensual: Number(formulario.precioMensual),
      clasesSemanalesMax: Number(formulario.clasesSemanalesMax),
    };

    if (!payload.nombre) {
      setError('El nombre del plan es obligatorio.');
      return;
    }

    if (payload.precioMensual < 1000) {
      setError('El precio mínimo es de $1.000.');
      return;
    }

    if (
      !Number.isInteger(payload.clasesSemanalesMax) ||
      payload.clasesSemanalesMax < 1
    ) {
      setError('Debe incluir al menos una clase semanal.');
      return;
    }

    try {
      setGuardando(true);

      await planService.crear(payload);

      setFormulario({
        nombre: '',
        precioMensual: '',
        clasesSemanalesMax: '',
      });

      setExito('Plan registrado correctamente.');
      await cargarDatos();

    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (id) => {
    try {
      setError('');
      setExito('');
      setGuardando(true);

      await planService.eliminar(id);

      setExito('Plan eliminado correctamente.');
      await cargarDatos();

    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const formatoPrecio = (precio) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
    }).format(precio);
  };

  return (
    <div className="py-4">
      <h2 className="mb-3">Planes de Membresía</h2>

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
            <Card.Header as="h5">Nuevo Plan</Card.Header>

            <Card.Body>
              <Form onSubmit={handleSubmit}>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="nombre">
                    Nombre del plan
                  </Form.Label>

                  <Form.Control
                    id="nombre"
                    name="nombre"
                    value={formulario.nombre}
                    onChange={handleChange}
                    placeholder="Ej: Plan Premium"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="precioMensual">
                    Precio mensual
                  </Form.Label>

                  <Form.Control
                    id="precioMensual"
                    name="precioMensual"
                    type="number"
                    min="1000"
                    value={formulario.precioMensual}
                    onChange={handleChange}
                    placeholder="Ej: 39990"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="clasesSemanalesMax">
                    Máximo de clases semanales
                  </Form.Label>

                  <Form.Control
                    id="clasesSemanalesMax"
                    name="clasesSemanalesMax"
                    type="number"
                    min="1"
                    step="1"
                    value={formulario.clasesSemanalesMax}
                    onChange={handleChange}
                    placeholder="Ej: 5"
                  />
                </Form.Group>

                <Button
                  type="submit"
                  variant="success"
                  className="w-100"
                  disabled={guardando}
                >
                  {guardando ? 'Procesando...' : 'Guardar Plan'}
                </Button>

              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">
              Planes Existentes
            </Card.Header>

            <Card.Body>
              {cargando ? (
                <div className="text-center py-4">
                  <Spinner animation="border" role="status" />
                </div>
              ) : (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Precio mensual</th>
                      <th>Clases semanales</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>

                  <tbody>
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center text-muted">
                          No hay planes disponibles.
                        </td>
                      </tr>
                    ) : (
                      items.map((item) => (
                        <tr key={item.id}>
                          <td>{item.id}</td>
                          <td>{item.nombre}</td>
                          <td>{formatoPrecio(item.precioMensual)}</td>
                          <td>{item.clasesSemanalesMax}</td>
                          <td>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              disabled={guardando}
                              onClick={() => handleEliminar(item.id)}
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

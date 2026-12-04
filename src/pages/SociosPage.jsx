
import { useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Form,
  Row,
  Spinner,
  Table,
} from 'react-bootstrap';

import { socioService, planService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

// Formatear automáticamente el RUT
const formatearRut = (valor) => {
  const limpio = valor
    .replace(/[^0-9kK]/g, '')
    .toUpperCase()
    .slice(0, 9);

  if (limpio.length <= 1) return limpio;

  const cuerpo = limpio.slice(0, -1);
  const dv = limpio.slice(-1);

  return cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '-' + dv;
};

// Validar el RUT mediante módulo 11
const validarRut = (rut) => {
  const limpio = rut
    .replace(/[.-]/g, '')
    .toUpperCase();

  if (!/^[0-9]{7,8}[0-9K]$/.test(limpio)) {
    return false;
  }

  const cuerpo = limpio.slice(0, -1);
  const dv = limpio.slice(-1);

  if (Number(cuerpo) === 0) return false;

  let suma = 0;
  let multiplicador = 2;

  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }

  const resultado = 11 - (suma % 11);

  const dvEsperado =
    resultado === 11
      ? '0'
      : resultado === 10
        ? 'K'
        : String(resultado);

  return dv === dvEsperado;
};

// Valores iniciales del formulario
const formularioInicial = {
  nombreCompleto: '',
  rut: '',
  email: '',
  planId: '',
};

export default function SociosPage() {
  const [socios, setSocios] = useState([]);
  const [planes, setPlanes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [formulario, setFormulario] = useState(formularioInicial);

  // Cargar socios y planes desde la API
  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');

      const [datosSocios, datosPlanes] = await Promise.all([
        socioService.listar(),
        planService.listar(),
      ]);

      setSocios(datosSocios);
      setPlanes(datosPlanes);
    } catch (err) {
      setError(err.message || 'Error al cargar los datos.');
    } finally {
      setCargando(false);
    }
  };

  // Cargar los datos al ingresar a la página
  useEffect(() => {
    cargarDatos();
  }, []);

  // Actualizar los campos del formulario
  const handleChange = (e) => {
    const { name, value } = e.target;

    const nuevoValor =
      name === 'rut' ? formatearRut(value) : value;

    setFormulario((prev) => ({
      ...prev,
      [name]: nuevoValor,
    }));
  };

  // Registrar un nuevo socio
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (procesando) return;

    setError('');
    setExito('');

    // Validar nombre completo
    if (formulario.nombreCompleto.trim().length < 2) {
      setError('Debe ingresar un nombre válido.');
      return;
    }

    // Validar RUT
    if (!validarRut(formulario.rut)) {
      setError('Debe ingresar un RUT válido.');
      return;
    }

    // Validar correo electrónico
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!regexEmail.test(formulario.email.trim())) {
      setError('Debe ingresar un correo electrónico válido.');
      return;
    }

    // Validar plan seleccionado
    const planSeleccionado = planes.some(
      (plan) => Number(plan.id) === Number(formulario.planId)
    );

    if (!formulario.planId || !planSeleccionado) {
      setError('Debe seleccionar un plan de membresía válido.');
      return;
    }

    try {
      setProcesando(true);

      const payload = {
        nombreCompleto: formulario.nombreCompleto.trim(),
        rut: formatearRut(formulario.rut),
        email: formulario.email.trim(),
        estadoMembresia: 'ACTIVO',
        plan: {
          id: Number(formulario.planId),
        },
      };

      await socioService.crear(payload);

      setFormulario(formularioInicial);
      setExito('Socio registrado correctamente.');

      await cargarDatos();
    } catch (err) {
      setError(err.message || 'Error al registrar el socio.');
    } finally {
      setProcesando(false);
    }
  };

  // Activar o suspender la membresía de un socio
  const handleCambiarEstado = async (socio) => {
    if (procesando) return;

    const nuevoEstado =
      socio.estadoMembresia === 'ACTIVO'
        ? 'SUSPENDIDO'
        : 'ACTIVO';

    try {
      setProcesando(true);
      setError('');
      setExito('');

      await socioService.cambiarEstado(
        socio.id,
        nuevoEstado
      );

      setExito(
        'Estado de membresía actualizado correctamente.'
      );

      await cargarDatos();
    } catch (err) {
      setError(
        err.message || 'Error al actualizar la membresía.'
      );
    } finally {
      setProcesando(false);
    }
  };

  // Contadores de socios
  const sociosActivos = socios.filter(
    (socio) => socio.estadoMembresia === 'ACTIVO'
  ).length;

  const sociosSuspendidos = socios.filter(
    (socio) => socio.estadoMembresia === 'SUSPENDIDO'
  ).length;

  return (
    <div className="mt-4">
      <h2 className="mb-4">Gestión de Socios</h2>

      {/* Alerta de errores */}
      <AlertaError
        mensaje={error}
        onClose={() => setError('')}
      />

      {/* Alerta de operación exitosa */}
      {exito && (
        <Alert
          variant="success"
          dismissible
          onClose={() => setExito('')}
        >
          {exito}
        </Alert>
      )}

      {/* Contadores de socios */}
      <Row className="g-3 mb-4">
        <Col xs={12} md={4}>
          <Card className="shadow-sm text-center h-100">
            <Card.Body>
              <h6 className="text-muted">
                Total de socios
              </h6>
              <h3>{socios.length}</h3>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} md={4}>
          <Card className="shadow-sm text-center h-100">
            <Card.Body>
              <h6 className="text-muted">
                Socios activos
              </h6>
              <h3 className="text-success">
                {sociosActivos}
              </h3>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} md={4}>
          <Card className="shadow-sm text-center h-100">
            <Card.Body>
              <h6 className="text-muted">
                Socios suspendidos
              </h6>
              <h3 className="text-danger">
                {sociosSuspendidos}
              </h3>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="g-4">
        {/* Formulario de registro */}
        <Col xs={12} lg={4}>
          <Card className="shadow-sm">
            <Card.Header as="h5">
              Nuevo Socio
            </Card.Header>

            <Card.Body>
              <Form onSubmit={handleSubmit}>
                {/* Nombre completo */}
                <Form.Group
                  className="mb-3"
                  controlId="nombreCompleto"
                >
                  <Form.Label>
                    Nombre completo
                  </Form.Label>

                  <Form.Control
                    type="text"
                    name="nombreCompleto"
                    value={formulario.nombreCompleto}
                    onChange={handleChange}
                    placeholder="Ej: Camila Valdés"
                    minLength={2}
                    disabled={procesando}
                    required
                  />
                </Form.Group>

                {/* RUT */}
                <Form.Group
                  className="mb-3"
                  controlId="rut"
                >
                  <Form.Label>RUT</Form.Label>

                  <Form.Control
                    type="text"
                    name="rut"
                    value={formulario.rut}
                    onChange={handleChange}
                    placeholder="Ej: 12.345.678-5"
                    maxLength={12}
                    isInvalid={
                      formulario.rut.length > 0 &&
                      !validarRut(formulario.rut)
                    }
                    isValid={validarRut(formulario.rut)}
                    disabled={procesando}
                    required
                  />

                  <Form.Control.Feedback type="invalid">
                    Ingrese un RUT válido.
                  </Form.Control.Feedback>

                  <Form.Control.Feedback type="valid">
                    RUT válido.
                  </Form.Control.Feedback>
                </Form.Group>

                {/* Correo electrónico */}
                <Form.Group
                  className="mb-3"
                  controlId="email"
                >
                  <Form.Label>
                    Correo electrónico
                  </Form.Label>

                  <Form.Control
                    type="email"
                    name="email"
                    value={formulario.email}
                    onChange={handleChange}
                    placeholder="Ej: socio@email.cl"
                    disabled={procesando}
                    required
                  />
                </Form.Group>

                {/* Plan de membresía */}
                <Form.Group
                  className="mb-3"
                  controlId="planId"
                >
                  <Form.Label>
                    Plan de membresía
                  </Form.Label>

                  <Form.Select
                    name="planId"
                    value={formulario.planId}
                    onChange={handleChange}
                    disabled={cargando || procesando}
                    required
                  >
                    <option value="">
                      Seleccione un plan
                    </option>

                    {planes.map((plan) => (
                      <option
                        key={plan.id}
                        value={plan.id}
                      >
                        {plan.nombre}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                {/* Advertencia si no existen planes */}
                {!cargando &&
                  !error &&
                  planes.length === 0 && (
                    <Alert variant="warning">
                      No existen planes de membresía
                      disponibles. Debe existir al menos
                      un plan para registrar un socio.
                    </Alert>
                  )}

                {/* Botón de registro */}
                <Button
                  type="submit"
                  variant="success"
                  className="w-100"
                  disabled={
                    procesando ||
                    cargando ||
                    planes.length === 0
                  }
                >
                  {procesando ? (
                    <>
                      <Spinner
                        as="span"
                        animation="border"
                        size="sm"
                        className="me-2"
                        aria-hidden="true"
                      />
                      Procesando...
                    </>
                  ) : (
                    'Registrar Socio'
                  )}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        {/* Listado de socios */}
        <Col xs={12} lg={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">
              Socios Registrados
            </Card.Header>

            <Card.Body>
              {cargando ? (
                <div className="text-center py-4">
                  <Spinner
                    animation="border"
                    variant="primary"
                    role="status"
                  />
                  <p className="mt-2 text-muted">
                    Cargando socios...
                  </p>
                </div>
              ) : (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>RUT</th>
                      <th>Correo</th>
                      <th>Plan</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>

                  <tbody>
                    {socios.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="text-center text-muted"
                        >
                          No hay socios registrados.
                        </td>
                      </tr>
                    ) : (
                      socios.map((socio) => (
                        <tr key={socio.id}>
                          <td>{socio.id}</td>

                          <td>
                            {socio.nombreCompleto}
                          </td>

                          <td>{socio.rut}</td>

                          <td>{socio.email}</td>

                          <td>
                            {socio.plan?.nombre || 'Sin plan'}
                          </td>

                          <td>
                            <Badge
                              bg={
                                socio.estadoMembresia === 'ACTIVO'
                                  ? 'success'
                                  : 'danger'
                              }
                            >
                              {socio.estadoMembresia}
                            </Badge>
                          </td>

                          <td>
                            <Button
                              size="sm"
                              disabled={procesando}
                              variant={
                                socio.estadoMembresia === 'ACTIVO'
                                  ? 'outline-danger'
                                  : 'outline-success'
                              }
                              onClick={() =>
                                handleCambiarEstado(socio)
                              }
                            >
                              {socio.estadoMembresia === 'ACTIVO'
                                ? 'Suspender'
                                : 'Activar'}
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

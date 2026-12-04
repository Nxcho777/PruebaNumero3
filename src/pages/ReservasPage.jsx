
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

import {
  socioService,
  claseService,
  reservaService,
} from '../api/entidadService';

import AlertaError from '../components/AlertaError';

// Valores iniciales del formulario
const formularioInicial = {
  socioId: '',
  claseId: '',
};

export default function ReservasPage() {
  const [socios, setSocios] = useState([]);
  const [clases, setClases] = useState([]);
  const [reservas, setReservas] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);

  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const [formulario, setFormulario] = useState(
    formularioInicial
  );

  // Cargar socios, clases y reservas desde la API
  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');

      const [
        datosSocios,
        datosClases,
        datosReservas,
      ] = await Promise.all([
        socioService.listar(),
        claseService.listar(),
        reservaService.listar(),
      ]);

      setSocios(datosSocios);
      setClases(datosClases);
      setReservas(datosReservas);
    } catch (err) {
      setError(
        err.message || 'Error al cargar los datos.'
      );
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

    setFormulario((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Obtener el socio seleccionado
  const socioSeleccionado = socios.find(
    (socio) =>
      Number(socio.id) === Number(formulario.socioId)
  );

  // Obtener la clase seleccionada
  const claseSeleccionada = clases.find(
    (clase) =>
      Number(clase.id) === Number(formulario.claseId)
  );

  // Registrar una nueva reserva
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (procesando) return;

    setError('');
    setExito('');

    if (!socioSeleccionado) {
      setError('Debe seleccionar un socio válido.');
      return;
    }

    if (!claseSeleccionada) {
      setError('Debe seleccionar una clase válida.');
      return;
    }

    try {
      setProcesando(true);

      const payload = {
        socio: {
          id: Number(formulario.socioId),
        },
        claseGrupal: {
          id: Number(formulario.claseId),
        },
      };

      await reservaService.crear(payload);

      setFormulario(formularioInicial);

      setExito(
        'Reserva confirmada correctamente. Se ha descontado un cupo.'
      );

      // Actualizar reservas y cupos desde el backend
      await cargarDatos();
    } catch (err) {
      setError(
        err.message || 'Error al registrar la reserva.'
      );
    } finally {
      setProcesando(false);
    }
  };

  // Cancelar una reserva existente
  const handleCancelar = async (reserva) => {
    if (procesando) return;

    const confirmar = window.confirm(
      '¿Está seguro de cancelar esta reserva?'
    );

    if (!confirmar) return;

    try {
      setProcesando(true);
      setError('');
      setExito('');

      await reservaService.cancelar(reserva.id);

      setExito(
        'Reserva cancelada correctamente. Se ha liberado un cupo.'
      );

      // Actualizar reservas y cupos desde el backend
      await cargarDatos();
    } catch (err) {
      setError(
        err.message || 'Error al cancelar la reserva.'
      );
    } finally {
      setProcesando(false);
    }
  };

  // Contadores de reservas
  const reservasConfirmadas = reservas.filter(
    (reserva) => reserva.estado === 'CONFIRMADA'
  ).length;

  const reservasCanceladas = reservas.filter(
    (reserva) => reserva.estado === 'CANCELADA'
  ).length;

  return (
    <div className="mt-4 mb-4">
      <h2 className="mb-4">
        Reservas de Clases
      </h2>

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

      {/* Contadores de reservas */}
      <Row className="g-3 mb-4">
        <Col xs={12} md={4}>
          <Card className="shadow-sm text-center h-100">
            <Card.Body>
              <h6 className="text-muted">
                Total de reservas
              </h6>

              <h3>{reservas.length}</h3>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} md={4}>
          <Card className="shadow-sm text-center h-100">
            <Card.Body>
              <h6 className="text-muted">
                Reservas confirmadas
              </h6>

              <h3 className="text-success">
                {reservasConfirmadas}
              </h3>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} md={4}>
          <Card className="shadow-sm text-center h-100">
            <Card.Body>
              <h6 className="text-muted">
                Reservas canceladas
              </h6>

              <h3 className="text-danger">
                {reservasCanceladas}
              </h3>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="g-4">
        {/* Formulario de reservas */}
        <Col xs={12} lg={4}>
          <Card className="shadow-sm">
            <Card.Header as="h5">
              Nueva Reserva
            </Card.Header>

            <Card.Body>
              <Form onSubmit={handleSubmit}>
                {/* Selector de socios */}
                <Form.Group
                  className="mb-3"
                  controlId="socioId"
                >
                  <Form.Label>Socio</Form.Label>

                  <Form.Select
                    name="socioId"
                    value={formulario.socioId}
                    onChange={handleChange}
                    disabled={cargando || procesando}
                    required
                  >
                    <option value="">
                      Seleccione un socio
                    </option>

                    {socios.map((socio) => (
                      <option
                        key={socio.id}
                        value={socio.id}
                      >
                        {socio.nombreCompleto} -{' '}
                        {socio.estadoMembresia}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                {/* Información del socio seleccionado */}
                {socioSeleccionado && (
                  <Alert
                    variant={
                      socioSeleccionado.estadoMembresia ===
                      'ACTIVO'
                        ? 'success'
                        : 'warning'
                    }
                  >
                    <strong>Estado de membresía:</strong>

                    <div>
                      {socioSeleccionado.estadoMembresia}
                    </div>

                    <div>
                      Plan:{' '}
                      {socioSeleccionado.plan?.nombre ||
                        'Sin plan'}
                    </div>

                    {socioSeleccionado.estadoMembresia !==
                      'ACTIVO' && (
                      <small>
                        El socio tiene su membresía
                        suspendida y no puede reservar.
                      </small>
                    )}
                  </Alert>
                )}

                {/* Selector de clases grupales */}
                <Form.Group
                  className="mb-3"
                  controlId="claseId"
                >
                  <Form.Label>
                    Clase grupal
                  </Form.Label>

                  <Form.Select
                    name="claseId"
                    value={formulario.claseId}
                    onChange={handleChange}
                    disabled={cargando || procesando}
                    required
                  >
                    <option value="">
                      Seleccione una clase
                    </option>

                    {clases.map((clase) => (
                      <option
                        key={clase.id}
                        value={clase.id}
                      >
                        {clase.disciplina} - {clase.horario}
                        {' '}({clase.cuposDisponibles} cupos)
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                {/* Información de la clase seleccionada */}
                {claseSeleccionada && (
                  <Alert
                    variant={
                      claseSeleccionada.cuposDisponibles > 0
                        ? 'info'
                        : 'warning'
                    }
                  >
                    <div className="mb-2">
                      <strong>
                        {claseSeleccionada.disciplina}
                      </strong>
                    </div>

                    <div>
                      Instructor:{' '}
                      {claseSeleccionada.instructor}
                    </div>

                    <div>
                      Horario:{' '}
                      {claseSeleccionada.horario}
                    </div>

                    <div>
                      Sucursal:{' '}
                      {claseSeleccionada.sucursal?.nombre ||
                        'No disponible'}
                    </div>

                    <div className="mt-2">
                      Cupos disponibles:{' '}

                      <Badge
                        bg={
                          claseSeleccionada.cuposDisponibles > 0
                            ? 'success'
                            : 'danger'
                        }
                      >
                        {claseSeleccionada.cuposDisponibles}
                      </Badge>
                    </div>

                    {claseSeleccionada.cuposDisponibles ===
                      0 && (
                      <small>
                        No quedan cupos disponibles.
                      </small>
                    )}
                  </Alert>
                )}

                {/* Advertencias por falta de datos */}
                {!cargando &&
                  !error &&
                  socios.length === 0 && (
                    <Alert variant="warning">
                      No existen socios registrados.
                      Debe registrar un socio primero.
                    </Alert>
                  )}

                {!cargando &&
                  !error &&
                  clases.length === 0 && (
                    <Alert variant="warning">
                      No existen clases grupales disponibles.
                    </Alert>
                  )}

                {/* Botón de reserva */}
                <Button
                  type="submit"
                  variant="success"
                  className="w-100"
                  disabled={
                    cargando ||
                    procesando ||
                    socios.length === 0 ||
                    clases.length === 0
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
                    'Reservar Cupo'
                  )}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        {/* Listado de reservas */}
        <Col xs={12} lg={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">
              Reservas Registradas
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
                    Cargando reservas...
                  </p>
                </div>
              ) : (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Socio</th>
                      <th>Clase</th>
                      <th>Horario</th>
                      <th>Fecha</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>

                  <tbody>
                    {reservas.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="text-center text-muted"
                        >
                          No hay reservas registradas.
                        </td>
                      </tr>
                    ) : (
                      reservas.map((reserva) => (
                        <tr key={reserva.id}>
                          <td>{reserva.id}</td>

                          <td>
                            {reserva.socio?.nombreCompleto}
                          </td>

                          <td>
                            {reserva.claseGrupal?.disciplina}
                          </td>

                          <td>
                            {reserva.claseGrupal?.horario}
                          </td>

                          <td>{reserva.fechaReserva}</td>

                          <td>
                            <Badge
                              bg={
                                reserva.estado ===
                                'CONFIRMADA'
                                  ? 'success'
                                  : 'danger'
                              }
                            >
                              {reserva.estado}
                            </Badge>
                          </td>

                          <td>
                            {reserva.estado ===
                            'CONFIRMADA' ? (
                              <Button
                                size="sm"
                                variant="outline-danger"
                                disabled={procesando}
                                onClick={() =>
                                  handleCancelar(reserva)
                                }
                              >
                                Cancelar
                              </Button>
                            ) : (
                              <span className="text-muted">
                                Sin acciones
                              </span>
                            )}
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

      {/* Listado de clases y disponibilidad */}
      <Card className="shadow-sm mt-4">
        <Card.Header as="h5">
          Disponibilidad de Clases Grupales
        </Card.Header>

        <Card.Body>
          {cargando ? (
            <div className="text-center py-3">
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
                  <th>Disciplina</th>
                  <th>Instructor</th>
                  <th>Horario</th>
                  <th>Sucursal</th>
                  <th>Cupos disponibles</th>
                  <th>Disponibilidad</th>
                </tr>
              </thead>

              <tbody>
                {clases.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="text-center text-muted"
                    >
                      No hay clases grupales registradas.
                    </td>
                  </tr>
                ) : (
                  clases.map((clase) => (
                    <tr key={clase.id}>
                      <td>{clase.id}</td>

                      <td>{clase.disciplina}</td>

                      <td>{clase.instructor}</td>

                      <td>{clase.horario}</td>

                      <td>
                        {clase.sucursal?.nombre ||
                          'No disponible'}
                      </td>

                      <td>
                        <Badge
                          bg={
                            clase.cuposDisponibles > 0
                              ? 'success'
                              : 'danger'
                          }
                        >
                          {clase.cuposDisponibles}
                        </Badge>
                      </td>

                      <td>
                        <Badge
                          bg={
                            clase.cuposDisponibles > 0
                              ? 'success'
                              : 'secondary'
                          }
                        >
                          {clase.cuposDisponibles > 0
                            ? 'Disponible'
                            : 'Sin cupos'}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}

import type {
  Cliente,
  Empleado,
  Tarifa,
  Ticket,
  TipoVehiculo,
  Ubicacion,
  Usuario,
} from "@/types";
import { calcularCosto } from "./tarifas";

function diasDesdeHoy(dias: number, hora = 10): string {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + dias);
  fecha.setHours(hora, 0, 0, 0);
  return fecha.toISOString();
}

/**
 * Las coordenadas del juego de datos son aproximadas: alcanzan para probar el
 * mapa y la hoja de ruta. Las direcciones que se cargan desde la aplicación se
 * geocodifican de verdad.
 */
function ubicacion(parcial: Partial<Ubicacion> & Pick<Ubicacion, "calle" | "numero" | "localidad">): Ubicacion {
  return {
    provincia: "CABA",
    codigoPostal: "",
    piso: "",
    depto: "",
    referencia: "",
    contacto: "",
    telefono: "",
    ...parcial,
  };
}

export const TIPOS_VEHICULO_SEED: TipoVehiculo[] = [
  {
    id: "veh_moto",
    nombre: "Moto 150cc",
    categoria: "moto",
    capacidadKg: 20,
    capacidadM3: 0.08,
    costoPorKm: 180,
    requiereLicencia: true,
    requierePatente: true,
    activo: true,
    descripcion: "Mensajería urbana y documentación.",
  },
  {
    id: "veh_bici",
    nombre: "Bicicleta",
    categoria: "bicicleta",
    capacidadKg: 8,
    capacidadM3: 0.04,
    costoPorKm: 40,
    requiereLicencia: false,
    requierePatente: false,
    activo: true,
    descripcion: "Radio céntrico, envíos livianos.",
  },
  {
    id: "veh_auto",
    nombre: "Auto",
    categoria: "auto",
    capacidadKg: 150,
    capacidadM3: 0.4,
    costoPorKm: 320,
    requiereLicencia: true,
    requierePatente: true,
    activo: true,
    descripcion: "Encomiendas medianas y viajes con espera.",
  },
  {
    id: "veh_utilitario",
    nombre: "Utilitario (Kangoo)",
    categoria: "utilitario",
    capacidadKg: 650,
    capacidadM3: 3,
    costoPorKm: 520,
    requiereLicencia: true,
    requierePatente: true,
    activo: true,
    descripcion: "Distribución de bultos y repartos programados.",
  },
  {
    id: "veh_camioneta",
    nombre: "Camioneta con caja",
    categoria: "camioneta",
    capacidadKg: 1200,
    capacidadM3: 8,
    costoPorKm: 780,
    requiereLicencia: true,
    requierePatente: true,
    activo: true,
    descripcion: "Fletes y mudanzas chicas.",
  },
];

export const EMPLEADOS_SEED: Empleado[] = [
  {
    id: "emp_001",
    legajo: "C-001",
    nombre: "Martín",
    apellido: "Gómez",
    dni: "32456789",
    cuil: "20-32456789-4",
    fechaNacimiento: "1986-04-12",
    telefono: "11 5544-2210",
    email: "martin.gomez@cadeteria.com",
    direccion: ubicacion({ calle: "Av. Rivadavia", numero: "5230", localidad: "CABA", codigoPostal: "C1424CEU", lat: -34.619735, lng: -58.439384 }),
    contactoEmergencia: "Laura Gómez",
    telefonoEmergencia: "11 5544-9911",
    rol: "cadete",
    estado: "activo",
    fechaIngreso: "2021-03-01",
    comisionPorcentaje: 35,
    tipoVehiculoId: "veh_moto",
    patente: "A123BCD",
    licenciaNumero: "32456789",
    licenciaVencimiento: "2027-04-12",
    seguroVencimiento: "2026-11-30",
  },
  {
    id: "emp_002",
    legajo: "C-002",
    nombre: "Sofía",
    apellido: "Ramírez",
    dni: "38112900",
    cuil: "27-38112900-1",
    fechaNacimiento: "1994-09-30",
    telefono: "11 6633-1188",
    email: "sofia.ramirez@cadeteria.com",
    direccion: ubicacion({ calle: "Bolívar", numero: "880", localidad: "CABA", codigoPostal: "C1100AAF", lat: -34.618203, lng: -58.372988 }),
    contactoEmergencia: "Pedro Ramírez",
    telefonoEmergencia: "11 6633-4400",
    rol: "cadete",
    estado: "activo",
    fechaIngreso: "2022-07-15",
    comisionPorcentaje: 32,
    tipoVehiculoId: "veh_bici",
  },
  {
    id: "emp_003",
    legajo: "C-003",
    nombre: "Diego",
    apellido: "Sosa",
    dni: "29887654",
    cuil: "20-29887654-9",
    fechaNacimiento: "1982-01-22",
    telefono: "11 4477-6655",
    email: "diego.sosa@cadeteria.com",
    direccion: ubicacion({ calle: "Mitre", numero: "1450", localidad: "San Isidro", provincia: "Buenos Aires", codigoPostal: "1642", lat: -34.458597, lng: -58.506941 }),
    contactoEmergencia: "Ana Sosa",
    telefonoEmergencia: "11 4477-2323",
    rol: "cadete",
    estado: "activo",
    fechaIngreso: "2020-11-02",
    comisionPorcentaje: 38,
    tipoVehiculoId: "veh_utilitario",
    patente: "AC456FG",
    licenciaNumero: "29887654",
    licenciaVencimiento: "2026-09-15",
    seguroVencimiento: "2026-08-31",
  },
  {
    id: "emp_004",
    legajo: "A-001",
    nombre: "Carolina",
    apellido: "Ferreyra",
    dni: "35009122",
    cuil: "27-35009122-3",
    fechaNacimiento: "1990-06-05",
    telefono: "11 3322-7788",
    email: "carolina.ferreyra@cadeteria.com",
    direccion: ubicacion({ calle: "Av. Corrientes", numero: "2410", localidad: "CABA", codigoPostal: "C1046AAP", lat: -34.604786, lng: -58.401013 }),
    contactoEmergencia: "Julián Ferreyra",
    telefonoEmergencia: "11 3322-5566",
    rol: "administrativo",
    estado: "activo",
    fechaIngreso: "2019-02-18",
    comisionPorcentaje: 0,
  },
  {
    id: "emp_005",
    legajo: "S-001",
    nombre: "Hernán",
    apellido: "Peralta",
    dni: "27665431",
    cuil: "20-27665431-7",
    fechaNacimiento: "1979-12-11",
    telefono: "11 2299-4411",
    email: "hernan.peralta@cadeteria.com",
    direccion: ubicacion({ calle: "Alsina", numero: "670", localidad: "Avellaneda", provincia: "Buenos Aires", codigoPostal: "1870", lat: -34.66828, lng: -58.37144 }),
    contactoEmergencia: "Marta Peralta",
    telefonoEmergencia: "11 2299-8877",
    rol: "supervisor",
    estado: "activo",
    fechaIngreso: "2018-05-07",
    comisionPorcentaje: 0,
  },
  {
    id: "emp_006",
    legajo: "C-004",
    nombre: "Lucas",
    apellido: "Quiroga",
    dni: "40221876",
    cuil: "20-40221876-2",
    fechaNacimiento: "1997-08-19",
    telefono: "11 7788-1212",
    email: "lucas.quiroga@cadeteria.com",
    direccion: ubicacion({ calle: "Rivadavia", numero: "300", localidad: "Quilmes", provincia: "Buenos Aires", codigoPostal: "B1878", lat: -34.721122, lng: -58.255613 }),
    contactoEmergencia: "Rosa Quiroga",
    telefonoEmergencia: "11 7788-3434",
    rol: "cadete",
    estado: "licencia",
    fechaIngreso: "2023-09-11",
    comisionPorcentaje: 30,
    tipoVehiculoId: "veh_moto",
    patente: "A987ZXC",
    licenciaNumero: "40221876",
    licenciaVencimiento: "2028-08-19",
  },
];


/**
 * Usuarios de demostración: el nombre de ingreso y la contraseña son iguales
 * (`admin`/`admin`, `cadete`/`cadete`, …) para poder probar cada rol sin buscar
 * credenciales. Ver la nota de `Usuario.clave`.
 */
function demo(usuario: string) {
  return { usuario, clave: usuario, activo: true };
}

export const USUARIOS_SEED: Usuario[] = [
  {
    id: "usr_001",
    ...demo("admin"),
    email: "hernan.peralta@cadeteria.com",
    nombre: "Hernán Peralta",
    rol: "admin",
    empleadoId: "emp_005",
  },
  {
    id: "usr_002",
    ...demo("operador"),
    email: "carolina.ferreyra@cadeteria.com",
    nombre: "Carolina Ferreyra",
    rol: "operador",
    empleadoId: "emp_004",
  },
  {
    id: "usr_003",
    ...demo("cadete"),
    email: "martin.gomez@cadeteria.com",
    nombre: "Martín Gómez",
    rol: "cadete",
    empleadoId: "emp_001",
  },
  {
    id: "usr_004",
    ...demo("cadete2"),
    email: "sofia.ramirez@cadeteria.com",
    nombre: "Sofía Ramírez",
    rol: "cadete",
    empleadoId: "emp_002",
  },
  {
    id: "usr_005",
    ...demo("cadete3"),
    email: "diego.sosa@cadeteria.com",
    nombre: "Diego Sosa",
    rol: "cadete",
    empleadoId: "emp_003",
  },
  {
    id: "usr_006",
    ...demo("cliente"),
    email: "mesa@alvarezabogados.com",
    nombre: "Álvarez Abogados",
    rol: "cliente",
    clienteId: "cli_001",
  },
  {
    id: "usr_007",
    ...demo("cliente2"),
    email: "compras@farmaciadelpuerto.com.ar",
    nombre: "Farmacia Del Puerto",
    rol: "cliente",
    clienteId: "cli_002",
  },
  {
    id: "usr_008",
    ...demo("cliente3"),
    email: "andrea.vera@gmail.com",
    nombre: "Andrea Vera",
    rol: "cliente",
    clienteId: "cli_004",
  },
];

export const CLIENTES_SEED: Cliente[] = [
  {
    id: "cli_001",
    codigo: "CL-0001",
    razonSocial: "Estudio Jurídico Álvarez & Asoc.",
    nombreFantasia: "Álvarez Abogados",
    tipo: "empresa",
    cuit: "30-71234567-8",
    condicionIva: "responsable_inscripto",
    contacto: "Mariana Álvarez",
    telefono: "11 4890-1122",
    email: "mesa@alvarezabogados.com",
    direccion: ubicacion({ calle: "Lavalle", numero: "1290", piso: "4", depto: "B", localidad: "CABA", codigoPostal: "C1013AAI", lat: -34.602725, lng: -58.385024 }),
    condicionPago: "cuenta_corriente",
    descuentoPorcentaje: 10,
    limiteCredito: 800000,
    activo: true,
    fechaAlta: "2021-06-01",
    observaciones: "Retiros diarios de cédulas en Tribunales.",
  },
  {
    id: "cli_002",
    codigo: "CL-0002",
    razonSocial: "Farmacia Del Puerto S.R.L.",
    tipo: "empresa",
    cuit: "30-70998877-1",
    condicionIva: "responsable_inscripto",
    contacto: "Gustavo Ledesma",
    telefono: "11 4311-9080",
    email: "compras@farmaciadelpuerto.com.ar",
    direccion: ubicacion({ calle: "Av. Alicia M. de Justo", numero: "1050", localidad: "CABA", codigoPostal: "C1107AAV", lat: -34.609811, lng: -58.366223 }),
    condicionPago: "cuenta_corriente",
    descuentoPorcentaje: 5,
    limiteCredito: 450000,
    activo: true,
    fechaAlta: "2022-02-14",
  },
  {
    id: "cli_003",
    codigo: "CL-0003",
    razonSocial: "Distribuidora Norte S.A.",
    tipo: "empresa",
    cuit: "33-69887766-9",
    condicionIva: "responsable_inscripto",
    contacto: "Pablo Iriarte",
    telefono: "11 4744-3311",
    email: "logistica@distnorte.com",
    direccion: ubicacion({ calle: "Colectora Panamericana", numero: "Km 34", localidad: "Garín", provincia: "Buenos Aires", codigoPostal: "B1621JUA", lat: -34.41761, lng: -58.7218 }),
    condicionPago: "cuenta_corriente",
    descuentoPorcentaje: 12,
    limiteCredito: 1500000,
    activo: true,
    fechaAlta: "2020-09-23",
    observaciones: "Repartos programados los martes y jueves.",
  },
  {
    id: "cli_004",
    codigo: "CL-0004",
    razonSocial: "Vera, Andrea",
    tipo: "particular",
    cuit: "27-33445566-0",
    condicionIva: "consumidor_final",
    contacto: "Andrea Vera",
    telefono: "11 6060-7070",
    email: "andrea.vera@gmail.com",
    direccion: ubicacion({ calle: "Gorriti", numero: "4455", piso: "2", localidad: "CABA", codigoPostal: "C1414DQC", lat: -34.593038, lng: -58.425572 }),
    condicionPago: "contado",
    descuentoPorcentaje: 0,
    limiteCredito: 0,
    activo: true,
    fechaAlta: "2024-05-30",
  },
];

export const TARIFAS_SEED: Tarifa[] = [
  {
    id: "tar_001",
    nombre: "Express CABA",
    tipoServicio: "express",
    zona: "caba",
    precioBase: 8500,
    kmIncluidos: 5,
    precioKmAdicional: 620,
    kgIncluidos: 5,
    precioKgAdicional: 380,
    seguroPorcentaje: 1.5,
    recargoRetornoPorcentaje: 60,
    activa: true,
  },
  {
    id: "tar_002",
    nombre: "Normal CABA",
    tipoServicio: "normal",
    zona: "caba",
    precioBase: 6200,
    kmIncluidos: 5,
    precioKmAdicional: 480,
    kgIncluidos: 5,
    precioKgAdicional: 300,
    seguroPorcentaje: 1,
    recargoRetornoPorcentaje: 50,
    activa: true,
  },
  {
    id: "tar_003",
    nombre: "Normal GBA Norte",
    tipoServicio: "normal",
    zona: "gba_norte",
    precioBase: 9800,
    kmIncluidos: 10,
    precioKmAdicional: 560,
    kgIncluidos: 5,
    precioKgAdicional: 330,
    seguroPorcentaje: 1,
    recargoRetornoPorcentaje: 50,
    activa: true,
  },
  {
    id: "tar_004",
    nombre: "Normal GBA Sur",
    tipoServicio: "normal",
    zona: "gba_sur",
    precioBase: 9800,
    kmIncluidos: 10,
    precioKmAdicional: 560,
    kgIncluidos: 5,
    precioKgAdicional: 330,
    seguroPorcentaje: 1,
    recargoRetornoPorcentaje: 50,
    activa: true,
  },
  {
    id: "tar_005",
    nombre: "Normal GBA Oeste",
    tipoServicio: "normal",
    zona: "gba_oeste",
    precioBase: 9800,
    kmIncluidos: 10,
    precioKmAdicional: 560,
    kgIncluidos: 5,
    precioKgAdicional: 330,
    seguroPorcentaje: 1,
    recargoRetornoPorcentaje: 50,
    activa: true,
  },
  {
    id: "tar_006",
    nombre: "Encomienda GBA Norte",
    tipoServicio: "encomienda",
    zona: "gba_norte",
    precioBase: 14500,
    kmIncluidos: 15,
    precioKmAdicional: 700,
    kgIncluidos: 20,
    precioKgAdicional: 260,
    seguroPorcentaje: 2,
    recargoRetornoPorcentaje: 40,
    activa: true,
  },
  {
    id: "tar_007",
    nombre: "Encomienda Interior",
    tipoServicio: "encomienda",
    zona: "interior",
    precioBase: 32000,
    kmIncluidos: 50,
    precioKmAdicional: 420,
    kgIncluidos: 25,
    precioKgAdicional: 240,
    seguroPorcentaje: 2.5,
    recargoRetornoPorcentaje: 35,
    activa: true,
  },
  {
    id: "tar_008",
    nombre: "Programado CABA",
    tipoServicio: "programado",
    zona: "caba",
    precioBase: 5400,
    kmIncluidos: 6,
    precioKmAdicional: 420,
    kgIncluidos: 10,
    precioKgAdicional: 250,
    seguroPorcentaje: 1,
    recargoRetornoPorcentaje: 45,
    activa: true,
  },
];

interface TicketSeed {
  id: string;
  numero: string;
  clienteId: string;
  cadeteId?: string;
  tipoServicio: Ticket["tipoServicio"];
  zona: Ticket["zona"];
  estado: Ticket["estado"];
  prioridad: Ticket["prioridad"];
  origen: Ubicacion;
  destino: Ubicacion;
  fechaRetiro: string;
  fechaEntregaEstimada?: string;
  fechaEntregaReal?: string;
  bultos: number;
  pesoKg: number;
  distanciaKm: number;
  valorDeclarado: number;
  requiereRetorno: boolean;
  descripcion: string;
  formaPago: Ticket["formaPago"];
  receptorNombre?: string;
  motivoNoEntrega?: string;
  retornoConfirmado?: string;
}

const TICKETS_BASE: TicketSeed[] = [
  {
    id: "tic_001",
    numero: "ENV-1001",
    clienteId: "cli_001",
    cadeteId: "emp_001",
    tipoServicio: "express",
    zona: "caba",
    estado: "entregado",
    prioridad: "alta",
    origen: ubicacion({ calle: "Lavalle", numero: "1290", piso: "4", localidad: "CABA", codigoPostal: "C1013AAI", contacto: "Mariana Álvarez", telefono: "11 4890-1122", lat: -34.602725, lng: -58.385024 }),
    destino: ubicacion({ calle: "Talcahuano", numero: "550", localidad: "CABA", codigoPostal: "C1013AAI", contacto: "Mesa de entradas", telefono: "11 4370-4600", lat: -34.602129, lng: -58.385345 }),
    fechaRetiro: diasDesdeHoy(-2, 9),
    fechaEntregaEstimada: diasDesdeHoy(-2, 11),
    fechaEntregaReal: diasDesdeHoy(-2, 11),
    bultos: 1,
    pesoKg: 0.5,
    distanciaKm: 3.2,
    valorDeclarado: 0,
    requiereRetorno: true,
    descripcion: "Cédula judicial con cargo.",
    formaPago: "cuenta_corriente",
    receptorNombre: "R. Britos",
    // Envío viejo ya cerrado: el retorno se cumplió el mismo día.
    retornoConfirmado: diasDesdeHoy(-2, 13),
  },
  {
    id: "tic_002",
    numero: "ENV-1002",
    clienteId: "cli_002",
    cadeteId: "emp_002",
    tipoServicio: "normal",
    zona: "caba",
    estado: "entregado",
    prioridad: "normal",
    origen: ubicacion({ calle: "Av. Alicia M. de Justo", numero: "1050", localidad: "CABA", codigoPostal: "C1107AAV", contacto: "Gustavo Ledesma", lat: -34.609811, lng: -58.366223 }),
    destino: ubicacion({ calle: "Perú", numero: "310", localidad: "CABA", codigoPostal: "C1067AAF", contacto: "Recepción", lat: -34.611599, lng: -58.374721 }),
    fechaRetiro: diasDesdeHoy(-1, 14),
    fechaEntregaEstimada: diasDesdeHoy(-1, 18),
    fechaEntregaReal: diasDesdeHoy(-1, 17),
    bultos: 2,
    pesoKg: 3,
    distanciaKm: 2.4,
    valorDeclarado: 45000,
    requiereRetorno: false,
    descripcion: "Medicamentos refrigerados.",
    formaPago: "cuenta_corriente",
    receptorNombre: "L. Fernández",
  },
  {
    id: "tic_003",
    numero: "ENV-1003",
    clienteId: "cli_003",
    cadeteId: "emp_003",
    tipoServicio: "encomienda",
    zona: "gba_norte",
    estado: "en_transito",
    prioridad: "normal",
    origen: ubicacion({ calle: "Colectora Panamericana", numero: "Km 34", localidad: "Garín", provincia: "Buenos Aires", codigoPostal: "B1621JUA", contacto: "Depósito", lat: -34.41761, lng: -58.7218 }),
    destino: ubicacion({ calle: "Av. Centenario", numero: "1200", localidad: "San Isidro", provincia: "Buenos Aires", codigoPostal: "B1642", contacto: "Sucursal Norte", lat: -34.465933, lng: -58.521619 }),
    fechaRetiro: diasDesdeHoy(0, 8),
    fechaEntregaEstimada: diasDesdeHoy(0, 16),
    bultos: 6,
    pesoKg: 48,
    distanciaKm: 27,
    valorDeclarado: 380000,
    requiereRetorno: false,
    descripcion: "6 cajas de mercadería general.",
    formaPago: "cuenta_corriente",
  },
  {
    id: "tic_004",
    numero: "ENV-1004",
    clienteId: "cli_004",
    tipoServicio: "normal",
    zona: "caba",
    estado: "pendiente",
    prioridad: "normal",
    origen: ubicacion({ calle: "Gorriti", numero: "4455", piso: "2", localidad: "CABA", codigoPostal: "C1414DQC", contacto: "Andrea Vera", telefono: "11 6060-7070", lat: -34.593038, lng: -58.425572 }),
    destino: ubicacion({ calle: "Av. Cabildo", numero: "2200", localidad: "CABA", codigoPostal: "C1428AAQ", contacto: "Portería", lat: -34.561251, lng: -58.457604 }),
    fechaRetiro: diasDesdeHoy(0, 17),
    bultos: 1,
    pesoKg: 2,
    distanciaKm: 8.5,
    valorDeclarado: 120000,
    requiereRetorno: false,
    descripcion: "Notebook en caja original.",
    formaPago: "efectivo_origen",
  },
  {
    id: "tic_005",
    numero: "ENV-1005",
    clienteId: "cli_001",
    cadeteId: "emp_001",
    tipoServicio: "express",
    zona: "caba",
    estado: "asignado",
    prioridad: "alta",
    origen: ubicacion({ calle: "Lavalle", numero: "1290", piso: "4", localidad: "CABA", codigoPostal: "C1013AAI", contacto: "Mariana Álvarez", lat: -34.602725, lng: -58.385024 }),
    destino: ubicacion({ calle: "Uruguay", numero: "714", localidad: "CABA", codigoPostal: "C1055AAQ", contacto: "Dr. Sanguinetti", lat: -34.600352, lng: -58.386854 }),
    fechaRetiro: diasDesdeHoy(0, 15),
    fechaEntregaEstimada: diasDesdeHoy(0, 17),
    bultos: 1,
    pesoKg: 0.3,
    distanciaKm: 2.1,
    valorDeclarado: 0,
    requiereRetorno: true,
    descripcion: "Escritura para firma.",
    formaPago: "cuenta_corriente",
  },
  {
    id: "tic_006",
    numero: "ENV-1006",
    clienteId: "cli_003",
    cadeteId: "emp_003",
    tipoServicio: "encomienda",
    zona: "interior",
    estado: "no_entregado",
    prioridad: "baja",
    origen: ubicacion({ calle: "Colectora Panamericana", numero: "Km 34", localidad: "Garín", provincia: "Buenos Aires", codigoPostal: "B1621JUA", lat: -34.41761, lng: -58.7218 }),
    destino: ubicacion({ calle: "San Martín", numero: "980", localidad: "Rosario", provincia: "Santa Fe", codigoPostal: "2000", contacto: "Sucursal Rosario", lat: -32.94898, lng: -60.63728 }),
    fechaRetiro: diasDesdeHoy(-3, 7),
    fechaEntregaEstimada: diasDesdeHoy(-1, 18),
    bultos: 12,
    pesoKg: 140,
    distanciaKm: 305,
    valorDeclarado: 950000,
    requiereRetorno: false,
    descripcion: "Pallet de insumos.",
    formaPago: "cuenta_corriente",
    motivoNoEntrega: "Sucursal cerrada al momento de la entrega.",
  },
  {
    id: "tic_007",
    numero: "ENV-1007",
    clienteId: "cli_002",
    cadeteId: "emp_002",
    tipoServicio: "programado",
    zona: "caba",
    estado: "retirado",
    prioridad: "normal",
    origen: ubicacion({ calle: "Av. Alicia M. de Justo", numero: "1050", localidad: "CABA", codigoPostal: "C1107AAV", lat: -34.609811, lng: -58.366223 }),
    destino: ubicacion({ calle: "Defensa", numero: "1200", localidad: "CABA", codigoPostal: "C1065AAR", contacto: "Depósito 2", lat: -34.621666, lng: -58.371289 }),
    fechaRetiro: diasDesdeHoy(0, 11),
    fechaEntregaEstimada: diasDesdeHoy(0, 13),
    bultos: 4,
    pesoKg: 12,
    distanciaKm: 4.8,
    valorDeclarado: 60000,
    requiereRetorno: false,
    descripcion: "Reposición de góndola.",
    formaPago: "cuenta_corriente",
  },
  {
    id: "tic_008",
    numero: "ENV-1008",
    clienteId: "cli_004",
    tipoServicio: "normal",
    zona: "gba_sur",
    estado: "cancelado",
    prioridad: "baja",
    origen: ubicacion({ calle: "Gorriti", numero: "4455", localidad: "CABA", codigoPostal: "C1414DQC", lat: -34.593038, lng: -58.425572 }),
    destino: ubicacion({ calle: "Av. Hipólito Yrigoyen", numero: "8500", localidad: "Lomas de Zamora", provincia: "Buenos Aires", codigoPostal: "B1832", lat: -34.75439, lng: -58.401079 }),
    fechaRetiro: diasDesdeHoy(-1, 10),
    bultos: 1,
    pesoKg: 1,
    distanciaKm: 22,
    valorDeclarado: 0,
    requiereRetorno: false,
    descripcion: "Sobre con documentación.",
    formaPago: "efectivo_destino",
  },
  {
    id: "tic_009",
    numero: "ENV-1009",
    clienteId: "cli_001",
    cadeteId: "emp_001",
    tipoServicio: "express",
    zona: "caba",
    estado: "asignado",
    prioridad: "alta",
    origen: ubicacion({ calle: "Lavalle", numero: "1290", piso: "4", localidad: "CABA", codigoPostal: "C1013AAI", contacto: "Mariana Álvarez", lat: -34.602725, lng: -58.385024 }),
    destino: ubicacion({ calle: "Av. Callao", numero: "1200", localidad: "CABA", codigoPostal: "C1060ABD", contacto: "Escribanía Roldán", lat: -34.594897, lng: -58.393369 }),
    fechaRetiro: diasDesdeHoy(0, 10),
    fechaEntregaEstimada: diasDesdeHoy(0, 12),
    bultos: 1,
    pesoKg: 0.4,
    distanciaKm: 2.6,
    valorDeclarado: 0,
    requiereRetorno: false,
    descripcion: "Carpeta de escrituras para firma.",
    formaPago: "cuenta_corriente",
  },
  {
    id: "tic_010",
    numero: "ENV-1010",
    clienteId: "cli_004",
    cadeteId: "emp_001",
    tipoServicio: "normal",
    zona: "caba",
    estado: "asignado",
    prioridad: "baja",
    origen: ubicacion({ calle: "Gorriti", numero: "4455", piso: "2", localidad: "CABA", codigoPostal: "C1414DQC", contacto: "Andrea Vera", lat: -34.593038, lng: -58.425572 }),
    destino: ubicacion({ calle: "Humberto 1º", numero: "500", localidad: "CABA", codigoPostal: "C1103ACJ", contacto: "Taller San Telmo", lat: -34.620769, lng: -58.372773 }),
    fechaRetiro: diasDesdeHoy(0, 11),
    fechaEntregaEstimada: diasDesdeHoy(0, 19),
    bultos: 2,
    pesoKg: 3,
    distanciaKm: 7.4,
    valorDeclarado: 30000,
    requiereRetorno: false,
    descripcion: "Repuestos de bicicleta.",
    formaPago: "efectivo_destino",
  },
  {
    id: "tic_011",
    numero: "ENV-1011",
    clienteId: "cli_002",
    cadeteId: "emp_001",
    tipoServicio: "express",
    zona: "caba",
    estado: "retirado",
    prioridad: "alta",
    origen: ubicacion({ calle: "Av. Alicia M. de Justo", numero: "1050", localidad: "CABA", codigoPostal: "C1107AAV", lat: -34.609811, lng: -58.366223 }),
    destino: ubicacion({ calle: "Paraguay", numero: "2100", localidad: "CABA", codigoPostal: "C1120AAC", contacto: "Guardia", telefono: "11 5950-8000", lat: -34.598646, lng: -58.397219 }),
    fechaRetiro: diasDesdeHoy(0, 9),
    fechaEntregaEstimada: diasDesdeHoy(0, 11),
    bultos: 1,
    pesoKg: 1.2,
    distanciaKm: 4.9,
    valorDeclarado: 90000,
    requiereRetorno: false,
    descripcion: "Medicación de urgencia.",
    formaPago: "cuenta_corriente",
  },
  {
    id: "tic_012",
    numero: "ENV-1012",
    clienteId: "cli_001",
    cadeteId: "emp_002",
    tipoServicio: "normal",
    zona: "caba",
    estado: "asignado",
    prioridad: "normal",
    origen: ubicacion({ calle: "Lavalle", numero: "1290", piso: "4", localidad: "CABA", codigoPostal: "C1013AAI", lat: -34.602725, lng: -58.385024 }),
    destino: ubicacion({ calle: "Av. de Mayo", numero: "800", localidad: "CABA", codigoPostal: "C1002AAT", contacto: "Mesa de entradas", lat: -34.60891, lng: -58.377708 }),
    fechaRetiro: diasDesdeHoy(0, 12),
    fechaEntregaEstimada: diasDesdeHoy(0, 16),
    bultos: 1,
    pesoKg: 0.6,
    distanciaKm: 1.9,
    valorDeclarado: 0,
    requiereRetorno: false,
    descripcion: "Oficios judiciales.",
    formaPago: "cuenta_corriente",
  },
  {
    id: "tic_013",
    numero: "ENV-1013",
    clienteId: "cli_002",
    cadeteId: "emp_002",
    tipoServicio: "programado",
    zona: "caba",
    estado: "asignado",
    prioridad: "normal",
    origen: ubicacion({ calle: "Av. Alicia M. de Justo", numero: "1050", localidad: "CABA", codigoPostal: "C1107AAV", lat: -34.609811, lng: -58.366223 }),
    destino: ubicacion({ calle: "Av. Scalabrini Ortiz", numero: "3000", localidad: "CABA", codigoPostal: "C1425DBX", contacto: "Farmacia Palermo", lat: -34.58211, lng: -58.411444 }),
    fechaRetiro: diasDesdeHoy(0, 13),
    fechaEntregaEstimada: diasDesdeHoy(0, 17),
    bultos: 2,
    pesoKg: 2,
    distanciaKm: 6.2,
    valorDeclarado: 55000,
    requiereRetorno: false,
    descripcion: "Reposición de mostrador.",
    formaPago: "cuenta_corriente",
  },
  {
    id: "tic_014",
    numero: "ENV-1014",
    clienteId: "cli_001",
    tipoServicio: "express",
    zona: "caba",
    estado: "a_confirmar",
    prioridad: "alta",
    origen: ubicacion({ calle: "Lavalle", numero: "1290", piso: "4", localidad: "CABA", codigoPostal: "C1013AAI", contacto: "Mariana Álvarez", lat: -34.602725, lng: -58.385024 }),
    destino: ubicacion({ calle: "Av. Corrientes", numero: "1500", localidad: "CABA", codigoPostal: "C1042AAN", contacto: "Estudio Bianchi", lat: -34.604197, lng: -58.387827 }),
    fechaRetiro: diasDesdeHoy(1, 9),
    fechaEntregaEstimada: diasDesdeHoy(1, 11),
    bultos: 1,
    pesoKg: 0.5,
    distanciaKm: 1.4,
    valorDeclarado: 0,
    requiereRetorno: false,
    descripcion: "Cédula para diligenciar.",
    formaPago: "cuenta_corriente",
  },
  {
    id: "tic_015",
    numero: "ENV-1015",
    clienteId: "cli_002",
    tipoServicio: "normal",
    zona: "caba",
    estado: "a_confirmar",
    prioridad: "normal",
    origen: ubicacion({ calle: "Av. Alicia M. de Justo", numero: "1050", localidad: "CABA", codigoPostal: "C1107AAV", lat: -34.609811, lng: -58.366223 }),
    destino: ubicacion({ calle: "Av. Rivadavia", numero: "3400", localidad: "CABA", codigoPostal: "C1203AAS", contacto: "Farmacia Almagro", lat: -34.610825, lng: -58.414284 }),
    fechaRetiro: diasDesdeHoy(1, 15),
    bultos: 3,
    pesoKg: 4.5,
    distanciaKm: 5.6,
    valorDeclarado: 70000,
    requiereRetorno: false,
    descripcion: "Reposición semanal.",
    formaPago: "cuenta_corriente",
  },
];

const ALFABETO_DEMO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/**
 * Código de seguimiento estable para el juego de datos: el mismo envío conserva
 * su código entre "Restaurar demo". Los envíos que se crean de verdad usan
 * `createCodigoSeguimiento`, que sí es aleatorio.
 */
function codigoDemo(id: string): string {
  // FNV-1a para arrancar y xorshift entre dígito y dígito: sin la segunda parte,
  // ids correlativos (tic_001, tic_002…) producen códigos casi iguales.
  let x = 2166136261;
  for (const caracter of id) {
    x = (Math.imul(x ^ caracter.charCodeAt(0), 16777619) >>> 0);
  }

  let cuerpo = "";
  for (let i = 0; i < 8; i += 1) {
    x = ((x ^ (x << 13)) >>> 0);
    x = ((x ^ (x >>> 17)) >>> 0);
    x = ((x ^ (x << 5)) >>> 0);
    cuerpo += ALFABETO_DEMO[x % ALFABETO_DEMO.length];
  }
  return `VP-${cuerpo}`;
}

/** Reconstruye el historial de estados coherente con el estado final del envío. */
function historialDe(ticket: TicketSeed) {
  const secuencia: Ticket["estado"][] = (() => {
    switch (ticket.estado) {
      case "a_confirmar":
        return ["a_confirmar"];
      case "pendiente":
        return ["pendiente"];
      case "asignado":
        return ["pendiente", "asignado"];
      case "retirado":
        return ["pendiente", "asignado", "retirado"];
      case "en_transito":
        return ["pendiente", "asignado", "retirado", "en_transito"];
      case "entregado":
        return ["pendiente", "asignado", "retirado", "en_transito", "entregado"];
      case "no_entregado":
        return ["pendiente", "asignado", "retirado", "no_entregado"];
      case "cancelado":
        return ["pendiente", "cancelado"];
      default:
        return ["pendiente"];
    }
  })();

  const inicio = new Date(ticket.fechaRetiro).getTime();
  return secuencia.map((estado, indice) => ({
    id: `${ticket.id}_ev${indice}`,
    estado,
    fecha: new Date(inicio + indice * 45 * 60 * 1000).toISOString(),
    usuario: indice === 0 ? "Carolina Ferreyra" : "Sistema",
  }));
}

export function ticketsSeed(): Ticket[] {
  return TICKETS_BASE.map((base) => {
    const cliente = CLIENTES_SEED.find((c) => c.id === base.clienteId);
    const cadete = EMPLEADOS_SEED.find((e) => e.id === base.cadeteId);
    const vehiculo = TIPOS_VEHICULO_SEED.find((v) => v.id === cadete?.tipoVehiculoId);
    const tarifa = TARIFAS_SEED.find(
      (t) => t.tipoServicio === base.tipoServicio && t.zona === base.zona && t.activa,
    );

    const costo = calcularCosto({
      tarifa,
      distanciaKm: base.distanciaKm,
      pesoKg: base.pesoKg,
      valorDeclarado: base.valorDeclarado,
      requiereRetorno: base.requiereRetorno,
      descuentoPorcentaje: cliente?.descuentoPorcentaje ?? 0,
      comisionPorcentaje: cadete?.comisionPorcentaje ?? 0,
      vehiculo,
    });

    return {
      ...base,
      codigoSeguimiento: codigoDemo(base.id),
      costo,
      historial: historialDe(base),
      createdAt: base.fechaRetiro,
      observaciones: "",
    } satisfies Ticket;
  });
}

export const PROXIMO_NUMERO_SEED = 1016;

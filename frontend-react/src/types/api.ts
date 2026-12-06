export type RolUsuario = 'USUARIO' | 'SUPERUSUARIO';

export interface Usuario {
    id: number;
    nombre: string;
    apellido: string;
    apodo: string | null;
    correo: string;
    ciudad: string | null;
    /** Ausente en sesiones guardadas antes de existir los roles. */
    rol?: RolUsuario;
    /** false = cuenta deshabilitada por la administración: solo puede usar el soporte. Ausente = habilitada. */
    activo?: boolean;
}

export interface LoginRespuesta {
    token: string;
    expiraEnMs: number;
    usuario: Usuario;
}

export interface Sesion {
    token: string;
    usuario: Usuario;
    expiraEn: number;
}

export type EstadoPublicacion = 'ACTIVA' | 'VENDIDA' | 'DESHABILITADA' | 'OCULTA' | 'ELIMINADA';
/** Seguimiento de una venta: la persona señalada como compradora debe confirmarla. */
export type EstadoVenta = 'PENDIENTE_CONFIRMACION' | 'CONFIRMADA' | 'EN_REVISION';
export type RespuestaVenta = 'COMPRADO' | 'NO_COMPRADO' | 'OTRO';

export interface Categoria {
    codigo: string;
    nombre: string;
}

export interface ModalidadEntrega {
    codigo: 'ENTREGA_PERSONAL' | 'ENVIO' | 'ENCUENTRO_PUBLICO';
    nombre: string;
}

export interface Publicacion {
    id: number;
    titulo: string;
    precio: number;
    descripcion: string;
    ubicacion: string;
    categoria: string;
    categoriaNombre: string;
    modalidadesEntrega: ModalidadEntrega[];
    latitud: number | null;
    longitud: number | null;
    distanciaKm: number | null;
    usuarioId: number;
    vendedorApodo: string | null;
    estado: EstadoPublicacion;
    fechaCreacion: string;
    imagenUrls: string[];
    /** Unidades a la venta; 1 si la persona no indicó otra cantidad. */
    unidades: number;
}

export interface Pagina<T> {
    contenido: T[];
    pagina: number;
    tamano: number;
    total: number;
    totalPaginas: number;
}

export type Rol = 'COMPRADOR' | 'VENDEDOR';
export type TipoMensaje = 'TEXTO' | 'OFERTA' | 'SISTEMA';
export type EstadoOferta = 'PENDIENTE' | 'ACEPTADA' | 'RECHAZADA' | 'REEMPLAZADA';

export interface ConversacionResumen {
    id: number;
    publicacionId: number;
    publicacionTitulo: string;
    publicacionPrecio: number;
    publicacionEstado: EstadoPublicacion;
    imagenUrl: string;
    rol: Rol;
    interlocutorId: number;
    interlocutorApodo: string;
    montoAcordado: number | null;
    ultimoMensaje: string | null;
    ultimaActividad: string;
    noLeidos: number;
    /** Solo en la conversación con la persona elegida como compradora; null en las demás. */
    ventaEstado?: EstadoVenta | null;
    ventaDetalle?: string | null;
}

export interface Mensaje {
    id: number;
    remitenteId: number;
    tipo: TipoMensaje;
    contenido: string;
    monto: number | null;
    estadoOferta: EstadoOferta | null;
    leido: boolean;
    fechaEnvio: string;
}

export interface ConversacionDetalle {
    conversacion: ConversacionResumen;
    mensajes: Mensaje[];
}

export type OrdenCatalogo = 'RELEVANCIA' | 'PRECIO_ASC' | 'PRECIO_DESC' | 'DISTANCIA' | 'RECIENTES' | 'NOMBRE_ASC' | 'NOMBRE_DESC';

export interface AdminPublicacion {
    id: number;
    titulo: string;
    precio: number;
    categoria: string;
    categoriaNombre: string;
    ubicacion: string;
    estado: EstadoPublicacion;
    usuarioId: number;
    vendedorApodo: string | null;
    compradorId: number | null;
    precioVenta: number | null;
    fechaVenta: string | null;
    fechaCreacion: string;
    cantidadImagenes: number;
    unidades: number;
}

/** GET /admin/publicaciones/resumen: actividad de publicaciones en los últimos `dias` días. */
export interface ResumenPublicaciones {
    dias: number;
    desde: string;
    nuevas: number;
    cerradasVentas: number;
    activas: number;
    totalVendidas: number;
}

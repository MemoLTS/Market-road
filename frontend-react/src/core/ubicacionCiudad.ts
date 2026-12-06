import type { Ubicacion } from './formato';
import { buscarLugares } from './geocodificacion';

/**
 * Coordenadas de la ciudad del perfil, para ordenar el catálogo por distancia.
 * El perfil guarda solo el nombre de la ciudad, así que las coordenadas se recuerdan en el navegador
 * (al elegirla en el perfil) o se buscan una vez en OpenStreetMap a partir del nombre.
 */
const CLAVE = 'marketroad.coordenadasCiudad';

type Cache = Record<string, Ubicacion>;

const normalizar = (nombre: string): string => nombre.trim().toLowerCase();

function leer(): Cache {
    try {
        const crudo = localStorage.getItem(CLAVE);
        const datos: unknown = crudo ? JSON.parse(crudo) : {};
        return datos && typeof datos === 'object' ? datos as Cache : {};
    } catch {
        return {};
    }
}

function esUbicacionValida(u: Ubicacion | undefined): u is Ubicacion {
    return Boolean(u) && Number.isFinite(u!.lat) && Number.isFinite(u!.lon)
        && u!.lat >= -90 && u!.lat <= 90 && u!.lon >= -180 && u!.lon <= 180;
}

/** Guarda las coordenadas de una ciudad elegida en la lista o el mapa. */
export function recordarCoordenadasCiudad(nombre: string, ubicacion: Ubicacion): void {
    if (!nombre.trim() || !esUbicacionValida(ubicacion)) return;
    try {
        localStorage.setItem(CLAVE, JSON.stringify({ ...leer(), [normalizar(nombre)]: { lat: ubicacion.lat, lon: ubicacion.lon } }));
    } catch {
        // Sin almacenamiento disponible: se volverá a buscar la próxima vez.
    }
}

/** Coordenadas de la ciudad, o null si no se encuentra. Puede lanzar error si falla el servicio de mapas. */
export async function coordenadasDeCiudad(nombre: string, signal?: AbortSignal): Promise<Ubicacion | null> {
    const clave = normalizar(nombre);
    if (!clave) return null;
    const guardada = leer()[clave];
    if (esUbicacionValida(guardada)) return guardada;
    const [primero] = await buscarLugares(nombre, signal);
    if (!primero) return null;
    recordarCoordenadasCiudad(nombre, primero.ubicacion);
    return primero.ubicacion;
}

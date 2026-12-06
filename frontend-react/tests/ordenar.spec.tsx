import { config } from '../src/config';
import * as bd from '../src/data/baseDatos';
import { coordenadasDeCiudad, recordarCoordenadasCiudad } from '../src/core/ubicacionCiudad';
import HomePage from '../src/pages/HomePage';
import { guardarSesion } from '../src/services/sesion';
import type { Usuario } from '../src/types/api';
import { clic, desmontarTodo, enviarFormulario, escribir, esperar, montarConApp, respuestaJson, texto } from './helpers';

const CLAVE_COORDENADAS = 'marketroad.coordenadasCiudad';

const titulos = (c: HTMLElement) => Array.from(c.querySelectorAll('.publication-titulo')).map(t => (t.textContent ?? '').trim());
const precios = (c: HTMLElement) => Array.from(c.querySelectorAll('.publication-precio')).map(p => Number((p.textContent ?? '').replace(/[^\d]/g, '')));
const opcion = (c: HTMLElement, codigo: string) => c.querySelector(`input[name=ordenResultados][value=${codigo}]`) as HTMLInputElement;
const formOrden = (c: HTMLElement) => c.querySelector('form[aria-label="Ordenar resultados"]');
const botonDe = (c: HTMLElement, t: string) => Array.from(c.querySelectorAll('button')).find(b => b.textContent?.trim() === t);

async function abrirVentana(): Promise<HTMLElement> {
    const c = await montarConApp(<HomePage />);
    await esperar(20);
    await clic(c.querySelector('[data-testid=abrir-orden]'));
    return c;
}

function sesion(usuario: Partial<Usuario>): void {
    guardarSesion({ token: 't', expiraEnMs: 60000, usuario: { id: 1, nombre: 'Demo', apodo: 'demo', rol: 'USUARIO', ciudad: null, ...usuario } as Usuario });
}

describe('Ordenar y filtrar resultados (ventana emergente del catálogo)', () => {
    beforeEach(() => { localStorage.clear(); config.usarMock = true; bd.configurarPersistencia(false); bd.reiniciar(); window.location.hash = '#/'; });
    afterEach(async () => { await desmontarTodo(); config.usarMock = false; localStorage.clear(); });

    it('se abre desde el botón junto a los resultados y muestra todas las opciones', async () => {
        const c = await abrirVentana();
        expect(document.querySelector('[role=dialog][aria-label="Ordenar y filtrar resultados"]')).not.toBeNull();
        ['PRECIO_ASC', 'PRECIO_DESC', 'NOMBRE_ASC', 'NOMBRE_DESC', 'DISTANCIA'].forEach(cod => expect(opcion(c, cod)).not.toBeNull());
        expect(c.querySelector('#ordenPrecioMin')).not.toBeNull();
        expect(c.querySelector('#ordenPrecioMax')).not.toBeNull();
    });

    it('ordena por precio de mayor a menor y de menor a mayor', async () => {
        const c = await abrirVentana();
        await clic(opcion(c, 'PRECIO_DESC'));
        await enviarFormulario(formOrden(c));
        await esperar(20);
        const desc = precios(c);
        expect(desc).toEqual([...desc].sort((a, b) => b - a));
        expect(texto(c)).toContain('Ordenar: Precio: de mayor a menor');

        await clic(c.querySelector('[data-testid=abrir-orden]'));
        await clic(opcion(c, 'PRECIO_ASC'));
        await enviarFormulario(formOrden(c));
        await esperar(20);
        const asc = precios(c);
        expect(asc).toEqual([...asc].sort((a, b) => a - b));
    });

    it('ordena alfabéticamente de la A a la Z', async () => {
        const c = await abrirVentana();
        await clic(opcion(c, 'NOMBRE_ASC'));
        await enviarFormulario(formOrden(c));
        await esperar(20);
        const t = titulos(c);
        expect(t).toEqual([...t].sort(new Intl.Collator('es', { sensitivity: 'base' }).compare));
    });

    it('filtra por rango de precio y lo muestra como etiqueta activa', async () => {
        const c = await abrirVentana();
        await escribir(c.querySelector('#ordenPrecioMin'), '100000');
        await escribir(c.querySelector('#ordenPrecioMax'), '200000');
        await enviarFormulario(formOrden(c));
        await esperar(20);
        precios(c).forEach(p => { expect(p).toBeGreaterThanOrEqual(100000); expect(p).toBeLessThanOrEqual(200000); });
        expect(c.querySelector('[data-testid=rango-activo]')).not.toBeNull();
    });

    it('no aplica un rango con el mínimo mayor que el máximo', async () => {
        const c = await abrirVentana();
        await escribir(c.querySelector('#ordenPrecioMin'), '500');
        await escribir(c.querySelector('#ordenPrecioMax'), '100');
        await enviarFormulario(formOrden(c));
        expect(texto(c)).toContain('El precio mínimo no puede ser mayor que el máximo.');
        expect(formOrden(c)).not.toBeNull();
    });

    it('sin sesión, la distancia muestra una alerta; «Cerrar» la quita y no elige ese orden', async () => {
        const c = await abrirVentana();
        await clic(opcion(c, 'DISTANCIA'));
        expect(c.querySelector('[role=alertdialog]')).not.toBeNull();
        expect(texto(c)).toContain('inicia sesión');
        expect(opcion(c, 'DISTANCIA').checked).toBe(false);
        expect(opcion(c, 'RELEVANCIA').checked).toBe(true);
        await clic(botonDe(c.querySelector('[role=alertdialog]') as HTMLElement, 'Cerrar'));
        expect(c.querySelector('[role=alertdialog]')).toBeNull();
        expect(opcion(c, 'DISTANCIA').checked).toBe(false);
    });

    it('sin ciudad en el perfil avisa y «Ir a mi perfil» lleva a los datos del perfil', async () => {
        sesion({ ciudad: null });
        const c = await abrirVentana();
        await clic(opcion(c, 'DISTANCIA'));
        expect(texto(c)).toContain('No tienes una ciudad en tu perfil');
        await clic(botonDe(c, 'Ir a mi perfil'));
        await esperar(10);
        expect(window.location.hash).toBe('#/perfil');
        expect(document.querySelector('[aria-label="Ordenar y filtrar resultados"]')).toBeNull();
    });

    it('con ciudad en el perfil permite ordenar por distancia (las más cercanas primero)', async () => {
        sesion({ ciudad: 'Concepción, Región del Biobío, Chile' });
        recordarCoordenadasCiudad('Concepción, Región del Biobío, Chile', { lat: -36.83, lon: -73.06 });
        const [a, b] = bd.listarPublicaciones({ orden: 'RECIENTES' }).contenido;
        bd.actualizarPublicacion(a.id, { latitud: -33.45, longitud: -70.66 }); // Santiago
        bd.actualizarPublicacion(b.id, { latitud: -36.82, longitud: -73.05 }); // Concepción
        const espia = spyOn(window, 'fetch');

        const c = await abrirVentana();
        await clic(opcion(c, 'DISTANCIA'));
        await esperar(10);
        expect(c.querySelector('[role=alertdialog]')).toBeNull();
        expect(opcion(c, 'DISTANCIA').checked).toBe(true);
        await enviarFormulario(formOrden(c));
        await esperar(20);
        expect(titulos(c).slice(0, 2)).toEqual([b.titulo, a.titulo]);
        expect(texto(c)).toContain('Ordenar: Distancia');
        expect(espia).not.toHaveBeenCalled(); // usó las coordenadas recordadas
    });

    it('si la ciudad no se puede ubicar en el mapa, avisa y ofrece ir al perfil', async () => {
        sesion({ ciudad: 'Ciudad inexistente' });
        spyOn(window, 'fetch').and.resolveTo(respuestaJson([]));
        const c = await abrirVentana();
        await clic(opcion(c, 'DISTANCIA'));
        await esperar(1300);
        expect(texto(c)).toContain('No pudimos ubicar en el mapa la ciudad de tu perfil');
        expect(botonDe(c, 'Ir a mi perfil')).toBeDefined();
        expect(opcion(c, 'DISTANCIA').checked).toBe(false);
    });
});

describe('coordenadasDeCiudad', () => {
    beforeEach(() => localStorage.clear());
    afterEach(() => localStorage.clear());

    it('usa las coordenadas recordadas sin consultar el servicio de mapas', async () => {
        recordarCoordenadasCiudad('Lota', { lat: -37.09, lon: -73.15 });
        const espia = spyOn(window, 'fetch');
        expect(await coordenadasDeCiudad(' lota ')).toEqual({ lat: -37.09, lon: -73.15 });
        expect(espia).not.toHaveBeenCalled();
    });

    it('si no las tiene, las busca una vez y las recuerda', async () => {
        const espia = spyOn(window, 'fetch').and.resolveTo(respuestaJson([{ lat: '-36.82', lon: '-73.04', class: 'place', type: 'city', address: { city: 'Concepción', state: 'Biobío', country: 'Chile' } }]));
        expect(await coordenadasDeCiudad('Concepción')).toEqual({ lat: -36.82, lon: -73.04 });
        expect(await coordenadasDeCiudad('Concepción')).toEqual({ lat: -36.82, lon: -73.04 });
        expect(espia).toHaveBeenCalledTimes(1);
        expect(localStorage.getItem(CLAVE_COORDENADAS)).toContain('concepción');
    });
});

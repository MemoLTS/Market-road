import { useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUi } from '../../context/UiContext';
import { mensajeDeError } from '../../core/formato';
import type { Ubicacion } from '../../core/formato';
import { useNavigate } from '../../core/router';
import { coordenadasDeCiudad } from '../../core/ubicacionCiudad';
import { validarRangoPrecios } from '../../core/validaciones';
import type { OrdenCatalogo } from '../../types/api';
import Alert from '../common/Alert';
import Modal from '../common/Modal';

/** Opciones de la ventana «Ordenar y filtrar». */
export const OPCIONES_ORDEN: { codigo: OrdenCatalogo; nombre: string; icono: string }[] = [
    { codigo: 'RELEVANCIA', nombre: 'Relevancia', icono: 'bi-stars' },
    { codigo: 'RECIENTES', nombre: 'Más recientes', icono: 'bi-clock-history' },
    { codigo: 'PRECIO_ASC', nombre: 'Precio: de menor a mayor', icono: 'bi-sort-numeric-down' },
    { codigo: 'PRECIO_DESC', nombre: 'Precio: de mayor a menor', icono: 'bi-sort-numeric-up-alt' },
    { codigo: 'NOMBRE_ASC', nombre: 'Nombre: de la A a la Z', icono: 'bi-sort-alpha-down' },
    { codigo: 'NOMBRE_DESC', nombre: 'Nombre: de la Z a la A', icono: 'bi-sort-alpha-up-alt' },
    { codigo: 'DISTANCIA', nombre: 'Distancia: más cercanas a mi ciudad', icono: 'bi-geo-alt' },
];

export const nombreOrden = (codigo: OrdenCatalogo): string => OPCIONES_ORDEN.find(o => o.codigo === codigo)?.nombre ?? 'Relevancia';

export interface ValoresOrden {
    orden: OrdenCatalogo;
    precioMin: string;
    precioMax: string;
    ubicacion: Ubicacion | null;
}

export interface PropsOrdenarResultados {
    abierto: boolean;
    valores: ValoresOrden;
    onAplicar: (valores: ValoresOrden) => void;
    onCerrar: () => void;
}

/** Ventana emergente para ordenar los resultados y acotarlos por rango de precio. */
export default function OrdenarResultados({ abierto, valores, onAplicar, onCerrar }: PropsOrdenarResultados) {
    return (
        <Modal abierto={abierto} titulo="Ordenar y filtrar resultados" onCerrar={onCerrar}>
            {/* El contenido solo existe mientras la ventana está abierta: cada vez parte de los valores actuales. */}
            <ContenidoOrden valores={valores} onAplicar={onAplicar} onCerrar={onCerrar} />
        </Modal>
    );
}

type Alerta = { tipo: 'sin-sesion' | 'sin-ciudad' | 'ciudad-no-encontrada' } | { tipo: 'error'; mensaje: string } | null;

function ContenidoOrden({ valores, onAplicar, onCerrar }: Omit<PropsOrdenarResultados, 'abierto'>) {
    const { autenticado, usuario } = useAuth();
    const { abrirLogin } = useUi();
    const navegar = useNavigate();
    const [orden, setOrden] = useState<OrdenCatalogo>(valores.orden);
    const [ubicacion, setUbicacion] = useState<Ubicacion | null>(valores.ubicacion);
    const [precioMin, setPrecioMin] = useState(valores.precioMin);
    const [precioMax, setPrecioMax] = useState(valores.precioMax);
    const [alerta, setAlerta] = useState<Alerta>(null);
    const [verificando, setVerificando] = useState(false);
    const [error, setError] = useState('');

    /** La distancia necesita la ciudad del perfil: si no hay, se avisa y el orden no cambia. */
    async function elegirDistancia(): Promise<void> {
        const ciudad = usuario?.ciudad?.trim() ?? '';
        if (!autenticado) { setAlerta({ tipo: 'sin-sesion' }); return; }
        if (!ciudad) { setAlerta({ tipo: 'sin-ciudad' }); return; }
        setAlerta(null);
        setVerificando(true);
        try {
            const coordenadas = await coordenadasDeCiudad(ciudad);
            if (!coordenadas) { setAlerta({ tipo: 'ciudad-no-encontrada' }); return; }
            setUbicacion(coordenadas);
            setOrden('DISTANCIA');
        } catch (e) {
            setAlerta({ tipo: 'error', mensaje: mensajeDeError(e, 'No se pudo obtener la ubicación de tu ciudad.') });
        } finally {
            setVerificando(false);
        }
    }

    function elegir(codigo: OrdenCatalogo): void {
        if (verificando) return;
        if (codigo === 'DISTANCIA') { void elegirDistancia(); return; }
        setAlerta(null);
        setOrden(codigo);
    }

    function irAlPerfil(): void {
        onCerrar();
        navegar('/perfil');
    }

    function iniciarSesion(): void {
        onCerrar();
        abrirLogin();
    }

    function aplicar(e: FormEvent<HTMLFormElement>): void {
        e.preventDefault();
        const invalido = validarRangoPrecios(precioMin, precioMax);
        if (invalido) { setError(invalido); return; }
        onAplicar({ orden, precioMin: precioMin.trim(), precioMax: precioMax.trim(), ubicacion });
    }

    function limpiar(): void {
        setOrden('RELEVANCIA');
        setPrecioMin('');
        setPrecioMax('');
        setAlerta(null);
        setError('');
    }

    return (
        <form onSubmit={aplicar} aria-label="Ordenar resultados" noValidate>
            <fieldset>
                <legend className="form-label fs-6 fw-semibold mb-2">Ordenar por</legend>
                <div className="list-group">
                    {OPCIONES_ORDEN.map(o => (
                        <label key={o.codigo} className={`list-group-item list-group-item-action d-flex align-items-center gap-2${orden === o.codigo ? ' active' : ''}`}>
                            <input type="radio" className="form-check-input m-0 flex-shrink-0" name="ordenResultados" value={o.codigo}
                                checked={orden === o.codigo} onChange={() => elegir(o.codigo)} />
                            <i className={`bi ${o.icono}`} aria-hidden="true" />
                            <span className="flex-grow-1">{o.nombre}</span>
                            {o.codigo === 'DISTANCIA' && verificando && <span className="spinner-border spinner-border-sm" role="status" aria-label="Buscando tu ciudad" />}
                        </label>
                    ))}
                </div>
            </fieldset>

            {alerta && (
                <div className={`alert ${alerta.tipo === 'error' ? 'alert-danger' : 'alert-warning'} mt-3 mb-0`} role="alertdialog" aria-labelledby="alertaDistancia">
                    <p id="alertaDistancia" className="mb-2">
                        <i className="bi bi-exclamation-triangle me-2" aria-hidden="true" />
                        {alerta.tipo === 'sin-sesion' && 'Para ordenar por distancia inicia sesión y agrega tu ciudad en tu perfil.'}
                        {alerta.tipo === 'sin-ciudad' && 'No tienes una ciudad en tu perfil. Agrégala para ver primero las publicaciones más cercanas.'}
                        {alerta.tipo === 'ciudad-no-encontrada' && 'No pudimos ubicar en el mapa la ciudad de tu perfil. Vuelve a elegirla en tu perfil.'}
                        {alerta.tipo === 'error' && alerta.mensaje}
                    </p>
                    <div className="d-flex flex-wrap justify-content-end gap-2">
                        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setAlerta(null)}>Cerrar</button>
                        {alerta.tipo === 'sin-sesion' && <button type="button" className="btn btn-sm btn-primary" onClick={iniciarSesion}>Iniciar sesión</button>}
                        {(alerta.tipo === 'sin-ciudad' || alerta.tipo === 'ciudad-no-encontrada') && (
                            <button type="button" className="btn btn-sm btn-primary" onClick={irAlPerfil}>Ir a mi perfil</button>
                        )}
                    </div>
                </div>
            )}

            <fieldset className="mt-3">
                <legend className="form-label fs-6 fw-semibold mb-2">Rango de precio</legend>
                <div className="row g-2">
                    <div className="col-6">
                        <label htmlFor="ordenPrecioMin" className="form-label small mb-1">Desde</label>
                        <div className="input-group">
                            <span className="input-group-text">$</span>
                            <input id="ordenPrecioMin" type="number" min="0" inputMode="numeric" className="form-control" placeholder="0"
                                value={precioMin} onChange={e => { setPrecioMin(e.target.value); setError(''); }} />
                        </div>
                    </div>
                    <div className="col-6">
                        <label htmlFor="ordenPrecioMax" className="form-label small mb-1">Hasta</label>
                        <div className="input-group">
                            <span className="input-group-text">$</span>
                            <input id="ordenPrecioMax" type="number" min="0" inputMode="numeric" className="form-control" placeholder="Sin límite"
                                value={precioMax} onChange={e => { setPrecioMax(e.target.value); setError(''); }} />
                        </div>
                    </div>
                </div>
            </fieldset>

            {error && <div className="mt-3"><Alert mensaje={error} /></div>}

            <div className="d-flex justify-content-between gap-2 mt-2">
                <button type="button" className="btn btn-outline-secondary" onClick={limpiar}>Limpiar</button>
                <div className="d-flex gap-2">
                    <button type="button" className="btn btn-outline-secondary" onClick={onCerrar}>Cancelar</button>
                    <button type="submit" className="btn btn-primary" disabled={verificando}>Aplicar</button>
                </div>
            </div>
        </form>
    );
}

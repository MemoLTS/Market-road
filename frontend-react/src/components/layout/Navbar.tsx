import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUi } from '../../context/UiContext';
import { config } from '../../config';
import { Link, NavLink, useNavigate } from '../../core/router';
import { mensajesService } from '../../services/mensajesService';
import ThemeToggle from './ThemeToggle';

const ENLACES = [
    { to: '/', texto: 'Inicio', end: true },
    { to: '/categorias', texto: 'Categorías' },

];

/** Barra de navegación responsiva: se colapsa en pantallas menores a "lg" (breakpoint de Bootstrap). */
export default function Navbar() {
    const { usuario, autenticado, esAdmin, deshabilitada, logout } = useAuth();
    const { abrirLogin, abrirRegistro } = useUi();
    const navegar = useNavigate();
    const [abierto, setAbierto] = useState(false);
    const [menuUsuario, setMenuUsuario] = useState(false);
    const [noLeidos, setNoLeidos] = useState(0);

    useEffect(() => {
        if (!autenticado || deshabilitada || config.usarMock) { setNoLeidos(0); return undefined; }
        let activo = true;
        const cargar = () => mensajesService.noLeidos().then(r => { if (activo) setNoLeidos(r.total); }).catch(() => {});
        cargar();
        const intervalo = setInterval(cargar, 30000);
        return () => { activo = false; clearInterval(intervalo); };
    }, [autenticado, deshabilitada]);

    const nombreVisible = usuario?.apodo?.trim() || usuario?.nombre?.trim() || 'Mi cuenta';

    const cerrarMenus = () => { setAbierto(false); setMenuUsuario(false); };

    async function salir() {
        cerrarMenus();
        await logout();
        navegar('/');
    }

    return (
        <nav className="navbar navbar-expand-lg bg-body border-bottom sticky-top" aria-label="Navegación principal">
            <div className="container">
                <Link to="/" className="navbar-brand d-flex align-items-center gap-2" onClick={cerrarMenus}>
                    <img src="logo.png" alt="" width="34" height="34" className="rounded-3" />
                    <span className="fw-bold">Market-Road</span>
                </Link>
                <button className="navbar-toggler" type="button" aria-label="Mostrar u ocultar el menú" aria-expanded={abierto}
                    onClick={() => setAbierto(a => !a)}>
                    <span className="navbar-toggler-icon" />
                </button>
                <div className={`collapse navbar-collapse ${abierto ? 'show' : ''}`}>
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-lg-1">
                        {ENLACES.map(e => (
                            <li className="nav-item" key={e.to}>
                                <NavLink to={e.to} end={e.end} className="nav-link" onClick={cerrarMenus}>{e.texto}</NavLink>
                            </li>
                        ))}
                        {autenticado && !deshabilitada && (
                            <li className="nav-item">
                                <NavLink to="/mensajes" className="nav-link d-flex align-items-center gap-2" onClick={cerrarMenus}>
                                    <i className="bi bi-chat-dots" aria-hidden="true" />
                                    Mensajes
                                    {noLeidos > 0 && <span className="badge rounded-pill text-bg-danger" aria-label={`${noLeidos} mensajes sin leer`}>{noLeidos}</span>}
                                </NavLink>
                            </li>
                        )}
                    </ul>
                    <div className="d-flex flex-column flex-lg-row align-items-stretch align-items-lg-center gap-2">
                        <ThemeToggle />
                        {!autenticado && (
                            <>
                                <button type="button" className="btn btn-outline-primary" onClick={() => { cerrarMenus(); abrirLogin(); }}>Iniciar sesión</button>
                                <button type="button" className="btn btn-primary" onClick={() => { cerrarMenus(); abrirRegistro(); }}>Crear cuenta</button>
                            </>
                        )}
                        {autenticado && (
                            <div className="dropdown">
                                <button type="button" className="btn btn-light border dropdown-toggle d-flex align-items-center gap-2" aria-expanded={menuUsuario}
                                    onClick={() => setMenuUsuario(m => !m)}>
                                    {usuario ? (
                                        <span className="avatar">
                                            <span className="avatar-inicial" aria-hidden="true">{(usuario.nombre || usuario.apodo || '?').charAt(0).toUpperCase()}</span>
                                            <img src={`${config.apiBaseUrl}/usuarios/${usuario.id}/foto?v=${Date.now()}`} alt="Foto de perfil" width="36" height="36"
                                                className="avatar-foto" onError={e => { e.currentTarget.style.visibility = 'hidden'; }} />
                                        </span>
                                    ) : null}
                                    {/* Cerrado dice "Menú"; abierto muestra el apodo o, si no tiene, el nombre. */}
                                    <span className="d-inline-block text-truncate text-start" style={{ maxWidth: '10rem' }} data-testid="menu-usuario-etiqueta"
                                        title={menuUsuario ? nombreVisible : undefined}>
                                        {menuUsuario ? nombreVisible : 'Menú'}
                                    </span>
                                </button>
                                <ul className={`dropdown-menu dropdown-menu-end ${menuUsuario ? 'show' : ''}`}>
                                    {deshabilitada ? (
                                        <li><Link to="/soporte" className="dropdown-item" onClick={cerrarMenus}>Soporte</Link></li>
                                    ) : (
                                        <>
                                            <li><Link to="/perfil" className="dropdown-item" onClick={cerrarMenus}>Mi perfil</Link></li>
                                            <li><Link to="/categorias" className="dropdown-item" onClick={cerrarMenus}>Búsqueda</Link></li>
                                        </>
                                    )}
                                    {(['SOPORTE', 'ADMIN', 'SUPERUSUARIO'].includes(String((usuario as any)?.rol).toUpperCase()) || esAdmin) && <li><Link to="/soporte-panel" className="dropdown-item" onClick={cerrarMenus}>Tickets de soporte</Link></li>}
                                    {esAdmin && <li><Link to="/admin" className="dropdown-item" onClick={cerrarMenus}>Administración</Link></li>}
                                    <li><hr className="dropdown-divider" /></li>
                                    <li><button type="button" className="dropdown-item" onClick={salir}>Cerrar sesión</button></li>
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}

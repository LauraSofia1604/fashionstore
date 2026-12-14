import { useEffect, useRef, useState } from 'react';
import './App.css';

// En Docker/Kubernetes el mismo origen (Nginx) hace de proxy de /api y /api-docs.
const API_URL = '';

const formatoMoneda = valor =>
    `$${Number(valor || 0).toLocaleString('es-CO')}`;

function Estrellas({ valor = 0 }) {
    const llenas = Math.max(0, Math.min(5, Math.round(valor)));
    return (
        <span className="estrellas" title={`${valor} de 5`}>
            {'★'.repeat(llenas)}{'☆'.repeat(5 - llenas)}
        </span>
    );
}

function Modal({ titulo, icono, onCerrar, children, ancho = '' }) {
    return (
        <div className="modal-background" onClick={onCerrar}>
            <div
                className={`modal ${ancho}`}
                onClick={evento => evento.stopPropagation()}
            >
                <button className="close-modal" onClick={onCerrar}>×</button>
                {icono && <div className="modal-icon">{icono}</div>}
                <h2>{titulo}</h2>
                {children}
            </div>
        </div>
    );
}

function ImagenProducto({ producto, onClick }) {
    const [fallo, setFallo] = useState(false);

    return (
        <div
            className="product-image"
            onClick={onClick}
            title="Ver detalles y reseñas"
        >
            {producto.imagen && !fallo ? (
                <img
                    src={producto.imagen}
                    alt={producto.nombre}
                    onError={() => setFallo(true)}
                />
            ) : (
                '👗'
            )}
            {producto.destacado && (
                <span className="badge-destacado">Destacado</span>
            )}
        </div>
    );
}

function TarjetaProducto({
    producto,
    esFavorito,
    onFavorito,
    onDetalle,
    onAgregar
}) {
    return (
        <article className="product-card">
            <ImagenProducto
                producto={producto}
                onClick={() => onDetalle(producto)}
            />

            <div className="product-info">
                <span className="category">
                    {producto.categoria?.nombre || 'Moda'}
                </span>

                <h3 onClick={() => onDetalle(producto)}>
                    {producto.nombre}
                </h3>

                <p>{producto.descripcion}</p>

                <div className="rating-line">
                    <Estrellas valor={producto.calificacion || 0} />
                    <small>
                        {producto.cantidadResenas
                            ? `(${producto.cantidadResenas})`
                            : 'Sin reseñas'}
                    </small>
                </div>

                <div className="product-bottom">
                    <strong>{formatoMoneda(producto.precio)}</strong>
                    <span>Stock: {producto.stock}</span>
                </div>

                <div className="product-actions">
                    <button
                        className="cart-button"
                        disabled={producto.stock <= 0}
                        onClick={() => onAgregar(producto)}
                    >
                        {producto.stock > 0 ? 'Agregar al carrito' : 'Agotado'}
                    </button>

                    <button
                        className={`fav-button ${esFavorito ? 'activo' : ''}`}
                        onClick={() => onFavorito(producto)}
                        title={
                            esFavorito
                                ? 'Quitar de favoritos'
                                : 'Agregar a favoritos'
                        }
                    >
                        {esFavorito ? '❤️' : '🤍'}
                    </button>
                </div>
            </div>
        </article>
    );
}

function App() {
    const [productos, setProductos] = useState([]);
    const [destacados, setDestacados] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [totalProductos, setTotalProductos] = useState(0);

    const [filtros, setFiltros] = useState({
        q: '',
        categoria: '',
        min: '',
        max: '',
        orden: 'recientes',
        destacado: false
    });

    const [cargando, setCargando] = useState(true);
    const [usuario, setUsuario] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('usuario')) || null;
        } catch {
            return null;
        }
    });
    const [carrito, setCarrito] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('carrito')) || [];
        } catch {
            return [];
        }
    });
    const [favoritos, setFavoritos] = useState([]);

    const [modal, setModal] = useState(null);
    const [productoDetalle, setProductoDetalle] = useState(null);
    const [resenas, setResenas] = useState([]);
    const [promedioResenas, setPromedioResenas] = useState(0);
    const [resenaForm, setResenaForm] = useState({
        calificacion: 5,
        comentario: ''
    });

    const [adminStats, setAdminStats] = useState(null);
    const [misPedidos, setMisPedidos] = useState([]);
    const [perfilForm, setPerfilForm] = useState({
        nombre: '',
        email: '',
        password: ''
    });

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [nombre, setNombre] = useState('');
    const [modoRegistro, setModoRegistro] = useState(false);
    const [direccion, setDireccion] = useState('');
    const [enviando, setEnviando] = useState(false);

    const [toast, setToast] = useState(null);
    const timerToast = useRef(null);

    // ==========================================
    // HELPERS
    // ==========================================

    function mostrarToast(texto, tipo = 'ok') {
        setToast({ texto, tipo });
        clearTimeout(timerToast.current);
        timerToast.current = setTimeout(() => setToast(null), 3200);
    }

    async function api(ruta, opciones = {}) {
        const token = localStorage.getItem('token');

        const configuracion = {
            ...opciones,
            headers: {
                ...(opciones.body ? { 'Content-Type': 'application/json' } : {}),
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...(opciones.headers || {})
            }
        };

        const respuesta = await fetch(`${API_URL}${ruta}`, configuracion);
        const texto = await respuesta.text();
        let datos = null;

        try {
            datos = texto ? JSON.parse(texto) : null;
        } catch {
            datos = null;
        }

        if (!respuesta.ok) {
            throw new Error(
                (datos && datos.mensaje) || 'No fue posible completar la acción'
            );
        }

        return { datos, respuesta };
    }

    // ==========================================
    // CARGA DE DATOS
    // ==========================================

    async function cargarProductos() {
        try {
            setCargando(true);

            const params = new URLSearchParams();
            if (filtros.q) params.set('q', filtros.q);
            if (filtros.categoria) params.set('categoria', filtros.categoria);
            if (filtros.min) params.set('min', filtros.min);
            if (filtros.max) params.set('max', filtros.max);
            if (filtros.orden) params.set('orden', filtros.orden);
            if (filtros.destacado) params.set('destacado', 'true');

            const sufijo = params.toString() ? `?${params}` : '';
            const { datos, respuesta } = await api(`/api/productos${sufijo}`);

            setProductos(Array.isArray(datos) ? datos : []);
            setTotalProductos(
                Number(respuesta.headers.get('X-Total-Count') || datos.length || 0)
            );
        } catch (error) {
            console.error(error);
            setProductos([]);
            mostrarToast('No se pudieron cargar los productos', 'error');
        } finally {
            setCargando(false);
        }
    }

    async function cargarDestacados() {
        try {
            const { datos } = await api('/api/productos/destacados');
            setDestacados(Array.isArray(datos) ? datos : []);
        } catch (error) {
            console.error(error);
        }
    }

    async function cargarCategorias() {
        try {
            const { datos } = await api('/api/categorias');
            setCategorias(Array.isArray(datos) ? datos : []);
        } catch (error) {
            console.error(error);
        }
    }

    async function cargarFavoritos() {
        try {
            const { datos } = await api('/api/usuarios/favoritos');
            setFavoritos(Array.isArray(datos) ? datos : []);
        } catch (error) {
            console.error(error);
            setFavoritos([]);
        }
    }

    useEffect(() => {
        cargarCategorias();
        cargarDestacados();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const temporizador = setTimeout(() => cargarProductos(), 300);
        return () => clearTimeout(temporizador);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [JSON.stringify(filtros)]);

    useEffect(() => {
        localStorage.setItem('carrito', JSON.stringify(carrito));
    }, [carrito]);

    useEffect(() => {
        if (usuario) cargarFavoritos();
        else setFavoritos([]);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [usuario]);

    function cambiarFiltro(campo, valor) {
        setFiltros(anterior => ({ ...anterior, [campo]: valor }));
    }

    function limpiarFiltros() {
        setFiltros({
            q: '',
            categoria: '',
            min: '',
            max: '',
            orden: 'recientes',
            destacado: false
        });
    }

    // ==========================================
    // AUTENTICACIÓN Y PERFIL
    // ==========================================

    async function iniciarSesion(evento) {
        evento.preventDefault();

        try {
            setEnviando(true);
            const { datos } = await api('/api/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            });

            localStorage.setItem('token', datos.token);
            localStorage.setItem('usuario', JSON.stringify(datos.usuario));

            setUsuario(datos.usuario);
            setEmail('');
            setPassword('');
            setModal(null);
            mostrarToast(`¡Hola, ${datos.usuario.nombre}!`);
            cargarProductos();
        } catch (error) {
            mostrarToast(error.message, 'error');
        } finally {
            setEnviando(false);
        }
    }

    async function registrarse(evento) {
        evento.preventDefault();

        try {
            setEnviando(true);
            await api('/api/auth/register', {
                method: 'POST',
                body: JSON.stringify({ nombre, email, password })
            });

            setModoRegistro(false);
            setNombre('');
            setEmail('');
            setPassword('');
            mostrarToast('Registro exitoso. Ahora inicia sesión.');
        } catch (error) {
            mostrarToast(error.message, 'error');
        } finally {
            setEnviando(false);
        }
    }

    function cerrarSesion() {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        setUsuario(null);
        setFavoritos([]);
        setModal(null);
        mostrarToast('Sesión cerrada');
    }

    async function abrirPerfil() {
        try {
            const { datos } = await api('/api/usuarios/perfil');
            setPerfilForm({
                nombre: datos.usuario.nombre || '',
                email: datos.usuario.email || '',
                password: ''
            });
            setModal('perfil');
        } catch (error) {
            mostrarToast(error.message, 'error');
        }
    }

    async function guardarPerfil(evento) {
        evento.preventDefault();

        try {
            setEnviando(true);
            const { datos } = await api('/api/usuarios/perfil', {
                method: 'PUT',
                body: JSON.stringify(perfilForm)
            });

            const actualizado = { ...usuario, ...datos.usuario };
            localStorage.setItem('usuario', JSON.stringify(actualizado));
            setUsuario(actualizado);
            setPerfilForm(anterior => ({ ...anterior, password: '' }));
            setModal(null);
            mostrarToast('Perfil actualizado correctamente');
        } catch (error) {
            mostrarToast(error.message, 'error');
        } finally {
            setEnviando(false);
        }
    }

    // ==========================================
    // CARRITO Y PEDIDOS
    // ==========================================

    function agregarCarrito(producto) {
        setCarrito(anterior => {
            const existente = anterior.find(item => item.id === producto.id);

            if (existente) {
                return anterior.map(item =>
                    item.id === producto.id
                        ? { ...item, cantidad: item.cantidad + 1 }
                        : item
                );
            }

            return [...anterior, { ...producto, cantidad: 1 }];
        });

        mostrarToast(`${producto.nombre} agregado al carrito`);
    }

    function cambiarCantidad(id, delta) {
        setCarrito(anterior =>
            anterior
                .map(item =>
                    item.id === id
                        ? { ...item, cantidad: item.cantidad + delta }
                        : item
                )
                .filter(item => item.cantidad > 0)
        );
    }

    function quitarCarrito(id) {
        setCarrito(anterior => anterior.filter(item => item.id !== id));
    }

    function calcularTotal() {
        return carrito.reduce(
            (total, item) => total + Number(item.precio) * item.cantidad,
            0
        );
    }

    const cantidadCarrito = carrito.reduce(
        (total, item) => total + item.cantidad,
        0
    );

    async function crearPedido(evento) {
        evento.preventDefault();

        if (!usuario) {
            setModal('login');
            return;
        }

        if (carrito.length === 0) {
            mostrarToast('El carrito está vacío', 'error');
            return;
        }

        try {
            setEnviando(true);
            const { datos } = await api('/api/pedidos', {
                method: 'POST',
                body: JSON.stringify({
                    direccionEntrega: direccion,
                    productos: carrito.map(item => ({
                        productoId: item.id,
                        cantidad: item.cantidad
                    }))
                })
            });

            setCarrito([]);
            setDireccion('');
            setModal(null);
            mostrarToast(`¡Pedido #${datos.pedido.id} creado!`);
            cargarProductos();
            cargarDestacados();
        } catch (error) {
            mostrarToast(error.message, 'error');
        } finally {
            setEnviando(false);
        }
    }

    async function abrirPedidos() {
        setModal('pedidos');
        try {
            const { datos } = await api('/api/pedidos');
            setMisPedidos(Array.isArray(datos) ? datos : []);
        } catch (error) {
            mostrarToast(error.message, 'error');
        }
    }

    async function cancelarPedido(id) {
        try {
            await api(`/api/pedidos/${id}/cancelar`, { method: 'PUT' });
            mostrarToast('Pedido cancelado y stock restaurado');
            const { datos } = await api('/api/pedidos');
            setMisPedidos(Array.isArray(datos) ? datos : []);
            cargarProductos();
            cargarDestacados();
        } catch (error) {
            mostrarToast(error.message, 'error');
        }
    }

    // ==========================================
    // FAVORITOS
    // ==========================================

    async function alternarFavorito(producto) {
        if (!usuario) {
            setModal('login');
            mostrarToast('Inicia sesión para guardar favoritos', 'error');
            return;
        }

        const yaExiste = favoritos.some(item => item.id === producto.id);

        try {
            await api(`/api/usuarios/favoritos/${producto.id}`, {
                method: yaExiste ? 'DELETE' : 'POST'
            });

            setFavoritos(anterior =>
                yaExiste
                    ? anterior.filter(item => item.id !== producto.id)
                    : [...anterior, producto]
            );

            mostrarToast(
                yaExiste
                    ? 'Eliminado de favoritos'
                    : 'Agregado a favoritos'
            );
        } catch (error) {
            mostrarToast(error.message, 'error');
        }
    }

    // ==========================================
    // RESEÑAS Y DETALLE
    // ==========================================

    async function abrirDetalle(producto) {
        setProductoDetalle(producto);
        setResenaForm({ calificacion: 5, comentario: '' });
        setModal('detalle');
        await cargarResenas(producto.id);
    }

    async function cargarResenas(productoId) {
        try {
            const { datos } = await api(
                `/api/productos/${productoId}/resenas`
            );
            setResenas(Array.isArray(datos.resenas) ? datos.resenas : []);
            setPromedioResenas(datos.promedio || 0);
        } catch (error) {
            mostrarToast(error.message, 'error');
        }
    }

    async function publicarResena(evento) {
        evento.preventDefault();
        if (!productoDetalle) return;

        try {
            setEnviando(true);
            await api(`/api/productos/${productoDetalle.id}/resenas`, {
                method: 'POST',
                body: JSON.stringify(resenaForm)
            });

            setResenaForm({ calificacion: 5, comentario: '' });
            await cargarResenas(productoDetalle.id);
            cargarProductos();
            cargarDestacados();
            mostrarToast('¡Gracias por tu reseña!');
        } catch (error) {
            mostrarToast(error.message, 'error');
        } finally {
            setEnviando(false);
        }
    }

    async function eliminarResena(resenaId) {
        try {
            await api(
                `/api/productos/${productoDetalle.id}/resenas/${resenaId}`,
                { method: 'DELETE' }
            );
            await cargarResenas(productoDetalle.id);
            cargarProductos();
            cargarDestacados();
            mostrarToast('Reseña eliminada');
        } catch (error) {
            mostrarToast(error.message, 'error');
        }
    }

    // ==========================================
    // PANEL ADMIN
    // ==========================================

    async function abrirAdmin() {
        setModal('admin');
        setAdminStats(null);
        try {
            const { datos } = await api('/api/admin/estadisticas');
            setAdminStats(datos);
        } catch (error) {
            mostrarToast(error.message, 'error');
        }
    }

    const esAdmin = usuario && usuario.rol === 'ADMIN';

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div className="app">
            <header className="navbar">
                <div className="logo">👗 FashionStore</div>

                <nav>
                    <a href="#inicio">Inicio</a>
                    <a href="#destacados">Destacados</a>
                    <a href="#productos">Productos</a>
                    <a href="#nosotros">Nosotros</a>

                    {usuario && (
                        <>
                            <button
                                className="cart-nav"
                                onClick={() => setModal('favoritos')}
                            >
                                ❤️ Favoritos
                            </button>

                            <button className="cart-nav" onClick={abrirPedidos}>
                                📦 Pedidos
                            </button>

                            {esAdmin && (
                                <button className="admin-nav" onClick={abrirAdmin}>
                                    📊 Panel
                                </button>
                            )}

                            <button
                                className="cart-nav"
                                onClick={() => setModal('carrito')}
                            >
                                🛒 ({cantidadCarrito})
                            </button>
                        </>
                    )}

                    {!usuario ? (
                        <button
                            className="login-button"
                            onClick={() => {
                                setModoRegistro(false);
                                setModal('login');
                            }}
                        >
                            Iniciar sesión
                        </button>
                    ) : (
                        <div className="user-area">
                            <button className="user-name" onClick={abrirPerfil}>
                                Hola, {usuario.nombre}
                            </button>
                            <button className="logout-button" onClick={cerrarSesion}>
                                Salir
                            </button>
                        </div>
                    )}
                </nav>
            </header>

            {toast && (
                <div className={`toast ${toast.tipo}`}>{toast.texto}</div>
            )}

            <section className="hero" id="inicio">
                <div className="hero-content">
                    <span className="hero-label">NUEVA COLECCIÓN 2026</span>
                    <h1>Tu estilo,<br />tu esencia.</h1>
                    <p>
                        Descubre nuestra colección de moda, guarda tus
                        favoritos y encuentra las prendas perfectas para
                        expresar tu estilo.
                    </p>
                    <a href="#productos" className="hero-button">
                        Ver productos
                    </a>
                </div>
                <div className="hero-decoration">
                    <div className="circle">
                        <img
                            src="/images/hero-moda.jpg"
                            alt="Colección de moda FashionStore"
                        />
                    </div>
                </div>
            </section>

            {destacados.length > 0 && (
                <section className="destacados-section" id="destacados">
                    <div className="section-title">
                        <span>SELECCIÓN ESPECIAL</span>
                        <h2>Destacados de la semana</h2>
                        <p>Lo más buscado por nuestra comunidad.</p>
                    </div>
                    <div className="products-grid">
                        {destacados.map(producto => (
                            <TarjetaProducto
                                key={`dest-${producto.id}`}
                                producto={producto}
                                esFavorito={favoritos.some(
                                    fav => fav.id === producto.id
                                )}
                                onFavorito={alternarFavorito}
                                onDetalle={abrirDetalle}
                                onAgregar={agregarCarrito}
                            />
                        ))}
                    </div>
                </section>
            )}

            <section className="products-section" id="productos">
                <div className="section-title">
                    <span>FASHIONSTORE</span>
                    <h2>Nuestros productos</h2>
                    <p>
                        {totalProductos} prendas disponibles para ti.
                    </p>
                </div>

                <div className="filtros">
                    <input
                        type="search"
                        placeholder="🔍 Buscar por nombre o descripción..."
                        value={filtros.q}
                        onChange={e => cambiarFiltro('q', e.target.value)}
                    />

                    <select
                        value={filtros.categoria}
                        onChange={e =>
                            cambiarFiltro('categoria', e.target.value)
                        }
                    >
                        <option value="">Todas las categorías</option>
                        {categorias.map(categoria => (
                            <option key={categoria.id} value={categoria.id}>
                                {categoria.nombre}
                            </option>
                        ))}
                    </select>

                    <input
                        type="number"
                        min="0"
                        placeholder="Precio mín."
                        value={filtros.min}
                        onChange={e => cambiarFiltro('min', e.target.value)}
                    />

                    <input
                        type="number"
                        min="0"
                        placeholder="Precio máx."
                        value={filtros.max}
                        onChange={e => cambiarFiltro('max', e.target.value)}
                    />

                    <select
                        value={filtros.orden}
                        onChange={e => cambiarFiltro('orden', e.target.value)}
                    >
                        <option value="recientes">Más recientes</option>
                        <option value="precio_asc">Precio: menor a mayor</option>
                        <option value="precio_desc">Precio: mayor a menor</option>
                        <option value="nombre">Nombre A-Z</option>
                    </select>

                    <label className="check-destacado">
                        <input
                            type="checkbox"
                            checked={filtros.destacado}
                            onChange={e =>
                                cambiarFiltro('destacado', e.target.checked)
                            }
                        />
                        Solo destacados
                    </label>

                    <button className="limpiar-button" onClick={limpiarFiltros}>
                        Limpiar
                    </button>
                </div>

                {cargando ? (
                    <div className="mensaje">Cargando productos...</div>
                ) : productos.length === 0 ? (
                    <div className="mensaje">
                        No encontramos productos con esos filtros.
                    </div>
                ) : (
                    <div className="products-grid">
                        {productos.map(producto => (
                            <TarjetaProducto
                                key={producto.id}
                                producto={producto}
                                esFavorito={favoritos.some(
                                    fav => fav.id === producto.id
                                )}
                                onFavorito={alternarFavorito}
                                onDetalle={abrirDetalle}
                                onAgregar={agregarCarrito}
                            />
                        ))}
                    </div>
                )}
            </section>

            <section className="about" id="nosotros">
                <div>
                    <span>¿QUIÉNES SOMOS?</span>
                    <h2>Moda que representa<br />tu personalidad.</h2>
                    <p>
                        FashionStore es una plataforma web desarrollada con
                        React, Node, MongoDB, Docker y Kubernetes para
                        facilitar la gestión y comercialización de productos
                        de moda.
                    </p>
                </div>
                <div className="about-box">
                    <div>🛍️</div>
                    <h3>Compra fácil</h3>
                    <p>
                        Busca, filtra, guarda favoritos, opina y compra tus
                        prendas favoritas de manera rápida y sencilla.
                    </p>
                </div>
            </section>

            <footer>
                <strong>FashionStore</strong>
                <span>© 2026 - Ingeniería Web II · MongoDB + Docker + K8s</span>
            </footer>

            {/* LOGIN / REGISTRO */}
            {modal === 'login' && (
                <Modal
                    titulo={modoRegistro ? 'Crear cuenta' : 'Bienvenido'}
                    icono="👗"
                    onCerrar={() => setModal(null)}
                >
                    <p>
                        {modoRegistro
                            ? 'Regístrate en FashionStore'
                            : 'Ingresa a tu cuenta'}
                    </p>

                    <form
                        onSubmit={modoRegistro ? registrarse : iniciarSesion}
                    >
                        {modoRegistro && (
                            <input
                                type="text"
                                placeholder="Nombre completo"
                                value={nombre}
                                onChange={e => setNombre(e.target.value)}
                                required
                            />
                        )}

                        <input
                            type="email"
                            placeholder="Correo electrónico"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                        />

                        <input
                            type="password"
                            placeholder="Contraseña"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                        />

                        <button
                            type="submit"
                            className="submit-button"
                            disabled={enviando}
                        >
                            {enviando
                                ? 'Un momento...'
                                : modoRegistro
                                    ? 'Registrarme'
                                    : 'Ingresar'}
                        </button>
                    </form>

                    <button
                        className="switch-mode"
                        onClick={() => {
                            setModoRegistro(!modoRegistro);
                            setEmail('');
                            setPassword('');
                        }}
                    >
                        {modoRegistro
                            ? 'Ya tengo una cuenta'
                            : 'Crear una cuenta'}
                    </button>

                    <p className="demo-credentials">
                        Demo admin: admin@fashionstore.com / Admin1234
                    </p>
                </Modal>
            )}

            {/* CARRITO */}
            {modal === 'carrito' && (
                <Modal
                    titulo="Mi carrito"
                    icono="🛒"
                    onCerrar={() => setModal(null)}
                    ancho="cart-modal"
                >
                    {carrito.length === 0 ? (
                        <div className="empty-cart">
                            <p>Tu carrito está vacío.</p>
                        </div>
                    ) : (
                        <>
                            <div className="cart-items">
                                {carrito.map(item => (
                                    <div className="cart-item" key={item.id}>
                                        <div>
                                            <strong>{item.nombre}</strong>
                                            <small>
                                                {formatoMoneda(item.precio)} c/u
                                            </small>
                                        </div>

                                        <div className="quantity-controls">
                                            <button
                                                onClick={() =>
                                                    cambiarCantidad(item.id, -1)
                                                }
                                            >
                                                −
                                            </button>
                                            <span>{item.cantidad}</span>
                                            <button
                                                onClick={() =>
                                                    cambiarCantidad(item.id, 1)
                                                }
                                            >
                                                +
                                            </button>
                                        </div>

                                        <div>
                                            <strong>
                                                {formatoMoneda(
                                                    item.precio * item.cantidad
                                                )}
                                            </strong>
                                            <button
                                                className="remove-button"
                                                onClick={() =>
                                                    quitarCarrito(item.id)
                                                }
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="cart-total">
                                <span>Total</span>
                                <strong>{formatoMoneda(calcularTotal())}</strong>
                            </div>

                            <button
                                className="submit-button"
                                onClick={() => setModal('pedido')}
                            >
                                Realizar pedido
                            </button>
                        </>
                    )}
                </Modal>
            )}

            {/* CONFIRMAR PEDIDO */}
            {modal === 'pedido' && (
                <Modal
                    titulo="Confirmar pedido"
                    icono="📦"
                    onCerrar={() => setModal(null)}
                >
                    <p>Ingresa la dirección de entrega.</p>

                    <form onSubmit={crearPedido}>
                        <textarea
                            placeholder="Dirección de entrega"
                            value={direccion}
                            onChange={e => setDireccion(e.target.value)}
                            required
                        />

                        <div className="order-total">
                            <span>Total:</span>
                            <strong>{formatoMoneda(calcularTotal())}</strong>
                        </div>

                        <button
                            type="submit"
                            className="submit-button"
                            disabled={enviando}
                        >
                            {enviando ? 'Procesando...' : 'Confirmar pedido'}
                        </button>
                    </form>
                </Modal>
            )}

            {/* DETALLE Y RESEÑAS */}
            {modal === 'detalle' && productoDetalle && (
                <Modal
                    titulo={productoDetalle.nombre}
                    icono="👗"
                    onCerrar={() => setModal(null)}
                    ancho="detail-modal"
                >
                    <div className="detalle-resumen">
                        {productoDetalle.imagen && (
                            <img
                                className="detalle-imagen"
                                src={productoDetalle.imagen}
                                alt={productoDetalle.nombre}
                            />
                        )}
                        <span className="category">
                            {productoDetalle.categoria?.nombre || 'Moda'}
                        </span>
                        <p>{productoDetalle.descripcion}</p>
                        <div className="detalle-precio">
                            <strong>
                                {formatoMoneda(productoDetalle.precio)}
                            </strong>
                            <span>Stock: {productoDetalle.stock}</span>
                        </div>
                        <button
                            className="submit-button"
                            disabled={productoDetalle.stock <= 0}
                            onClick={() => {
                                agregarCarrito(productoDetalle);
                                setModal('carrito');
                            }}
                        >
                            Agregar al carrito
                        </button>
                    </div>

                    <div className="seccion-resenas">
                        <h3>
                            Reseñas
                            <span className="promedio">
                                <Estrellas valor={promedioResenas} />
                                {promedioResenas.toFixed(1)} · {resenas.length}
                            </span>
                        </h3>

                        {resenas.length === 0 ? (
                            <p className="sin-resenas">
                                Sé la primera persona en opinar.
                            </p>
                        ) : (
                            <div className="reviews-list">
                                {resenas.map(resena => (
                                    <div
                                        className="review-item"
                                        key={resena.id}
                                    >
                                        <div className="review-head">
                                            <strong>
                                                {resena.usuario?.nombre ||
                                                    'Cliente'}
                                            </strong>
                                            <Estrellas
                                                valor={resena.calificacion}
                                            />
                                        </div>
                                        <p>{resena.comentario}</p>
                                        {(esAdmin ||
                                            resena.usuario?.id === usuario?.id) && (
                                            <button
                                                className="remove-button"
                                                onClick={() =>
                                                    eliminarResena(resena.id)
                                                }
                                            >
                                                Eliminar
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        {usuario ? (
                            <form
                                className="review-form"
                                onSubmit={publicarResena}
                            >
                                <select
                                    value={resenaForm.calificacion}
                                    onChange={e =>
                                        setResenaForm(anterior => ({
                                            ...anterior,
                                            calificacion: Number(e.target.value)
                                        }))
                                    }
                                >
                                    {[5, 4, 3, 2, 1].map(numero => (
                                        <option key={numero} value={numero}>
                                            {'★'.repeat(numero)} ({numero})
                                        </option>
                                    ))}
                                </select>

                                <textarea
                                    placeholder="Cuéntanos qué te pareció..."
                                    value={resenaForm.comentario}
                                    onChange={e =>
                                        setResenaForm(anterior => ({
                                            ...anterior,
                                            comentario: e.target.value
                                        }))
                                    }
                                    required
                                />

                                <button
                                    type="submit"
                                    className="submit-button"
                                    disabled={enviando}
                                >
                                    Publicar reseña
                                </button>
                            </form>
                        ) : (
                            <button
                                className="switch-mode"
                                onClick={() => setModal('login')}
                            >
                                Inicia sesión para dejar tu opinión
                            </button>
                        )}
                    </div>
                </Modal>
            )}

            {/* FAVORITOS */}
            {modal === 'favoritos' && (
                <Modal
                    titulo="Mis favoritos"
                    icono="❤️"
                    onCerrar={() => setModal(null)}
                    ancho="cart-modal"
                >
                    {favoritos.length === 0 ? (
                        <div className="empty-cart">
                            <p>Aún no tienes favoritos guardados.</p>
                        </div>
                    ) : (
                        <div className="cart-items">
                            {favoritos.map(producto => (
                                <div className="cart-item" key={producto.id}>
                                    <div>
                                        <strong>{producto.nombre}</strong>
                                        <small>
                                            {producto.categoria?.nombre || 'Moda'}
                                        </small>
                                    </div>
                                    <div>
                                        <strong>
                                            {formatoMoneda(producto.precio)}
                                        </strong>
                                        <button
                                            className="remove-button"
                                            onClick={() =>
                                                alternarFavorito(producto)
                                            }
                                        >
                                            Quitar
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Modal>
            )}

            {/* MIS PEDIDOS */}
            {modal === 'pedidos' && (
                <Modal
                    titulo="Mis pedidos"
                    icono="📦"
                    onCerrar={() => setModal(null)}
                    ancho="cart-modal"
                >
                    {misPedidos.length === 0 ? (
                        <div className="empty-cart">
                            <p>Todavía no has realizado pedidos.</p>
                        </div>
                    ) : (
                        <div className="cart-items">
                            {misPedidos.map(pedido => (
                                <div className="cart-item" key={pedido.id}>
                                    <div>
                                        <strong>Pedido #{pedido.id.slice(-6)}</strong>
                                        <small>
                                            {formatoMoneda(pedido.total)}
                                        </small>
                                    </div>
                                    <div className="pedido-estado">
                                        <span
                                            className={`status-badge ${String(
                                                pedido.estado
                                            ).toLowerCase()}`}
                                        >
                                            {pedido.estado}
                                        </span>
                                        {['PENDIENTE', 'CONFIRMADO'].includes(
                                            pedido.estado
                                        ) && (
                                            <button
                                                className="remove-button"
                                                onClick={() =>
                                                    cancelarPedido(pedido.id)
                                                }
                                            >
                                                Cancelar
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Modal>
            )}

            {/* PERFIL */}
            {modal === 'perfil' && (
                <Modal
                    titulo="Mi perfil"
                    icono="👤"
                    onCerrar={() => setModal(null)}
                >
                    <p>Actualiza tus datos personales.</p>
                    <form onSubmit={guardarPerfil}>
                        <input
                            type="text"
                            placeholder="Nombre"
                            value={perfilForm.nombre}
                            onChange={e =>
                                setPerfilForm(anterior => ({
                                    ...anterior,
                                    nombre: e.target.value
                                }))
                            }
                            required
                        />
                        <input
                            type="email"
                            placeholder="Correo electrónico"
                            value={perfilForm.email}
                            onChange={e =>
                                setPerfilForm(anterior => ({
                                    ...anterior,
                                    email: e.target.value
                                }))
                            }
                            required
                        />
                        <input
                            type="password"
                            placeholder="Nueva contraseña (opcional)"
                            value={perfilForm.password}
                            onChange={e =>
                                setPerfilForm(anterior => ({
                                    ...anterior,
                                    password: e.target.value
                                }))
                            }
                        />
                        <button
                            type="submit"
                            className="submit-button"
                            disabled={enviando}
                        >
                            Guardar cambios
                        </button>
                    </form>
                </Modal>
            )}

            {/* PANEL ADMIN */}
            {modal === 'admin' && (
                <Modal
                    titulo="Panel de administración"
                    icono="📊"
                    onCerrar={() => setModal(null)}
                    ancho="admin-modal"
                >
                    {!adminStats ? (
                        <div className="mensaje">Cargando estadísticas...</div>
                    ) : (
                        <div className="admin-content">
                            <div className="kpi-grid">
                                <div className="kpi-card">
                                    <span>Ingresos</span>
                                    <strong>
                                        {formatoMoneda(
                                            adminStats.ventas.ingresos
                                        )}
                                    </strong>
                                </div>
                                <div className="kpi-card">
                                    <span>Pedidos</span>
                                    <strong>
                                        {adminStats.totales.pedidos}
                                    </strong>
                                </div>
                                <div className="kpi-card">
                                    <span>Productos</span>
                                    <strong>
                                        {adminStats.totales.productos}
                                    </strong>
                                </div>
                                <div className="kpi-card">
                                    <span>Usuarios</span>
                                    <strong>
                                        {adminStats.totales.usuarios}
                                    </strong>
                                </div>
                            </div>

                            <h3>Ventas por estado</h3>
                            <div className="estados-grid">
                                {Object.entries(
                                    adminStats.ventas.pedidosPorEstado
                                ).map(([estado, cantidad]) => (
                                    <div
                                        className={`status-badge ${estado.toLowerCase()}`}
                                        key={estado}
                                    >
                                        {estado}: {cantidad}
                                    </div>
                                ))}
                            </div>

                            <h3>Productos más vendidos</h3>
                            {adminStats.topProductos.length === 0 ? (
                                <p className="sin-resenas">
                                    Aún no hay ventas registradas.
                                </p>
                            ) : (
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Producto</th>
                                            <th>Unidades</th>
                                            <th>Ingresos</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {adminStats.topProductos.map(item => (
                                            <tr key={item.id}>
                                                <td>{item.nombre}</td>
                                                <td>{item.unidades}</td>
                                                <td>
                                                    {formatoMoneda(item.ingresos)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                            <h3>Alertas de stock</h3>
                            {adminStats.alertas.stockBajo.length === 0 ? (
                                <p className="sin-resenas">
                                    Todos los productos tienen stock suficiente.
                                </p>
                            ) : (
                                <ul className="stock-list">
                                    {adminStats.alertas.stockBajo.map(item => (
                                        <li key={item.id}>
                                            <span>{item.nombre}</span>
                                            <strong>{item.stock} uds.</strong>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}
                </Modal>
            )}
        </div>
    );
}

export default App;

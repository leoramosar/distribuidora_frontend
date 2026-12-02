function empleadoTienePermisos(usuario) {
  return usuario && usuario.rol === 'EMPLOYEE' && usuario.alta_rrhh === true;
}

function tieneModulo(usuario, codigo) {
  if (!usuario) return false;
  if (usuario.rol === 'ADMIN') return true;
  const lista = usuario.permisos || [];
  return lista.indexOf(codigo) !== -1;
}

/** Módulos posibles del menú (código DB → link) */
const MODULOS = [
  { codigo: 'usuarios', href: 'usuarios.html', label: 'Usuarios' },
  { codigo: 'paises', href: 'paises.html', label: 'Paises' },
  { codigo: 'localidades', href: 'localidades.html', label: 'Localidades' },
  { codigo: 'categorias', href: 'categorias.html', label: 'Categorias' },
  { codigo: 'productos', href: 'productos.html', label: 'Productos' },
  { codigo: 'clientes', href: 'clientes.html', label: 'Clientes' },
  { codigo: 'empleados', href: 'empleados.html', label: 'Empleados' },
  { codigo: 'proveedores', href: 'proveedores.html', label: 'Proveedores' },
  { codigo: 'companias', href: 'companias.html', label: 'Companias' },
  { codigo: 'sucursales', href: 'sucursales.html', label: 'Sucursales' },
  { codigo: 'pedidos', href: 'pedidos.html', label: 'Pedidos' },
  { codigo: 'compras', href: 'compras.html', label: 'Compras' },
  { codigo: 'envios', href: 'envios.html', label: 'Envios' },
  { codigo: 'stock', href: 'movimientos.html', label: 'Stock' },
  { codigo: 'historial', href: 'auditoria.html', label: 'Historial' }
];

/** Inserta "Crear pedido" junto a Pedidos (admin / empleado con módulo). */
function conCrearPedido(links) {
  const out = [];
  links.forEach(function (l) {
    if (l.href === 'pedidos.html') {
      out.push({ href: 'crear-pedido.html', label: 'Crear pedido' });
    }
    out.push(l);
  });
  return out;
}

function linksPorUsuario(usuario) {
  const rol = (usuario && usuario.rol) || 'GUEST';
  const comun = [{ href: 'home.html', label: 'Inicio' }];

  if (rol === 'ADMIN') {
    return conCrearPedido(
      comun.concat(
        MODULOS.map(function (m) {
          return { href: m.href, label: m.label };
        })
      )
    );
  }

  if (rol === 'EMPLOYEE') {
    const base = comun.concat([{ href: 'mi-perfil.html', label: 'Mi perfil' }]);
    if (!empleadoTienePermisos(usuario)) return base;
    const extras = MODULOS.filter(function (m) {
      return tieneModulo(usuario, m.codigo);
    }).map(function (m) {
      return { href: m.href, label: m.label };
    });
    return conCrearPedido(base.concat(extras));
  }

  if (rol === 'CUSTOMER') {
    return comun.concat([
      { href: 'perfil-cliente.html', label: 'Mis datos' },
      { href: 'productos.html', label: 'Productos' },
      { href: 'crear-pedido.html', label: 'Crear pedido' },
      { href: 'pedidos.html', label: 'Pedidos' }
    ]);
  }

  return comun;
}

function renderSidebar(active) {
  const usuario = getUsuario();
  const links = linksPorUsuario(usuario);
  const rol = usuario.rol || 'GUEST';

  let html = '<div class="brand">Distribuidora</div>';
  const nombreMostrar = [usuario.nombre, usuario.apellido].filter(Boolean).join(' ') || 'Usuario';
  html += '<div style="padding:8px 14px;font-size:12px;opacity:.85;">' +
    nombreMostrar + '<br><b>' + rol + '</b>';
  if (usuario.account_status) {
    html += ' · ' + usuario.account_status;
  }
  html += '</div>';

  links.forEach(function (l) {
    const cls = active && l.href.indexOf(active) === 0 ? 'active' : '';
    html += '<a class="' + cls + '" href="' + l.href + '">' + l.label + '</a>';
  });
  html += '<a href="#" class="salir" id="logout">Salir</a>';

  const el = document.getElementById('sidebar');
  if (el) el.innerHTML = html;

  const logoutBtn = document.getElementById('logout');
  if (logoutBtn) {
    logoutBtn.onclick = function (e) {
      e.preventDefault();
      logout();
    };
  }
}

function requirePermisosEmpleado() {
  const u = getUsuario();
  if (u.rol === 'EMPLOYEE' && u.alta_rrhh !== true) {
    window.location.href = 'home.html';
  }
}

/** Bloquea página si el empleado no tiene ese módulo en DB */
function requireModulo(codigo) {
  const u = getUsuario();
  if (u.rol === 'ADMIN') return;
  if (u.rol === 'CUSTOMER' && ['productos', 'pedidos', 'envios'].indexOf(codigo) >= 0) return;
  if (u.rol === 'EMPLOYEE') {
    requirePermisosEmpleado();
    if (!tieneModulo(u, codigo)) {
      window.location.href = 'home.html';
    }
  }
}

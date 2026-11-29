function renderSidebar(active) {
  const links = [
    { href: 'home.html', label: 'Inicio' },
    { href: 'usuarios.html', label: 'Usuarios' },
    { href: 'paises.html', label: 'Paises' },
    { href: 'localidades.html', label: 'Localidades' },
    { href: 'categorias.html', label: 'Categorias' },
    { href: 'productos.html', label: 'Productos' },
    { href: 'clientes.html', label: 'Clientes' },
    { href: 'empleados.html', label: 'Empleados' },
    { href: 'proveedores.html', label: 'Proveedores' },
    { href: 'companias.html', label: 'Companias' },
    { href: 'pedidos.html', label: 'Pedidos' },
    { href: 'compras.html', label: 'Compras' },
    { href: 'envios.html', label: 'Envios' },
    { href: 'movimientos.html', label: 'Stock' },
    { href: 'auditoria.html', label: 'Historial' }
  ];

  let html = '<div class="brand">Distribuidora</div>';
  links.forEach(function (l) {
    html += '<a href="' + l.href + '">' + l.label + '</a>';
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

async function fillSelect(selectId, path, labelFn, valueFn, placeholder) {
  const el = document.getElementById(selectId);
  if (!el) return;

  const data = await api(path);
  el.innerHTML = '';

  const first = document.createElement('option');
  first.value = '';
  first.textContent = placeholder || 'Seleccionar...';
  first.disabled = true;
  first.selected = true;
  el.appendChild(first);

  if (!data.length) {
    return;
  }

  data.forEach(function (item) {
    const opt = document.createElement('option');
    opt.value = valueFn ? valueFn(item) : item.id;
    opt.textContent = labelFn ? labelFn(item) : (item.nombre || item.id);
    el.appendChild(opt);
  });
}

function requireSelect(selectId, nombreCampo) {
  const el = document.getElementById(selectId);
  if (!el || !el.value) {
    throw new Error('Debes elegir ' + (nombreCampo || 'una opción'));
  }
  return el.value;
}

function setSelectValue(selectId, value) {
  const el = document.getElementById(selectId);
  if (!el) return;
  const v = value == null ? '' : String(value);
  // si el option no existe (placeholder disabled), lo agregamos temporal
  let found = false;
  for (let i = 0; i < el.options.length; i++) {
    if (el.options[i].value === v) {
      found = true;
      break;
    }
  }
  if (v && !found) {
    const opt = document.createElement('option');
    opt.value = v;
    opt.textContent = v;
    el.appendChild(opt);
  }
  el.value = v;
}

function labelLocalidad(l) {
  return l.nombre + (l.pais ? ' (' + l.pais.nombre + ')' : '');
}

function optionalLocalidadId() {
  const el = document.getElementById('id_localidad');
  if (!el || !el.value) return null;
  return Number(el.value);
}

function nombreLocalidad(item) {
  if (item.localidad) return labelLocalidad(item.localidad);
  if (item.id_localidad) return item.id_localidad;
  return '-';
}

// Validaciones del front = mismas reglas/mensajes del backend (express-validator / model)
function requireText(inputId, mensaje) {
  const v = String(document.getElementById(inputId).value || '').trim();
  if (!v) throw new Error(mensaje);
  return v;
}

function requireFloatMin(inputId, min, mensaje) {
  const n = Number(document.getElementById(inputId).value);
  if (Number.isNaN(n) || n < min) throw new Error(mensaje);
  return n;
}

function requireIntMin(inputId, min, mensaje) {
  const raw = document.getElementById(inputId).value;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < min) throw new Error(mensaje);
  return n;
}

function requireDate(inputId, mensaje) {
  const v = document.getElementById(inputId).value;
  if (!v) throw new Error(mensaje);
  return v;
}

function calcularEdadFront(fechaNacimiento) {
  const birth = new Date(fechaNacimiento);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

function requireMayorDe18(inputId) {
  const v = requireDate(inputId, 'fecha_nacimiento inválida');
  if (calcularEdadFront(v) < 18) {
    throw new Error('El empleado debe ser mayor de 18 años');
  }
  return v;
}

function requireFechaEnvioNoAnterior(inputId) {
  const v = document.getElementById(inputId).value;
  if (!v) return null;
  const f = new Date(v);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  if (f < hoy) {
    throw new Error('No se permiten fechas de envío anteriores a hoy');
  }
  return v;
}

function hoyISO() {
  return new Date().toISOString().slice(0, 10);
}

// Misma regla que backend helpers/enviosEstado.ts
function validarTransicionEnvioFront(estadoActual, estadoNuevo) {
  if (!estadoNuevo || estadoNuevo === estadoActual) return;
  const orden = {
    preparando: 1,
    en_camino: 2,
    entregado: 3,
    retirado: 3,
    cancelado: 4
  };
  const finales = { entregado: true, retirado: true, cancelado: true };
  if (finales[estadoActual] && estadoNuevo !== estadoActual) {
    throw new Error('No se puede cambiar un envío ' + estadoActual + ' a ' + estadoNuevo);
  }
  if (orden[estadoNuevo] < orden[estadoActual]) {
    throw new Error('No se puede volver de ' + estadoActual + ' a ' + estadoNuevo);
  }
}

function validarTransicionPedidoFront(estadoActual, estadoNuevo) {
  if (!estadoNuevo || estadoNuevo === estadoActual) return;
  const finales = { facturado: true, cancelado: true };
  if (finales[estadoActual] && estadoNuevo !== estadoActual) {
    throw new Error('No se puede cambiar un pedido ' + estadoActual + ' a ' + estadoNuevo);
  }
  const orden = { pendiente: 1, confirmado: 2, facturado: 3, cancelado: 4 };
  if (estadoNuevo === 'cancelado') {
    if (estadoActual !== 'pendiente' && estadoActual !== 'confirmado') {
      throw new Error('Solo se puede cancelar un pedido pendiente o confirmado');
    }
    return;
  }
  if (orden[estadoNuevo] < orden[estadoActual]) {
    throw new Error('No se puede volver de ' + estadoActual + ' a ' + estadoNuevo);
  }
}

function esEmailValidoFront(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function esCuitValidoFront(cuit) {
  const limpio = String(cuit || '').trim();
  if (!limpio) return false;
  if (/^\d{2}-\d{8}-\d$/.test(limpio)) return true;
  if (/^\d{8,13}$/.test(limpio.replace(/-/g, ''))) return true;
  return false;
}

const API_URL = 'http://localhost:3000';

function getToken() {
  return localStorage.getItem('token');
}

function setToken(token) {
  localStorage.setItem('token', token);
}

function clearToken() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
}

function setUsuario(usuario) {
  localStorage.setItem('usuario', JSON.stringify(usuario || {}));
}

function getUsuario() {
  try {
    return JSON.parse(localStorage.getItem('usuario') || '{}');
  } catch {
    return {};
  }
}

function requireAuth() {
  if (!getToken()) {
    window.location.href = 'login.html';
  }
}

function logout() {
  clearToken();
  window.location.href = 'login.html';
}

async function api(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const token = getToken();
  if (token) {
    headers.Authorization = 'Bearer ' + token;
  }

  const res = await fetch(API_URL + path, {
    ...options,
    headers
  });

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
  }

  if (!res.ok) {
    const msg = (data && data.error) ? data.error : ('Error ' + res.status);
    throw new Error(msg);
  }

  return data;
}

function showMsg(el, text, type) {
  el.className = 'msg ' + (type || '');
  el.textContent = text;
  el.style.display = 'block';
}

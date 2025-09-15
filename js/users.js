
// users.js - Gerenciamento de usuários (localStorage + camadas para API)
// Usage: include after app.js in HTML.

const API_BASE = window.API_BASE || null; // if set to string, client will use fetch to talk to API

// --- Local storage helpers ---
function getUsers() {
  const data = localStorage.getItem("gt_users");
  if (!data) {
    seedMockData();
    return JSON.parse(localStorage.getItem("gt_users")) || [];
  }
  try { return JSON.parse(data); } catch { return []; }
}

function saveUsers(users) {
  localStorage.setItem("gt_users", JSON.stringify(users));
}

function seedMockData() {
  const mock = [
    { id: 1, name: "André", email: "andre@example.com" },
    { id: 2, name: "Mirra Bernardo", email: "mirra@example.com" },
    { id: 3, name: "Tales Honório", email: "tales@example.com" }
  ];
  localStorage.setItem("gt_users", JSON.stringify(mock));
}

// --- CRUD operations (pure local) ---
function createUserLocal(name, email) {
  const users = getUsers();
  const id = users.length ? Math.max(...users.map(u => u.id)) + 1 : 1;
  const u = { id, name, email };
  users.push(u);
  saveUsers(users);
  return u;
}

function deleteUserLocal(id) {
  let users = getUsers().filter(u => u.id !== id);
  saveUsers(users);
  // also remove lists and tasks associated (cascade)
  const lists = getLists().filter(l => l.userId !== id);
  saveLists(lists);
  const tasks = getTasks().filter(t => lists.findIndex(l=>l.id===t.listId)!==-1);
  saveTasks(tasks);
  return true;
}

function updateUserLocal(id, fields) {
  const users = getUsers();
  const idx = users.findIndex(u => u.id === id);
  if (idx === -1) return null;
  users[idx] = { ...users[idx], ...fields };
  saveUsers(users);
  return users[idx];
}

function getUserById(id) {
  return getUsers().find(u => u.id === id) || null;
}

// --- API wrappers (if API_BASE is provided) ---
// These functions will fall back to localStorage when API_BASE is falsy.
async function apiGetUsers() {
  if (!API_BASE) return getUsers();
  const res = await fetch(`${API_BASE}/users`);
  return await res.json();
}
async function apiCreateUser(payload) {
  if (!API_BASE) return createUserLocal(payload.name, payload.email);
  const res = await fetch(`${API_BASE}/users`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  return await res.json();
}
async function apiDeleteUser(id) {
  if (!API_BASE) return deleteUserLocal(id);
  const res = await fetch(`${API_BASE}/users/${id}`, {method:'DELETE'});
  return res.ok;
}

// --- Rendering helpers for usuarios.html ---
function renderUsersTable(containerSelector = "#usersTable") {
  const container = document.querySelector(containerSelector);
  if (!container) return;
  const users = getUsers();
  container.innerHTML = "";
  if (!users.length) {
    container.innerHTML = "<p>Nenhum usuário encontrado.</p>";
    return;
  }
  const table = document.createElement("table");
  table.className = "users-table";
  table.innerHTML = `
    <thead><tr><th>ID</th><th>Nome</th><th>Email</th><th>Ações</th></tr></thead>
    <tbody></tbody>
  `;
  const tbody = table.querySelector("tbody");
  users.forEach(u => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${u.id}</td>
      <td>${u.name}</td>
      <td>${u.email}</td>
      <td>
        <button class="btn-edit" data-id="${u.id}">Editar</button>
        <button class="btn-delete" data-id="${u.id}">Excluir</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
  container.appendChild(table);

  // attach events
  table.querySelectorAll(".btn-delete").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const id = Number(btn.dataset.id);
      if (!confirm("Excluir usuário ID " + id + "?")) return;
      deleteUserLocal(id);
      renderUsersTable(containerSelector);
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  // Auto-render if users page present
  renderUsersTable();
});


// lists.js - Gerenciamento de listas (localStorage + API-ready)

const API_BASE_LISTS = window.API_BASE || null;

function getLists() {
  const data = localStorage.getItem("gt_lists");
  return data ? JSON.parse(data) : seedLists();
}

function saveLists(lists) {
  localStorage.setItem("gt_lists", JSON.stringify(lists));
}

function seedLists() {
  const mock = [
    { id: 1, userId: 1, title: "Pessoal" },
    { id: 2, userId: 1, title: "Trabalho" },
    { id: 3, userId: 2, title: "Compras" }
  ];
  localStorage.setItem("gt_lists", JSON.stringify(mock));
  return mock;
}

function addList(userId, title) {
  const lists = getLists();
  const id = lists.length ? Math.max(...lists.map(l=>l.id))+1 : 1;
  const l = { id, userId, title };
  lists.push(l);
  saveLists(lists);
  return l;
}

function deleteList(id) {
  const lists = getLists().filter(l=>l.id !== id);
  saveLists(lists);
  // remove tasks for that list
  const tasks = getTasks().filter(t=>t.listId !== id);
  saveTasks(tasks);
  return true;
}

function getListsByUser(userId) {
  return getLists().filter(l => l.userId === Number(userId));
}

// API wrappers
async function apiGetLists(userId=null) {
  if (!API_BASE_LISTS) return userId ? getListsByUser(userId) : getLists();
  const url = userId ? `${API_BASE_LISTS}/users/${userId}/lists` : `${API_BASE_LISTS}/lists`;
  const res = await fetch(url);
  return await res.json();
}

// Rendering helpers (listas.html)
function renderListsGrid(containerSelector = "#listsGrid", userId = null) {
  const container = document.querySelector(containerSelector);
  if (!container) return;
  const lists = userId ? getListsByUser(userId) : getLists();
  container.innerHTML = "";
  if (!lists.length) {
    container.innerHTML = "<p>Nenhuma lista.</p>";
    return;
  }
  lists.forEach(l => {
    const card = document.createElement("div");
    card.className = "list-card";
    card.innerHTML = `<h3>${l.title}</h3>
      <div class="list-actions">
        <button class="open-list" data-id="${l.id}">Abrir</button>
        <button class="del-list" data-id="${l.id}">Excluir</button>
      </div>
    `;
    container.appendChild(card);
  });

  container.querySelectorAll(".open-list").forEach(b=>{
    b.addEventListener("click", ()=> {
      const id = b.dataset.id;
      window.location.href = `lista.html?id=${id}`;
    });
  });
  container.querySelectorAll(".del-list").forEach(b=>{
    b.addEventListener("click", ()=> {
      const id = Number(b.dataset.id);
      if (!confirm("Excluir lista?")) return;
      deleteList(id);
      renderListsGrid(containerSelector, userId);
    });
  });
}

document.addEventListener("DOMContentLoaded", ()=>{
  renderListsGrid();
});

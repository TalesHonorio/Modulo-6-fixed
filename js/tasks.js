
// tasks.js - Gerenciamento de tarefas (localStorage + API-ready)

const API_BASE_TASKS = window.API_BASE || null;

function getTasks() {
  const data = localStorage.getItem("gt_tasks");
  return data ? JSON.parse(data) : seedTasks();
}

function saveTasks(tasks) {
  localStorage.setItem("gt_tasks", JSON.stringify(tasks));
}

function seedTasks() {
  const mock = [
    { id:1, listId:1, title:"Ligar para banco", completed:false },
    { id:2, listId:1, title:"Marcar consulta", completed:true },
    { id:3, listId:2, title:"Enviar relatório", completed:false }
  ];
  localStorage.setItem("gt_tasks", JSON.stringify(mock));
  return mock;
}

function getTasksByList(listId) {
  return getTasks().filter(t => Number(t.listId) === Number(listId));
}

function addTask(listId, title) {
  const tasks = getTasks();
  const id = tasks.length ? Math.max(...tasks.map(t=>t.id))+1 : 1;
  const t = { id, listId: Number(listId), title, completed: false };
  tasks.push(t);
  saveTasks(tasks);
  return t;
}

function toggleTask(id) {
  const tasks = getTasks();
  const idx = tasks.findIndex(t=>t.id === Number(id));
  if (idx === -1) return null;
  tasks[idx].completed = !tasks[idx].completed;
  saveTasks(tasks);
  return tasks[idx];
}

function deleteTask(id) {
  const tasks = getTasks().filter(t=>t.id !== Number(id));
  saveTasks(tasks);
  return true;
}

// API wrappers
async function apiGetTasks(listId) {
  if (!API_BASE_TASKS) return getTasksByList(listId);
  const res = await fetch(`${API_BASE_TASKS}/lists/${listId}/tasks`);
  return await res.json();
}

// Rendering helper for a list detail page (lista.html)
function renderTaskList(containerSelector = "#tasksContainer", listId=null) {
  const container = document.querySelector(containerSelector);
  if (!container) return;
  if (!listId) {
    container.innerHTML = "<p>Lista inválida.</p>";
    return;
  }
  const tasks = getTasksByList(listId);
  container.innerHTML = "";
  const ul = document.createElement("ul");
  ul.className = "task-list";
  tasks.forEach(t=>{
    const li = document.createElement("li");
    li.className = t.completed ? "task done" : "task";
    li.innerHTML = `
      <label>
        <input type="checkbox" data-id="${t.id}" ${t.completed ? "checked" : ""}/> 
        <span class="task-title">${t.title}</span>
      </label>
      <button class="del-task" data-id="${t.id}">Excluir</button>
    `;
    ul.appendChild(li);
  });
  container.appendChild(ul);

  // events
  ul.querySelectorAll('input[type="checkbox"]').forEach(cb=>{
    cb.addEventListener("change", ()=>{
      const id = Number(cb.dataset.id);
      toggleTask(id);
      renderTaskList(containerSelector, listId);
    });
  });
  ul.querySelectorAll('.del-task').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = Number(btn.dataset.id);
      if (!confirm("Excluir tarefa?")) return;
      deleteTask(id);
      renderTaskList(containerSelector, listId);
    });
  });
}

document.addEventListener("DOMContentLoaded", ()=>{
  // If page has #tasksContainer and URL has ?listId or ?id, auto-render
  const container = document.querySelector("#tasksContainer");
  if (!container) return;
  const params = new URLSearchParams(location.search);
  const id = params.get("id") || params.get("listId");
  if (id) renderTaskList("#tasksContainer", id);
});

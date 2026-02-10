const form = document.getElementById("todoForm");
const input = document.getElementById("todoInput");
const listEl = document.getElementById("list");
const counter = document.getElementById("counter");
const statusText = document.getElementById("statusText");
const clearDoneBtn = document.getElementById("clearDone");
const clearAllBtn = document.getElementById("clearAll");

const STORAGE_KEY = "todos_v1";

let todos = loadTodos();

function loadTodos() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function render() {
    listEl.innerHTML = "";

    if (todos.length === 0) {
        listEl.innerHTML = `<div class="empty">No tasks. Add your first one</div>`;
    } else {
        todos.forEach((t) => {
            const li = document.createElement("li");
            li.className = t.done ? "done" : "";
            li.dataset.id = t.id;

            li.innerHTML = `
            <div class="left">
              <input class="check" type="checkbox" ${t.done ? "checked" : ""} />
              <span class="text" title="${escapeHtml(t.text)}">${escapeHtml(t.text)}</span>
            </div>
            <div class="btns">
              <button class="iconBtn edit" type="button">Edit</button>
              <button class="iconBtn del" type="button">Delete</button>
            </div>
          `;

            listEl.appendChild(li);
        });
    }

    const doneCount = todos.filter((t) => t.done).length;
    counter.textContent = `${todos.length} task${todos.length === 1 ? "" : "s"}`;
    statusText.textContent =
        todos.length === 0
            ? "No tasks yet."
            : `${doneCount} done / ${todos.length - doneCount} active`;

    saveTodos();
}

function escapeHtml(str) {
    return str.replace(
        /[&<>"']/g,
        (m) =>
            ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;",
            })[m],
    );
}

form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    todos.unshift({ id: uid(), text, done: false });
    input.value = "";
    render();
});

listEl.addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (!li) return;

    const id = li.dataset.id;
    const idx = todos.findIndex((t) => t.id === id);
    if (idx === -1) return;

    if (e.target.classList.contains("del")) {
        todos.splice(idx, 1);
        render();
    }

    if (e.target.classList.contains("edit")) {
        const newText = prompt("Edit task:", todos[idx].text);
        if (newText === null) return;
        const cleaned = newText.trim();
        if (!cleaned) return;
        todos[idx].text = cleaned;
        render();
    }
});

listEl.addEventListener("change", (e) => {
    if (!e.target.classList.contains("check")) return;
    const li = e.target.closest("li");
    const id = li.dataset.id;

    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    todo.done = e.target.checked;
    render();
});

clearDoneBtn.addEventListener("click", () => {
    todos = todos.filter((t) => !t.done);
    render();
});

clearAllBtn.addEventListener("click", () => {
    todos = [];
    render();
});

render();

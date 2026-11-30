const DEMO_MODE = true;
const API_URL = "/api/tasks";
const GROUP_ID = 1;
const STORAGE_KEY = "togetherplan_demo_tasks";

let tasks = [];
let currentFilter = "all";
let searchQuery = "";

const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const formMessage = document.getElementById("formMessage");
const listMessage = document.getElementById("listMessage");
const connectionStatus = document.getElementById("connectionStatus");
const submitButton = document.getElementById("submitButton");

function showMessage(element, message, type) {
    element.textContent = message;
    element.className = type;
}

function readDemoTasks() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
}

function saveDemoTasks(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

async function request(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            data?.message || `Eroare HTTP ${response.status}`
        );
    }

    return data;
}

async function loadTasks() {
    try {
        if (DEMO_MODE) {
            tasks = readDemoTasks();

            connectionStatus.textContent = "Mod demonstrativ";
            connectionStatus.className = "connection demo";
        } else {
            const data = await request(
                `${API_URL}?groupId=${GROUP_ID}`
            );

            if (!Array.isArray(data)) {
                throw new Error("Formatul datelor este invalid.");
            }

            tasks = data;

            connectionStatus.textContent = "Server conectat";
            connectionStatus.className = "connection online";
        }

        showMessage(listMessage, "", "");
        renderTasks();
    } catch (error) {
        connectionStatus.textContent = "Eroare de conectare";
        connectionStatus.className = "connection offline";

        showMessage(
            listMessage,
            `Nu s-au putut încărca sarcinile: ${error.message}`,
            "error"
        );
    }
}

function updateStats() {
    const total = tasks.length;

    const done = tasks.filter(
        task => task.status === "done"
    ).length;

    const pending = tasks.filter(
        task => task.status === "pending"
    ).length;

    document.getElementById("totalCount").textContent = total;
    document.getElementById("pendingCount").textContent = pending;
    document.getElementById("doneCount").textContent = done;

    const percent = total
        ? Math.round(done / total * 100)
        : 0;

    document.getElementById("progressText").textContent =
        `${percent}%`;

    document.getElementById("progressBar").style.width =
        `${percent}%`;
}

function createElement(tag, className, content) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (content !== undefined) {
        element.textContent = content;
    }

    return element;
}

function formatDate(value) {
    const parts = String(value).slice(0, 10).split("-");

    if (parts.length !== 3) {
        return value;
    }

    return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

function renderTasks() {
    taskList.replaceChildren();
    updateStats();

    const filteredTasks = tasks.filter(task => {
        const matchesFilter =
            currentFilter === "all" ||
            task.status === currentFilter;

        const matchesSearch =
            task.title.toLowerCase().includes(searchQuery) ||
            task.assignedTo.toLowerCase().includes(searchQuery);

        return matchesFilter && matchesSearch;
    });

    if (filteredTasks.length === 0) {
        taskList.appendChild(
            createElement(
                "p",
                "empty",
                "Nu există sarcini de afișat."
            )
        );

        return;
    }

    filteredTasks.forEach(task => {
        const completed = task.status === "done";

        const card = createElement(
            "article",
            `task-card ${completed ? "completed" : ""}`
        );

        const top = createElement("div", "task-top");

        const title = createElement("h3", "", task.title);

        const status = createElement(
            "span",
            `status ${task.status}`,
            completed ? "Finalizată" : "În așteptare"
        );

        top.append(title, status);

        const details = createElement("div", "task-details");

        details.append(
            createElement(
                "div",
                "",
                `Responsabil: ${task.assignedTo}`
            ),
            createElement(
                "div",
                "",
                `Termen: ${formatDate(task.dueDate)}`
            )
        );

        const button = createElement(
            "button",
            "task-action",
            completed
                ? "Redeschide sarcina"
                : "✓ Marchează finalizată"
        );

        button.type = "button";

        button.addEventListener("click", async () => {
            button.disabled = true;

            await updateTaskStatus(
                task.id,
                completed ? "pending" : "done"
            );

            button.disabled = false;
        });

        card.append(top, details, button);
        taskList.appendChild(card);
    });
}

taskForm.addEventListener("submit", async event => {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const assignedTo = document.getElementById("assignedTo").value;
    const dueDate = document.getElementById("dueDate").value;

    if (!title || !assignedTo || !dueDate) {
        showMessage(
            formMessage,
            "Completează toate câmpurile.",
            "error"
        );

        return;
    }

    if (title.length < 3 || title.length > 100) {
        showMessage(
            formMessage,
            "Denumirea trebuie să aibă între 3 și 100 de caractere.",
            "error"
        );

        return;
    }

    const newTask = {
        groupId: GROUP_ID,
        title,
        assignedTo,
        dueDate,
        status: "pending"
    };

    submitButton.disabled = true;

    try {
        if (DEMO_MODE) {
            const savedTasks = readDemoTasks();

            savedTasks.push({
                ...newTask,
                id: crypto.randomUUID()
            });

            saveDemoTasks(savedTasks);
        } else {
            await request(API_URL, {
                method: "POST",
                body: JSON.stringify(newTask)
            });
        }

        taskForm.reset();

        currentFilter = "all";
        searchQuery = "";

        document.getElementById("searchInput").value = "";

        document.querySelectorAll(".filter").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.filter === "all"
            );
        });

        showMessage(
            formMessage,
            "Sarcina a fost adăugată cu succes!",
            "success"
        );

        await loadTasks();
    } catch (error) {
        showMessage(formMessage, error.message, "error");
    } finally {
        submitButton.disabled = false;
    }
});

async function updateTaskStatus(id, status) {
    try {
        if (DEMO_MODE) {
            const savedTasks = readDemoTasks();

            const task = savedTasks.find(
                item => item.id === id
            );

            if (!task) {
                throw new Error("Sarcina nu a fost găsită.");
            }

            task.status = status;
            saveDemoTasks(savedTasks);
        } else {
            await request(
                `${API_URL}/${encodeURIComponent(id)}`,
                {
                    method: "PATCH",
                    body: JSON.stringify({ status })
                }
            );
        }

        await loadTasks();
    } catch (error) {
        showMessage(listMessage, error.message, "error");
    }
}

document.querySelectorAll(".filter").forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        document.querySelectorAll(".filter").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        renderTasks();
    });
});

document.getElementById("searchInput")
    .addEventListener("input", event => {
        searchQuery = event.target.value.trim().toLowerCase();
        renderTasks();
    });

document.querySelectorAll("nav a").forEach(link => {
    link.addEventListener("click", () => {
        document.querySelectorAll("nav a").forEach(item => {
            item.classList.remove("active");
        });

        link.classList.add("active");
    });
});

loadTasks();

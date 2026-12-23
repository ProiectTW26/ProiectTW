
const $ = id => document.getElementById(id);

let user = null;
let groups = [];
let group = null;
let tasks = [];
let lists = [];
let events = [];
let page = "dashboard";
let registering = false;
let month = new Date();

const titles = {
    dashboard: "Dashboard",
    groups: "Grupurile mele",
    tasks: "Sarcini",
    shopping: "Cumpărături",
    calendar: "Calendar",
    expenses: "Cheltuieli"
};

async function api(url, method = "GET", data) {
    const options = { method };

    if (data !== undefined) {
        options.headers = {
            "Content-Type": "application/json"
        };
        options.body = JSON.stringify(data);
    }

    const response = await fetch(url, options);

    if (response.status === 204) {
        return null;
    }

    const result = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            result?.message || "Eroare HTTP " + response.status
        );
    }

    return result;
}

function el(tag, text, cls) {
    const node = document.createElement(tag);

    if (text !== undefined) {
        node.textContent = text;
    }

    if (cls) {
        node.className = cls;
    }

    return node;
}

function message(text, error = false, id = "message") {
    $(id).textContent = text;
    $(id).className = error ? "error" : "success";
}

function button(text, action, cls = "secondary") {
    const b = el("button", text, cls);
    b.type = "button";

    b.onclick = async () => {
        b.disabled = true;

        try {
            await action();
        } catch (e) {
            message(e.message, true);
        } finally {
            b.disabled = false;
        }
    };

    return b;
}

function form(id, action) {
    $(id).addEventListener("submit", async e => {
        e.preventDefault();

        const b = e.target.querySelector(
            'button[type="submit"], button:not([type])'
        );

        b.disabled = true;

        try {
            await action();
        } catch (err) {
            message(
                err.message,
                true,
                id === "authForm" ? "authMessage" : "message"
            );
        } finally {
            b.disabled = false;
        }
    });
}

function fillSelect(id, rows, value, label) {
    const select = $(id);
    select.replaceChildren();

    rows.forEach(row => {
        const option = el("option", label(row));
        option.value = value(row);
        select.append(option);
    });
}

function showAuth() {
    user = null;
    group = null;
    sessionStorage.removeItem("togetherplan_user");
    $("application").hidden = true;
    $("auth").hidden = false;
}

function setAuthMode() {
    $("authTitle").textContent =
        registering ? "Înregistrare" : "Autentificare";

    $("nameField").hidden = !registering;
    $("authName").required = registering;

    $("authPassword").autocomplete =
        registering ? "new-password" : "current-password";

    $("authSubmit").textContent =
        registering ? "Creează contul" : "Intră în cont";

    $("authToggle").textContent =
        registering ? "Am deja un cont" : "Creează un cont";

    message("", false, "authMessage");
}

$("authToggle").onclick = () => {
    registering = !registering;
    setAuthMode();
};

form("authForm", async () => {
    const data = {
        email: $("authEmail").value.trim(),
        password: $("authPassword").value
    };

    if (registering) {
        await api("/api/auth/register", "POST", {
            ...data,
            name: $("authName").value.trim()
        });

        registering = false;
        setAuthMode();

        message(
            "Cont creat. Acum te poți autentifica.",
            false,
            "authMessage"
        );

        return;
    }

    user = await api("/api/auth/login", "POST", data);

    sessionStorage.setItem(
        "togetherplan_user",
        JSON.stringify(user)
    );

    $("authForm").reset();

    await openApp();
});

$("logout").onclick = showAuth;

async function openApp() {
    $("auth").hidden = true;
    $("application").hidden = false;

    $("userName").textContent = user.name;
    $("welcomeTitle").textContent =
        "Bine ai venit, " + user.name + "!";

    showPage("dashboard");

    try {
        await loadGroups();
    } catch (e) {
        message(e.message, true);
    }
}

async function loadGroups(preferred) {
    const all = await api("/api/groups");

    const detailed = await Promise.all(
        all.map(g => api("/api/groups/" + g.id))
    );

    groups = detailed.filter(g =>
        g.members.some(m =>
            Number(m.id) === Number(user.id)
        )
    );

    fillSelect("groupSelect", groups, g => g.id, g => g.name);

    group = groups.find(g =>
        Number(g.id) === Number(preferred || group?.id)
    ) || groups[0] || null;

    if (group) {
        $("groupSelect").value = group.id;
    }

    await refreshGroup();
}

function showPage(id) {
    page = id;

    document.querySelectorAll(".page").forEach(s => {
        s.hidden = s.id !== id;
    });

    document.querySelectorAll("nav button").forEach(b => {
        b.classList.toggle("active", b.dataset.page === id);

        if (b.dataset.page === id) {
            b.setAttribute("aria-current", "page");
        } else {
            b.removeAttribute("aria-current");
        }
    });

    $("pageTitle").textContent = titles[id];

    updateGroupVisibility();
}

function updateGroupVisibility() {
    document.querySelectorAll(".page.group-content")
        .forEach(s => {
            s.hidden = !group || s.id !== page;
        });

    $("groups").querySelector(".group-content").hidden = !group;
    $("noGroup").hidden = !!group || page === "groups";
}

document.querySelectorAll("nav button").forEach(b => {
    b.onclick = () => {
        message("");
        showPage(b.dataset.page);
    };
});

$("groupSelect").onchange = async () => {
    group = groups.find(g =>
        Number(g.id) === Number($("groupSelect").value)
    );

    try {
        await refreshGroup();
    } catch (e) {
        message(e.message, true);
    }
};

async function refreshGroup() {
    updateGroupVisibility();

    tasks = [];
    lists = [];
    events = [];

    if (!group) {
        renderTasks();
        $("dashboardMembers").replaceChildren();
        return;
    }

    const id = group.id;

    group = await api("/api/groups/" + id);

    const admin =
        Number(group.created_by) === Number(user.id);

    $("adminPanel").hidden = !admin;

    $("groupTitle").textContent =
        "Membrii: " + group.name;

    for (const target of [
        "memberList",
        "dashboardMembers"
    ]) {
        $(target).replaceChildren(
            ...group.members.map(m =>
                el(
                    "li",
                    m.name +
                    (
                        Number(m.id) === Number(group.created_by)
                            ? " (administrator)"
                            : ""
                    )
                )
            )
        );
    }

    fillSelect(
        "assignedTo",
        group.members,
        m => m.name,
        m => m.name
    );

    fillSelect(
        "paidBy",
        group.members,
        m => m.id,
        m => m.name
    );

    $("paidBy").value = user.id;

    await Promise.all([
        loadTasks(),
        loadLists(),
        loadCalendar(),
        loadExpenses()
    ]);
}

function requireGroup() {
    if (!group) {
        throw new Error("Alege sau creează un grup.");
    }

    return group.id;
}

form("groupForm", async () => {
    const result = await api("/api/groups", "POST", {
        name: $("groupName").value.trim(),
        createdBy: user.id
    });

    $("groupForm").reset();

    await loadGroups(result.id);

    message("Grup creat.");
});

form("memberForm", async () => {
    await api(
        "/api/groups/" + requireGroup() + "/members",
        "POST",
        {
            email: $("memberEmail").value.trim()
        }
    );

    $("memberForm").reset();

    await loadGroups(group.id);

    message("Membru adăugat.");
});

async function loadTasks() {
    tasks = await api(
        "/api/tasks?groupId=" + requireGroup()
    );

    renderTasks();
}

function renderTasks() {
    const done = tasks.filter(
        t => t.status === "done"
    ).length;

    $("totalCount").textContent = tasks.length;
    $("pendingCount").textContent = tasks.length - done;
    $("doneCount").textContent = done;

    const percent = tasks.length
        ? Math.round(done / tasks.length * 100)
        : 0;

    $("progressText").textContent = percent + "%";
    $("progressBar").value = percent;

    const search = $("searchInput").value.toLowerCase();
    const status = $("taskFilter").value;

    const filtered = tasks.filter(t =>
        (status === "all" || t.status === status) &&
        (t.title + " " + t.assignedTo)
            .toLowerCase()
            .includes(search)
    );

    $("taskList").replaceChildren();

    if (!filtered.length) {
        $("taskList").append(
            el("p", "Nu există sarcini.", "muted")
        );
    }

    for (const t of filtered) {
        const card = el(
            "article",
            undefined,
            "task-card"
        );

        card.append(
            el("h3", t.title),
            el("p", t.description || "", "muted"),
            el("p", t.assignedTo + " · " + t.dueDate),
            el(
                "p",
                t.status === "done"
                    ? "Finalizată"
                    : "În așteptare",
                "status " + t.status
            )
        );

        const actions = el("div", undefined, "actions");

        actions.append(
            button(
                t.status === "done"
                    ? "Redeschide"
                    : "Finalizează",
                async () => {
                    await api(
                        "/api/tasks/" + t.id,
                        "PATCH",
                        {
                            status: t.status === "done"
                                ? "pending"
                                : "done"
                        }
                    );

                    await Promise.all([
                        loadTasks(),
                        loadCalendar()
                    ]);
                }
            ),

            button("Șterge", async () => {
                if (!confirm("Ștergi această sarcină?")) {
                    return;
                }

                await api(
                    "/api/tasks/" + t.id,
                    "DELETE"
                );

                await Promise.all([
                    loadTasks(),
                    loadCalendar()
                ]);

                message("Sarcină ștearsă.");
            }, "danger")
        );

        card.append(actions);
        $("taskList").append(card);
    }
}

$("searchInput").oninput = renderTasks;
$("taskFilter").onchange = renderTasks;

form("taskForm", async () => {
    await api("/api/tasks", "POST", {
        groupId: requireGroup(),
        title: $("title").value.trim(),
        description: $("description").value.trim(),
        assignedTo: $("assignedTo").value,
        dueDate: $("dueDate").value,
        status: "pending"
    });

    $("taskForm").reset();

    await Promise.all([
        loadTasks(),
        loadCalendar()
    ]);

    message("Sarcină adăugată.");
});

$("exportTasks").onclick = () => {
    const escapeCSV = value => {
        let s = String(value ?? "");

        if (/^[\s]*[=+@-]/.test(s)) {
            s = "'" + s;
        }

        return '"' + s.replaceAll('"', '""') + '"';
    };

    const rows = [
        ["title", "description", "assignedTo", "dueDate", "status"],
        ...tasks.map(t => [
            t.title,
            t.description,
            t.assignedTo,
            t.dueDate,
            t.status
        ])
    ];

    const csv = rows.map(r =>
        r.map(escapeCSV).join(",")
    ).join("\r\n");

    const url = URL.createObjectURL(
        new Blob(
            ["\uFEFF" + csv],
            { type: "text/csv;charset=utf-8" }
        )
    );

    const link = el("a");
    link.href = url;
    link.download = "sarcini.csv";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    message("Fișier CSV pregătit.");
};

async function loadLists(preferred) {
    const current =
        preferred || $("listSelect").value;

    lists = await api(
        "/api/groups/" +
        requireGroup() +
        "/shopping-lists"
    );

    fillSelect("listSelect", lists, l => l.id, l => l.name);

    if (lists.some(l =>
        String(l.id) === String(current)
    )) {
        $("listSelect").value = current;
    }

    await loadItems();
}

async function loadItems() {
    const listId = $("listSelect").value;

    $("itemForm").hidden = !listId;
    $("shoppingItems").replaceChildren();

    if (!listId) {
        $("shoppingItems").append(
            el("p", "Creează o listă.", "muted")
        );

        return;
    }

    const items = await api(
        "/api/shopping-lists/" + listId + "/items"
    );

    if (!items.length) {
        $("shoppingItems").append(
            el("p", "Lista este goală.", "muted")
        );
    }

    for (const item of items) {
        const card = el(
            "article",
            undefined,
            "task-card"
        );

        card.append(
            el("h3", item.name + " × " + item.quantity),
            el(
                "p",
                item.is_purchased
                    ? "Cumpărat"
                    : "De cumpărat",
                "status " +
                (item.is_purchased ? "done" : "pending")
            )
        );

        const actions = el("div", undefined, "actions");

        actions.append(
            button(
                item.is_purchased
                    ? "Debifează"
                    : "Cumpărat",
                async () => {
                    await api(
                        "/api/shopping-items/" + item.id,
                        "PUT",
                        {
                            is_purchased:
                                item.is_purchased ? 0 : 1
                        }
                    );

                    await loadItems();
                }
            ),

            button("Editează", async () => {
                const name = prompt(
                    "Denumirea produsului:",
                    item.name
                );

                if (name === null) return;

                const qty = prompt(
                    "Cantitate:",
                    item.quantity
                );

                if (qty === null) return;

                const quantity = Number(qty);

                if (
                    !name.trim() ||
                    !Number.isInteger(quantity) ||
                    quantity < 1 ||
                    quantity > 10000
                ) {
                    throw new Error("Date invalide.");
                }

                await api(
                    "/api/shopping-items/" + item.id,
                    "PUT",
                    {
                        name: name.trim(),
                        quantity
                    }
                );

                await loadItems();
            }),

            button("Șterge", async () => {
                if (!confirm("Ștergi produsul?")) {
                    return;
                }

                await api(
                    "/api/shopping-items/" + item.id,
                    "DELETE"
                );

                await loadItems();
            }, "danger")
        );

        card.append(actions);

        $("shoppingItems").append(card);
    }
}

$("listSelect").onchange = () => {
    loadItems().catch(e => message(e.message, true));
};

form("listForm", async () => {
    const list = await api(
        "/api/groups/" +
        requireGroup() +
        "/shopping-lists",
        "POST",
        {
            name: $("listName").value.trim()
        }
    );

    $("listForm").reset();

    await loadLists(list.id);

    message("Listă creată.");
});

form("itemForm", async () => {
    const listId = $("listSelect").value;

    if (!listId) {
        throw new Error("Alege o listă.");
    }

    await api(
        "/api/shopping-lists/" + listId + "/items",
        "POST",
        {
            name: $("itemName").value.trim(),
            quantity: Number($("quantity").value)
        }
    );

    $("itemForm").reset();

    await loadItems();

    message("Produs adăugat.");
});

async function loadCalendar() {
    events = await api(
        "/api/groups/" + requireGroup() + "/calendar"
    );

    renderCalendar();
}

function dateKey(year, m, d) {
    return [
        year,
        String(m + 1).padStart(2, "0"),
        String(d).padStart(2, "0")
    ].join("-");
}

function renderCalendar() {
    const y = month.getFullYear();
    const m = month.getMonth();

    $("monthTitle").textContent =
        month.toLocaleDateString("ro-RO", {
            month: "long",
            year: "numeric"
        });

    const grid = $("calendarGrid");

    grid.replaceChildren(
        ...["Lu", "Ma", "Mi", "Jo", "Vi", "Sâ", "Du"]
            .map(d => el("strong", d, "weekday"))
    );

    const first = (
        new Date(y, m, 1).getDay() + 6
    ) % 7;

    for (let i = 0; i < first; i++) {
        grid.append(el("div", "", "day blank"));
    }

    for (
        let d = 1;
        d <= new Date(y, m + 1, 0).getDate();
        d++
    ) {
        const cell = el("div", undefined, "day");

        cell.append(el("strong", d));

        events.filter(t =>
            t.dueDate === dateKey(y, m, d)
        ).forEach(t => {
            cell.append(
                el(
                    "p",
                    t.title,
                    t.status === "done"
                        ? "event done"
                        : "event"
                )
            );
        });

        grid.append(cell);
    }
}

$("prevMonth").onclick = () => {
    month = new Date(
        month.getFullYear(),
        month.getMonth() - 1,
        1
    );

    renderCalendar();
};

$("nextMonth").onclick = () => {
    month = new Date(
        month.getFullYear(),
        month.getMonth() + 1,
        1
    );

    renderCalendar();
};

function money(amount) {
    return Number(amount).toLocaleString("ro-RO", {
        style: "currency",
        currency: "RON"
    });
}

async function loadExpenses() {
    const expenses = await api(
        "/api/groups/" + requireGroup() + "/expenses"
    );

    $("expenseTotal").textContent = money(
        expenses.reduce(
            (sum, e) => sum + Number(e.amount),
            0
        )
    );

    $("expenseList").replaceChildren();

    if (!expenses.length) {
        $("expenseList").append(
            el("p", "Nu există cheltuieli.", "muted")
        );
    }

    expenses.forEach(e => {
        const card = el(
            "article",
            undefined,
            "task-card"
        );

        card.append(
            el("h3", e.description),
            el("p", money(e.amount)),
            el(
                "p",
                (e.paid_by_name || "—") +
                " · " +
                e.expense_date,
                "muted"
            )
        );

        $("expenseList").append(card);
    });
}

form("expenseForm", async () => {
    await api(
        "/api/groups/" + requireGroup() + "/expenses",
        "POST",
        {
            description: $("expenseDesc").value.trim(),
            amount: Number($("amount").value),
            paidBy: Number($("paidBy").value),
            expenseDate: $("expenseDate").value
        }
    );

    $("expenseForm").reset();

    await loadExpenses();

    message("Cheltuială adăugată.");
});

try {
    const saved = sessionStorage.getItem("togetherplan_user");

    if (saved) {
        user = JSON.parse(saved);
        openApp();
    }
} catch {
    showAuth();
}

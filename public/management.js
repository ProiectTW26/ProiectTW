
let editingTaskId = null;

function editTask(task) {
    editingTaskId = task.id;

    $("title").value = task.title;
    $("description").value = task.description || "";
    $("assignedTo").value = task.assignedTo;
    $("dueDate").value = (task.dueDate || "").slice(0, 10);

    $("taskFormTitle").textContent = "Editează sarcina";
    $("taskSubmit").textContent = "Salvează modificările";
    $("cancelTaskEdit").hidden = false;

    showPage("tasks");
    $("title").focus();
}

function resetTaskEditor() {
    editingTaskId = null;

    $("taskForm").reset();

    $("taskFormTitle").textContent = "Adaugă o sarcină";
    $("taskSubmit").textContent = "Adaugă sarcina";
    $("cancelTaskEdit").hidden = true;
}

async function saveTask() {
    const data = {
        groupId: requireGroup(),
        title: $("title").value.trim(),
        description: $("description").value.trim(),
        assignedTo: $("assignedTo").value,
        dueDate: $("dueDate").value
    };

    const editing = editingTaskId !== null;

    if (editing) {
        const updated = await api(
            "/api/tasks/" + editingTaskId,
            "PATCH",
            {
                title: data.title,
                description: data.description,
                assignedTo: data.assignedTo,
                dueDate: data.dueDate
            }
        );

        if (
            !updated ||
            updated.title !== data.title ||
            (updated.description || "") !== data.description ||
            updated.assignedTo !== data.assignedTo ||
            updated.dueDate !== data.dueDate
        ) {
            throw new Error(
                "Serverul nu a confirmat modificarea tuturor câmpurilor."
            );
        }
    } else {
        await api("/api/tasks", "POST", {
            ...data,
            status: "pending"
        });
    }

    resetTaskEditor();

    await Promise.all([
        loadTasks(),
        loadCalendar()
    ]);

    message(
        editing ? "Sarcină modificată." : "Sarcină adăugată."
    );
}

function renderGroupAdmin() {
    if (
        !group ||
        Number(group.created_by) !== Number(user.id)
    ) {
        return;
    }

    $("renameGroupName").value = group.name;

    const members = $("memberList").querySelectorAll("li");

    group.members.forEach((member, index) => {
        if (Number(member.id) === Number(group.created_by)) {
            return;
        }

        const remove = button("Elimină", async () => {
            if (!confirm("Elimini membrul " + member.name + "?")) {
                return;
            }

            const groupId = requireGroup();

            await api(
                "/api/groups/" + groupId + "/members/" + member.id,
                "DELETE"
            );

            await loadGroups(groupId);

            message("Membru eliminat.");
        }, "danger");

        remove.setAttribute(
            "aria-label",
            "Elimină membrul " + member.name
        );

        remove.classList.add("member-action");

        members[index]?.append(remove);
    });
}

async function renameGroup() {
    const groupId = requireGroup();

    await api("/api/groups/" + groupId, "PATCH", {
        name: $("renameGroupName").value.trim()
    });

    await loadGroups(groupId);

    message("Grup redenumit.");
}

async function deleteGroup() {
    if (
        !group ||
        !confirm("Ștergi definitiv acest grup și datele sale?")
    ) {
        return;
    }

    await api(
        "/api/groups/" + requireGroup(),
        "DELETE"
    );

    group = null;

    await loadGroups();

    showPage("groups");

    message("Grup șters.");
}

async function importTasks() {
    const file = $("csvFile").files[0];

    if (!file || !file.name.toLowerCase().endsWith(".csv")) {
        throw new Error("Selectează un fișier CSV.");
    }

    if (file.size === 0 || file.size > 200000) {
        throw new Error(
            "Fișierul trebuie să aibă între 1 și 200.000 de octeți."
        );
    }

    const result = await api(
        "/api/groups/" + requireGroup() + "/tasks/import",
        "POST",
        {
            csv: await file.text()
        }
    );

    if (
        !Number.isInteger(result?.imported) ||
        result.imported < 0
    ) {
        throw new Error("Serverul nu a confirmat importul.");
    }

    $("csvForm").reset();

    await Promise.all([
        loadTasks(),
        loadCalendar()
    ]);

    message(result.imported + " sarcini importate.");
}

async function restoreSession() {
    sessionStorage.removeItem("togetherplan_user");

    try {
        user = await api("/api/auth/me");

        await openApp();
    } catch (e) {
        showAuth();

        if (e.status !== 401 && e.status !== 404) {
            message(e.message, true, "authMessage");
        }
    }
}

async function logoutUser() {
    try {
        await api("/api/auth/logout", "POST");
    } catch (e) {
        if (e.status !== 401 && e.status !== 404) {
            message(e.message, true);
            return;
        }
    }

    showAuth();

    resetTaskEditor();
}

function setupManagement() {
    $("cancelTaskEdit").onclick = resetTaskEditor;

    form("renameGroupForm", renameGroup);
    form("csvForm", importTasks);

    $("deleteGroup").onclick = async () => {
        try {
            await deleteGroup();
        } catch (e) {
            message(e.message, true);
        }
    };
}

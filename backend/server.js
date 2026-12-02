/**
 * TogetherPlan – backend Express + SQLite (sql.js)
 * Servește și frontend-ul static din /public
 */
const path = require("path");
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const { initDb, getDb } = require("./db");

const PORT = process.env.PORT || 3000;

function taskToClient(row) {
  if (!row) return null;
  return {
    id: row.id,
    groupId: row.group_id,
    title: row.title,
    description: row.description || "",
    assignedTo: row.assigned_to || "",
    dueDate: row.due_date || "",
    status: row.status,
    createdBy: row.created_by,
    createdAt: row.created_at
  };
}

function sendError(res, status, message) {
  return res.status(status).json({ message });
}

async function start() {
  await initDb({ forceReset: false });
  const { run, get, all } = getDb();

  const groupCount = get("SELECT COUNT(*) AS c FROM groups");
  if (!groupCount || groupCount.c === 0) {
    console.warn("Baza de date este goală. Rulează: npm run init-db");
  } else {
    console.log("Grupuri în DB:", groupCount.c);
  }

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use(express.static(path.join(__dirname, "..", "public")));

  // ---------- Auth ----------
  app.post("/api/auth/register", (req, res) => {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) {
      return sendError(res, 400, "Name, email și password sunt obligatorii.");
    }
    if (String(password).length < 6) {
      return sendError(res, 400, "Parola trebuie să aibă cel puțin 6 caractere.");
    }
    const existing = get("SELECT id FROM users WHERE email = ?", [
      String(email).toLowerCase()
    ]);
    if (existing) return sendError(res, 409, "Email-ul este deja înregistrat.");
    const hash = bcrypt.hashSync(password, 10);
    run("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)", [
      name.trim(),
      String(email).toLowerCase().trim(),
      hash
    ]);
    const user = get("SELECT id, name, email FROM users WHERE email = ?", [
      String(email).toLowerCase().trim()
    ]);
    res.status(201).json(user);
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return sendError(res, 400, "Email și password sunt obligatorii.");
    }
    const user = get("SELECT * FROM users WHERE email = ?", [
      String(email).toLowerCase()
    ]);
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return sendError(res, 401, "Email sau parolă incorectă.");
    }
    res.json({ id: user.id, name: user.name, email: user.email });
  });

  // ---------- Groups ----------
  app.get("/api/groups", (_req, res) => {
    const rows = all(
      `SELECT g.id, g.name, g.created_by, g.created_at,
              (SELECT COUNT(*) FROM group_members gm WHERE gm.group_id = g.id) AS member_count
       FROM groups g ORDER BY g.id`
    );
    res.json(rows);
  });

  app.get("/api/groups/:id", (req, res) => {
    const id = Number(req.params.id);
    const group = get("SELECT * FROM groups WHERE id = ?", [id]);
    if (!group) return sendError(res, 404, "Grupul nu a fost găsit.");
    const members = all(
      `SELECT u.id, u.name, u.email, gm.joined_at
       FROM group_members gm JOIN users u ON u.id = gm.user_id
       WHERE gm.group_id = ?`,
      [id]
    );
    res.json({ ...group, members });
  });

  app.post("/api/groups", (req, res) => {
    const { name, createdBy } = req.body || {};
    if (!name || !String(name).trim()) {
      return sendError(res, 400, "Numele grupului este obligatoriu.");
    }
    const creatorId = Number(createdBy) || 1;
    const user = get("SELECT id FROM users WHERE id = ?", [creatorId]);
    if (!user) return sendError(res, 400, "Utilizatorul creator nu există.");
    run("INSERT INTO groups (name, created_by) VALUES (?, ?)", [
      String(name).trim(),
      creatorId
    ]);
    const group = get(
      "SELECT * FROM groups WHERE name = ? ORDER BY id DESC LIMIT 1",
      [String(name).trim()]
    );
    run("INSERT INTO group_members (group_id, user_id) VALUES (?, ?)", [
      group.id,
      creatorId
    ]);
    res.status(201).json({
      id: group.id,
      name: group.name,
      created_by: creatorId
    });
  });

  app.post("/api/groups/:id/members", (req, res) => {
    const groupId = Number(req.params.id);
    const { userId, email } = req.body || {};
    const group = get("SELECT id FROM groups WHERE id = ?", [groupId]);
    if (!group) return sendError(res, 404, "Grupul nu a fost găsit.");
    let uid = Number(userId);
    if (!uid && email) {
      const u = get("SELECT id FROM users WHERE email = ?", [
        String(email).toLowerCase()
      ]);
      if (!u) return sendError(res, 404, "Utilizatorul nu a fost găsit.");
      uid = u.id;
    }
    if (!uid) return sendError(res, 400, "userId sau email este obligatoriu.");
    const existing = get(
      "SELECT 1 AS x FROM group_members WHERE group_id = ? AND user_id = ?",
      [groupId, uid]
    );
    if (existing) {
      return sendError(res, 409, "Utilizatorul este deja membru al grupului.");
    }
    run("INSERT INTO group_members (group_id, user_id) VALUES (?, ?)", [
      groupId,
      uid
    ]);
    res.status(201).json({ groupId, userId: uid });
  });

  // ---------- Tasks (compatibil cu public/app.js) ----------
  app.get("/api/tasks", (req, res) => {
    const groupId = Number(req.query.groupId);
    if (!groupId) return sendError(res, 400, "Parametrul groupId este obligatoriu.");
    const group = get("SELECT id FROM groups WHERE id = ?", [groupId]);
    if (!group) return sendError(res, 404, "Grupul nu a fost găsit.");
    const rows = all(
      `SELECT * FROM tasks WHERE group_id = ? ORDER BY due_date IS NULL, due_date, id`,
      [groupId]
    );
    res.json(rows.map(taskToClient));
  });

  app.post("/api/tasks", (req, res) => {
    const body = req.body || {};
    const groupId = Number(body.groupId);
    const title = body.title != null ? String(body.title).trim() : "";
    const assignedTo =
      body.assignedTo != null ? String(body.assignedTo).trim() : "";
    const dueDate = body.dueDate != null ? String(body.dueDate).trim() : "";
    const status = body.status === "done" ? "done" : "pending";
    const description =
      body.description != null ? String(body.description).trim() : "";

    if (!groupId) return sendError(res, 400, "groupId este obligatoriu.");
    if (!title) return sendError(res, 400, "Titlul este obligatoriu.");
    if (title.length < 3 || title.length > 100) {
      return sendError(
        res,
        400,
        "Denumirea trebuie să aibă între 3 și 100 de caractere."
      );
    }
    if (!assignedTo) {
      return sendError(res, 400, "Responsabilul (assignedTo) este obligatoriu.");
    }
    if (!dueDate) {
      return sendError(res, 400, "Termenul-limită (dueDate) este obligatoriu.");
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
      return sendError(res, 400, "dueDate trebuie să fie în format YYYY-MM-DD.");
    }
    const group = get("SELECT id FROM groups WHERE id = ?", [groupId]);
    if (!group) return sendError(res, 404, "Grupul nu a fost găsit.");

    const user = get(
      "SELECT id FROM users WHERE name = ? COLLATE NOCASE",
      [assignedTo]
    );
    run(
      `INSERT INTO tasks (group_id, title, description, assigned_to, assigned_user_id, due_date, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        groupId,
        title,
        description,
        assignedTo,
        user ? user.id : null,
        dueDate,
        status,
        1
      ]
    );
    const row = get(
      "SELECT * FROM tasks WHERE group_id = ? AND title = ? ORDER BY id DESC LIMIT 1",
      [groupId, title]
    );
    res.status(201).json(taskToClient(row));
  });

  app.patch("/api/tasks/:id", (req, res) => {
    const id = Number(req.params.id);
    if (!id) return sendError(res, 400, "ID invalid.");
    const existing = get("SELECT * FROM tasks WHERE id = ?", [id]);
    if (!existing) return sendError(res, 404, "Sarcina nu a fost găsită.");
    const status = req.body && req.body.status;
    if (status !== "pending" && status !== "done") {
      return sendError(
        res,
        400,
        'Status invalid. Folosește "pending" sau "done".'
      );
    }
    run("UPDATE tasks SET status = ? WHERE id = ?", [status, id]);
    const row = get("SELECT * FROM tasks WHERE id = ?", [id]);
    res.json(taskToClient(row));
  });

  app.get("/api/groups/:id/tasks", (req, res) => {
    const groupId = Number(req.params.id);
    const group = get("SELECT id FROM groups WHERE id = ?", [groupId]);
    if (!group) return sendError(res, 404, "Grupul nu a fost găsit.");
    const rows = all(
      `SELECT * FROM tasks WHERE group_id = ? ORDER BY due_date IS NULL, due_date, id`,
      [groupId]
    );
    res.json(rows.map(taskToClient));
  });

  app.delete("/api/tasks/:id", (req, res) => {
    const id = Number(req.params.id);
    const existing = get("SELECT id FROM tasks WHERE id = ?", [id]);
    if (!existing) return sendError(res, 404, "Sarcina nu a fost găsită.");
    run("DELETE FROM tasks WHERE id = ?", [id]);
    res.status(204).send();
  });

  // ---------- Shopping ----------
  app.get("/api/groups/:id/shopping-lists", (req, res) => {
    const groupId = Number(req.params.id);
    res.json(
      all("SELECT * FROM shopping_lists WHERE group_id = ? ORDER BY id", [
        groupId
      ])
    );
  });

  app.post("/api/groups/:id/shopping-lists", (req, res) => {
    const groupId = Number(req.params.id);
    const name =
      req.body && req.body.name ? String(req.body.name).trim() : "";
    if (!name) return sendError(res, 400, "Numele listei este obligatoriu.");
    const group = get("SELECT id FROM groups WHERE id = ?", [groupId]);
    if (!group) return sendError(res, 404, "Grupul nu a fost găsit.");
    run(
      "INSERT INTO shopping_lists (group_id, name, created_by) VALUES (?, ?, 1)",
      [groupId, name]
    );
    const list = get(
      "SELECT * FROM shopping_lists WHERE group_id = ? AND name = ? ORDER BY id DESC LIMIT 1",
      [groupId, name]
    );
    res.status(201).json(list);
  });

  app.get("/api/shopping-lists/:id/items", (req, res) => {
    const listId = Number(req.params.id);
    const list = get("SELECT id FROM shopping_lists WHERE id = ?", [listId]);
    if (!list) return sendError(res, 404, "Lista nu a fost găsită.");
    res.json(
      all("SELECT * FROM shopping_items WHERE list_id = ? ORDER BY id", [
        listId
      ])
    );
  });

  app.post("/api/shopping-lists/:id/items", (req, res) => {
    const listId = Number(req.params.id);
    const name =
      req.body && req.body.name ? String(req.body.name).trim() : "";
    const quantity = Number(req.body && req.body.quantity) || 1;
    if (!name) return sendError(res, 400, "Numele produsului este obligatoriu.");
    const list = get("SELECT id FROM shopping_lists WHERE id = ?", [listId]);
    if (!list) return sendError(res, 404, "Lista nu a fost găsită.");
    run(
      "INSERT INTO shopping_items (list_id, name, quantity, is_purchased) VALUES (?, ?, ?, 0)",
      [listId, name, quantity]
    );
    const item = get(
      "SELECT * FROM shopping_items WHERE list_id = ? AND name = ? ORDER BY id DESC LIMIT 1",
      [listId, name]
    );
    res.status(201).json(item);
  });

  app.put("/api/shopping-items/:id", (req, res) => {
    const id = Number(req.params.id);
    const item = get("SELECT * FROM shopping_items WHERE id = ?", [id]);
    if (!item) return sendError(res, 404, "Produsul nu a fost găsit.");
    const name =
      req.body && req.body.name != null
        ? String(req.body.name).trim()
        : item.name;
    const quantity =
      req.body && req.body.quantity != null
        ? Number(req.body.quantity)
        : item.quantity;
    const isPurchased =
      req.body && req.body.is_purchased != null
        ? Number(req.body.is_purchased)
          ? 1
          : 0
        : item.is_purchased;
    run(
      "UPDATE shopping_items SET name = ?, quantity = ?, is_purchased = ? WHERE id = ?",
      [name, quantity, isPurchased, id]
    );
    res.json({
      id,
      list_id: item.list_id,
      name,
      quantity,
      is_purchased: isPurchased
    });
  });

  app.delete("/api/shopping-items/:id", (req, res) => {
    const id = Number(req.params.id);
    const item = get("SELECT id FROM shopping_items WHERE id = ?", [id]);
    if (!item) return sendError(res, 404, "Produsul nu a fost găsit.");
    run("DELETE FROM shopping_items WHERE id = ?", [id]);
    res.status(204).send();
  });

  // ---------- Expenses & calendar ----------
  app.get("/api/groups/:id/expenses", (req, res) => {
    const groupId = Number(req.params.id);
    const rows = all(
      `SELECT e.*, u.name AS paid_by_name
       FROM expenses e LEFT JOIN users u ON u.id = e.paid_by
       WHERE e.group_id = ?
       ORDER BY e.expense_date DESC, e.id DESC`,
      [groupId]
    );
    res.json(rows);
  });

  app.post("/api/groups/:id/expenses", (req, res) => {
    const groupId = Number(req.params.id);
    const description =
      req.body && req.body.description
        ? String(req.body.description).trim()
        : "";
    const amount = Number(req.body && req.body.amount);
    const paidBy =
      req.body && req.body.paidBy != null ? Number(req.body.paidBy) : null;
    const expenseDate =
      (req.body && req.body.expenseDate) ||
      new Date().toISOString().slice(0, 10);
    if (!description) return sendError(res, 400, "Descrierea este obligatorie.");
    if (Number.isNaN(amount) || amount < 0) {
      return sendError(res, 400, "Suma trebuie să fie un număr pozitiv.");
    }
    const group = get("SELECT id FROM groups WHERE id = ?", [groupId]);
    if (!group) return sendError(res, 404, "Grupul nu a fost găsit.");
    run(
      `INSERT INTO expenses (group_id, description, amount, paid_by, expense_date)
       VALUES (?, ?, ?, ?, ?)`,
      [groupId, description, amount, paidBy, expenseDate]
    );
    const row = get(
      "SELECT * FROM expenses WHERE group_id = ? ORDER BY id DESC LIMIT 1",
      [groupId]
    );
    res.status(201).json(row);
  });

  app.get("/api/groups/:id/calendar", (req, res) => {
    const groupId = Number(req.params.id);
    const rows = all(
      `SELECT * FROM tasks
       WHERE group_id = ? AND due_date IS NOT NULL AND due_date != ''
       ORDER BY due_date`,
      [groupId]
    );
    res.json(rows.map(taskToClient));
  });

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "TogetherPlan API" });
  });

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ message: "Eroare internă de server." });
  });

  app.listen(PORT, () => {
    console.log(`TogetherPlan rulează pe http://localhost:${PORT}`);
    console.log(`Frontend: http://localhost:${PORT}/`);
    console.log(`API health: http://localhost:${PORT}/api/health`);
  });
}

start().catch((err) => {
  console.error("Nu s-a putut porni serverul:", err);
  process.exit(1);
});

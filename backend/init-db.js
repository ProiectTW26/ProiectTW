/**
 * Inițializează baza de date SQLite (sql.js) și încarcă date de probă.
 * Rulează: npm run init-db
 */
const path = require("path");
const bcrypt = require("bcryptjs");
const { initDb } = require("./db");

async function main() {
  const { run, get, all, DB_PATH } = await initDb({ forceReset: true });

  const hash = bcrypt.hashSync("parola123", 10);

  const users = [
    { name: "Alex", email: "alex@example.com" },
    { name: "Maria", email: "maria@example.com" },
    { name: "Ion", email: "ion@example.com" },
    { name: "Elena", email: "elena@example.com" }
  ];

  const userIds = {};
  for (const u of users) {
    run(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [u.name, u.email, hash]
    );
    const row = get("SELECT id FROM users WHERE email = ?", [u.email]);
    userIds[u.name] = row.id;
  }
  console.log("Utilizatori creați:", Object.keys(userIds).join(", "));

  run("INSERT INTO groups (name, created_by) VALUES (?, ?)", [
    "Apartament 12",
    userIds.Alex
  ]);
  const group = get("SELECT id FROM groups WHERE name = ?", ["Apartament 12"]);
  const groupId = group.id;

  for (const name of Object.keys(userIds)) {
    run("INSERT INTO group_members (group_id, user_id) VALUES (?, ?)", [
      groupId,
      userIds[name]
    ]);
  }
  console.log(`Grup creat: id=${groupId} (Apartament 12) cu 4 membri.`);

  const sampleTasks = [
    {
      title: "Curățenie bucătărie",
      description: "Curățenie generală și spălat vase",
      assigned_to: "Maria",
      due_date: "2026-12-05",
      status: "pending"
    },
    {
      title: "Plată factură internet",
      description: "De plătit până la finalul săptămânii",
      assigned_to: "Alex",
      due_date: "2026-12-03",
      status: "pending"
    },
    {
      title: "Cumpărături săptămânale",
      description: "Lapte, pâine, legume",
      assigned_to: "Ion",
      due_date: "2026-12-04",
      status: "done"
    },
    {
      title: "Verificare boiler",
      description: "",
      assigned_to: "Elena",
      due_date: "2026-12-10",
      status: "pending"
    }
  ];

  for (const t of sampleTasks) {
    run(
      `INSERT INTO tasks (group_id, title, description, assigned_to, assigned_user_id, due_date, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        groupId,
        t.title,
        t.description,
        t.assigned_to,
        userIds[t.assigned_to] || null,
        t.due_date,
        t.status,
        userIds.Alex
      ]
    );
  }
  console.log(`${sampleTasks.length} sarcini de probă adăugate.`);

  run(
    "INSERT INTO shopping_lists (group_id, name, created_by) VALUES (?, ?, ?)",
    [groupId, "Cumpărături săptămână", userIds.Maria]
  );
  const list = get("SELECT id FROM shopping_lists WHERE name = ?", [
    "Cumpărături săptămână"
  ]);

  const items = [
    ["Lapte", 2, 0],
    ["Pâine", 1, 1],
    ["Ouă", 10, 0],
    ["Cafea", 1, 0]
  ];
  for (const [name, qty, purchased] of items) {
    run(
      "INSERT INTO shopping_items (list_id, name, quantity, is_purchased) VALUES (?, ?, ?, ?)",
      [list.id, name, qty, purchased]
    );
  }
  console.log("Listă de cumpărături de probă creată.");

  run(
    `INSERT INTO expenses (group_id, description, amount, paid_by, expense_date)
     VALUES (?, ?, ?, ?, ?)`,
    [groupId, "Factură electricitate", 185.5, userIds.Alex, "2026-11-28"]
  );
  run(
    `INSERT INTO expenses (group_id, description, amount, paid_by, expense_date)
     VALUES (?, ?, ?, ?, ?)`,
    [groupId, "Produse curățenie", 42.0, userIds.Maria, "2026-11-30"]
  );
  console.log("Cheltuieli de probă adăugate.");

  // Forțează salvare imediată
  await new Promise((r) => setTimeout(r, 300));
  console.log("\nBaza de date este gata:", DB_PATH);
  console.log(
    "Conturi de test: email alex@example.com / parola123 (și maria, ion, elena)"
  );
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

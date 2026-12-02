/**
 * Wrapper sql.js (SQLite WASM) – fără dependențe native.
 * Persistă automat fișierul db/togetherplan.db la fiecare modificare.
 */
const path = require("path");
const fs = require("fs");

const DB_PATH = path.join(__dirname, "..", "db", "togetherplan.db");
const SCHEMA_PATH = path.join(__dirname, "..", "db", "schema.sql");

let SQL = null;
let db = null;
let saveTimer = null;

function scheduleSave() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      const data = db.export();
      const buffer = Buffer.from(data);
      fs.writeFileSync(DB_PATH, buffer);
    } catch (e) {
      console.error("Eroare la salvarea bazei de date:", e.message);
    }
  }, 100);
}

function run(sql, params = []) {
  db.run(sql, params);
  scheduleSave();
}

function get(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  if (stmt.step()) {
    const row = stmt.getAsObject();
    stmt.free();
    return row;
  }
  stmt.free();
  return undefined;
}

function all(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function exec(sql) {
  db.exec(sql);
  scheduleSave();
}

async function initDb({ forceReset = false } = {}) {
  if (!SQL) {
    const initSqlJs = require("sql.js");
    SQL = await initSqlJs();
  }

  if (forceReset && fs.existsSync(DB_PATH)) {
    fs.unlinkSync(DB_PATH);
  }

  if (fs.existsSync(DB_PATH) && !forceReset) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
    console.log("Baza de date încărcată din", DB_PATH);
  } else {
    db = new SQL.Database();
    const schema = fs.readFileSync(SCHEMA_PATH, "utf8");
    db.exec(schema);
    scheduleSave();
    console.log("Schema creată, baza de date nouă.");
  }

  db.run("PRAGMA foreign_keys = ON");
  return { run, get, all, exec, raw: db, DB_PATH };
}

function getDb() {
  if (!db) {
    throw new Error("Baza de date nu este inițializată. Apelează initDb() mai întâi.");
  }
  return { run, get, all, exec, raw: db, DB_PATH };
}

module.exports = { initDb, getDb, DB_PATH };

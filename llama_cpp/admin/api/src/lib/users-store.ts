import fs from 'node:fs';
import path from 'node:path';
import { v4 as uuidv4 } from 'uuid';

export type Role = 'admin' | 'editor' | 'viewer';

export interface User {
  id: string;
  username: string;
  display_name?: string;
  role: Role;
  created_at: string;
  updated_at: string;
  disabled?: boolean;
}

export interface UsersDb {
  users: User[];
}

const DEFAULT_DB: UsersDb = {
  users: [
    {
      id: 'admin-user',
      username: 'admin',
      display_name: 'Administrator',
      role: 'admin',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ],
};

function dbPath() {
  const p = process.env.ADMIN_USERS_DB_PATH || './configs/users.json';
  return path.resolve(process.cwd(), p);
}

function ensureDir(filePath: string) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

export function loadDb(): UsersDb {
  const file = dbPath();
  try {
    if (!fs.existsSync(file)) {
      ensureDir(file);
      fs.writeFileSync(file, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
      return JSON.parse(JSON.stringify(DEFAULT_DB));
    }
    const raw = fs.readFileSync(file, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!parsed?.users || !Array.isArray(parsed.users)) return JSON.parse(JSON.stringify(DEFAULT_DB));
    return parsed;
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_DB));
  }
}

export function saveDb(db: UsersDb) {
  const file = dbPath();
  ensureDir(file);
  fs.writeFileSync(file, JSON.stringify(db, null, 2), 'utf-8');
}

export function createUser(input: { username: string; display_name?: string; role: Role }) {
  const now = new Date().toISOString();
  const db = loadDb();

  if (db.users.some((u) => u.username === input.username)) {
    throw new Error('ERR_USER_001: username already exists');
  }

  const user: User = {
    id: uuidv4(),
    username: input.username,
    display_name: input.display_name,
    role: input.role,
    created_at: now,
    updated_at: now,
  };

  db.users.push(user);
  saveDb(db);
  return user;
}

export function updateUser(id: string, patch: Partial<Pick<User, 'display_name' | 'role' | 'disabled'>>) {
  const now = new Date().toISOString();
  const db = loadDb();
  const idx = db.users.findIndex((u) => u.id === id);
  if (idx === -1) throw new Error('ERR_USER_404: user not found');

  db.users[idx] = {
    ...db.users[idx],
    ...patch,
    updated_at: now,
  };
  saveDb(db);
  return db.users[idx];
}

export function deleteUser(id: string) {
  const db = loadDb();
  const before = db.users.length;
  db.users = db.users.filter((u) => u.id !== id);
  saveDb(db);
  return before - db.users.length;
}

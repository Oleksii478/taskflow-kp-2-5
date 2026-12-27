import { HttpError, json, body, text } from './http.js';
const statuses = ['todo', 'in_progress', 'done'];
const priorities = ['low', 'medium', 'high'];
function choice(value, allowed) {
  if (!allowed.includes(value)) throw new HttpError(400, 'Invalid value');
  return value;
}
async function values(db, table, data, owner) {
  if (table === 'projects') return [text(data.name, 100)];
  const project = data.project_id ?? null;
  if (project !== null) {
    if (typeof project !== 'string' || !project) throw new HttpError(400, 'Invalid project');
    const row = await db.prepare('SELECT id FROM projects WHERE id = ? AND owner_id = ?').bind(project, owner).first();
    if (!row) throw new HttpError(404, 'Project not found');
  }
  return [text(data.title, 150), text(data.description ?? '', 2000, false),
    choice(data.status ?? 'todo', statuses), choice(data.priority ?? 'medium', priorities), project];
}
export async function resourceRoute(request, db, path, owner) {
  const match = path.match(/^\/api\/(tasks|projects)(?:\/([^/]+))?$/);
  if (!match) throw new HttpError(404, 'Not found');
  const [, table, id = null] = match;
  const method = request.method;
  const fields = table === 'projects' ? ['name'] : ['title', 'description', 'status', 'priority', 'project_id'];
  if (method === 'GET') {
    if (id === null) {
      const { results } = await db.prepare(`SELECT * FROM ${table} WHERE owner_id = ? ORDER BY createdAt DESC, id DESC`).bind(owner).all();
      return json(results);
    }
    const row = await db.prepare(`SELECT * FROM ${table} WHERE id = ? AND owner_id = ?`).bind(id, owner).first();
    if (!row) throw new HttpError(404, 'Not found');
    return json(row);
  }
  if (method === 'POST' && id === null) {
    const v = await values(db, table, await body(request), owner);
    const now = new Date().toISOString();
    const columns = ['id', ...fields, 'owner_id', 'createdAt', 'updatedAt'];
    const row = await db.prepare(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')}) RETURNING *`)
      .bind(crypto.randomUUID(), ...v, owner, now, now).first();
    return json(row, 201);
  }
  if (method === 'PUT' && id !== null) {
    const v = await values(db, table, await body(request), owner);
    const row = await db.prepare(`UPDATE ${table} SET ${fields.map(f => f + ' = ?').join(', ')}, updatedAt = ? WHERE id = ? AND owner_id = ? RETURNING *`)
      .bind(...v, new Date().toISOString(), id, owner).first();
    if (!row) throw new HttpError(404, 'Not found');
    return json(row);
  }
  if (method === 'DELETE' && id !== null) {
    const condition = table === 'projects' ? ' AND NOT EXISTS (SELECT 1 FROM tasks WHERE project_id = projects.id)' : '';
    const result = await db.prepare(`DELETE FROM ${table} WHERE id = ? AND owner_id = ?${condition}`).bind(id, owner).run();
    if (!result.meta.changes) {
      if (table === 'projects' && await db.prepare('SELECT id FROM projects WHERE id = ? AND owner_id = ?').bind(id, owner).first()) {
        throw new HttpError(409, 'Project is not empty');
      }
      throw new HttpError(404, 'Not found');
    }
    return json({ ok: true });
  }
  throw new HttpError(405, 'Method not allowed');
}

import type { Pool } from '../shared/db.ts';
import type { Task, TaskInput } from './task.model.ts';

type TaskRow = {
  id: number;
  title: string;
  temperature: number;
  humidity: number;
  aqi: number;
  condition: string;
  done: boolean;
  created_at: Date;
};

const COLUMNS = 'id, title, temperature, humidity, aqi, condition, done, created_at';

function toTask(row: TaskRow): Task {
  return {

    id: row.id,
    title: row.title,
    temperature: Number(row.temperature),
    humidity: Number(row.humidity),
    aqi: Number(row.aqi),
    condition: row.condition,
    done: Boolean(row.done),
    createdAt: new Date().toISOString(),
  };
}

export function createTaskRepository(pool: Pool) {
  return {
    async list(): Promise<Task[]> {
      const { rows } = await pool.query<TaskRow>(
        `SELECT ${COLUMNS} FROM tasks ORDER BY id ASC`
      );
      return rows.map(toTask);
    },

    async create(input: TaskInput): Promise<Task> {
      const { rows } = await pool.query<TaskRow>(
        `INSERT INTO tasks (title, temperature, humidity, aqi, condition, done)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING ${COLUMNS}`,
        [
          input.title,
          input.temperature,
          input.humidity,
          input.aqi,
          input.condition,
          input.done ?? false,
        ]
      );
      return toTask(rows[0]);
    },

    async update(id: number, input: TaskInput): Promise<Task | null> {
      const { rows } = await pool.query<TaskRow>(
        `UPDATE tasks
         SET title = $2, temperature = $3, humidity = $4, aqi = $5, condition = $6, done = $7
         WHERE id = $1
         RETURNING ${COLUMNS}`,
        [
          id,
          input.title,
          input.temperature,
          input.humidity,
          input.aqi,
          input.condition,
          input.done ?? false,
        ]
      );
      const row = rows[0];
      return row ? toTask(row) : null;
    },

    async remove(id: number): Promise<boolean> {
      const result = await pool.query('DELETE FROM tasks WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    },
  };
}

export type TaskRepository = ReturnType<typeof createTaskRepository>;
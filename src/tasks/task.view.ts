import { taskApi } from './task.api.ts';
import type { Task, TaskInput } from './task.model.ts';

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`No existe el elemento #${id}`);
  }
  return element as T;
}

function optionalById<T extends HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}

function toNumberOrDefault(value: string | undefined, fallback: number): number {
  if (!value || value.trim() === '') return fallback;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
}

export function startTaskView(): void {
  const form = byId<HTMLFormElement>('task-form');
  const titleInput = byId<HTMLInputElement>('task-title');
  const formError = byId<HTMLParagraphElement>('form-error');
  const list = byId<HTMLUListElement>('task-list');
  const count = byId<HTMLSpanElement>('task-count');
  const emptyState = byId<HTMLParagraphElement>('empty-state');

  const tempInput = optionalById<HTMLInputElement>('task-temperature');
  const humidityInput = optionalById<HTMLInputElement>('task-humidity');
  const aqiInput = optionalById<HTMLInputElement>('task-aqi');
  const conditionInput = optionalById<HTMLInputElement>('task-condition');

  let tasks: Task[] = [];

  function render(): void {
    list.innerHTML = '';
    count.textContent = String(tasks.length);
    emptyState.hidden = tasks.length > 0;

    for (const task of tasks) {
      const item = document.createElement('li');
      item.dataset.id = String(task.id);

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = task.done;
      checkbox.addEventListener('change', async () => {
        const updated = await taskApi.update(task.id, {
          title: task.title,
          temperature: task.temperature,
          humidity: task.humidity,
          aqi: task.aqi,
          condition: task.condition,
          done: checkbox.checked,
        });
        if (updated) {
          tasks = tasks.map((t) => (t.id === task.id ? updated : t));
          render();
        }
      });

      const details = document.createElement('span');
      details.textContent = `${task.title} — ${task.temperature} °C | Humedad: ${task.humidity}% | AQI: ${task.aqi} | ${task.condition}`;

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.textContent = 'Eliminar';
      deleteBtn.addEventListener('click', async () => {
        await taskApi.remove(task.id);
        tasks = tasks.filter((t) => t.id !== task.id);
        render();
      });

      item.append(checkbox, details, deleteBtn);
      list.appendChild(item);
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    formError.textContent = '';

    const title = titleInput.value.trim();
    if (!title) {
      formError.textContent = 'Ingresa un sector o título válido.';
      return;
    }

    const payload: TaskInput = {
      title,
      temperature: toNumberOrDefault(tempInput?.value, 24),
      humidity: toNumberOrDefault(humidityInput?.value, 70),
      aqi: toNumberOrDefault(aqiInput?.value, 42),
      condition: conditionInput?.value.trim() || 'Parcialmente nublado',
      done: false,
    };

    try {
      const created = await taskApi.create(payload);
      tasks = [created, ...tasks];
      titleInput.value = '';
      render();
    } catch (err) {
      formError.textContent = err instanceof Error ? err.message : 'Error al guardar registro.';
    }
  });

  void (async () => {
    try {
      tasks = await taskApi.list();
      render();
    } catch (err) {
      formError.textContent = err instanceof Error ? err.message : 'Error al cargar registros.';
    }
  })();
}

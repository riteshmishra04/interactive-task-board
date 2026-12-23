export const STORAGE_KEY = 'day-board.tasks';

export function saveTasks(storage, tasks) {
  try {
    if (!storage) return false;
    storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch {
    return false;
  }
}

export function loadTasks(storage) {
  try {
    if (!storage) return [];
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((task) =>
      task !== null &&
      typeof task === 'object' &&
      Number.isSafeInteger(task.id) &&
      task.id > 0 &&
      typeof task.text === 'string' &&
      task.text.trim().length > 0 &&
      typeof task.done === 'boolean'
    );
  } catch {
    return [];
  }
}

const getStorageKey = (userId) => `tasks:${userId}`;

const normalizeTaskDates = (task) => ({
  ...task,
  createdAt: task.createdAt ? new Date(task.createdAt) : null,
  dueDate: task.dueDate ? new Date(task.dueDate) : null
});

export const loadStoredTasks = (userId) => {
  if (!userId) return [];

  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.map(normalizeTaskDates);
  } catch (error) {
    console.error('Error leyendo tareas desde localStorage:', error);
    return [];
  }
};

export const saveStoredTasks = (userId, tasks) => {
  if (!userId) return;

  try {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(tasks));
  } catch (error) {
    console.error('Error guardando tareas en localStorage:', error);
  }
};

export const upsertStoredTask = (userId, task) => {
  if (!userId || !task?.id) return;

  const current = loadStoredTasks(userId);
  const index = current.findIndex((item) => item.id === task.id);

  if (index >= 0) {
    current[index] = { ...current[index], ...task };
  } else {
    current.unshift(task);
  }

  saveStoredTasks(userId, current);
};

export const removeStoredTask = (userId, taskId) => {
  if (!userId || !taskId) return;

  const current = loadStoredTasks(userId);
  const filtered = current.filter((task) => task.id !== taskId);
  saveStoredTasks(userId, filtered);
};

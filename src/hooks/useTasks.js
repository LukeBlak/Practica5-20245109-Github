import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore'; 
import { useTaskStore } from '../store/taskStore';
import { subscribeToTasks } from '../services/taskService';
import { loadStoredTasks, saveStoredTasks } from '../utils/taskStorage';

export const useTasks = () => {
  const user = useAuthStore((state) => state.user);
  const { setTasks, setLoading, setError, loading } = useTaskStore();

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const cachedTasks = loadStoredTasks(user.uid);
    if (cachedTasks.length > 0) {
      setTasks(cachedTasks);
    }

    const unsubscribe = subscribeToTasks(
      user.uid,
      (tasks) => {
        if (tasks.length === 0 && cachedTasks.length > 0) {
          setTasks(cachedTasks);
          return;
        }

        setTasks(tasks);
        saveStoredTasks(user.uid, tasks);
      },
      (error) => {
        setError(error?.message || 'No se pudieron cargar las tareas');
        if (cachedTasks.length === 0) {
          setLoading(false);
        }
      }
    );

    return () => {
      unsubscribe();
    };
  }, [user, setTasks, setLoading, setError]);

  return { loading }; 
};
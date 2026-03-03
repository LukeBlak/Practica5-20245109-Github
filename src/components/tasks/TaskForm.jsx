import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '../../store/authStore';
import { createTask, updateTask } from '../../services/taskService';
import { CATEGORIES, PRIORITIES } from '../../utils/constants';

const CREATE_TOAST_TIMEOUT_MS = 10000;

export default function TaskForm({ onClose, taskToEdit = null }) {
  const user = useAuthStore((state) => state.user);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEditing = !!taskToEdit;

  const defaultValues = taskToEdit ? {
    title: taskToEdit.title,
    description: taskToEdit.description || '',
    category: taskToEdit.category,
    priority: taskToEdit.priority,
    dueDate: taskToEdit.dueDate
      ? taskToEdit.dueDate.toISOString().split('T')[0]
      : ''
  } : {
    title: '',
    description: '',
    category: 'other',
    priority: 'medium',
    dueDate: ''
  };

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues
  });

  const onSubmit = async (data) => {
    setLoading(true);
    setError('');

    const taskData = {
      title: data.title,
      description: data.description,
      category: data.category,
      priority: data.priority,
      dueDate: data.dueDate ? new Date(data.dueDate) : null
    };

    try {
      if (isEditing) {
        const result = await updateTask(taskToEdit.id, taskData, taskToEdit.userId);

        if (result.success) {
          onClose();
          return;
        }

        setError('Error al actualizar la tarea');
        return;
      }

      toast.loading('Guardando tarea...', { id: 'task-create' });
      onClose();

      const createPromise = createTask(user.uid, taskData, { showToast: false });
      const timeoutPromise = new Promise((resolve) => {
        setTimeout(() => resolve({ timeout: true }), CREATE_TOAST_TIMEOUT_MS);
      });

      const result = await Promise.race([createPromise, timeoutPromise]);

      if (result?.timeout) {
        toast.error('La conexión está lenta. Intentando sincronizar en segundo plano...', { id: 'task-create' });

        createPromise.then((lateResult) => {
          if (lateResult.success) {
            toast.success('¡Tarea creada y sincronizada! 🚀');
          } else {
            toast.error('No se pudo sincronizar la tarea ❌');
          }
        });
        return;
      }

      if (result.success) {
        toast.success('¡Tarea creada con éxito! 🚀', { id: 'task-create' });
      } else {
        toast.error('No se pudo crear la tarea ❌', { id: 'task-create' });
      }
    } catch (error) {
      console.error('Error en el formulario de tarea:', error);
      if (isEditing) {
        setError('Error al actualizar la tarea');
      } else {
        toast.error('No se pudo crear la tarea ❌', { id: 'task-create' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-gray-800">
          {isEditing ? 'Editar Tarea' : 'Nueva Tarea'}
        </h3>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
        >
          &times;
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Título *
          </label>
          <input
            type="text"
            className="input-field"
            placeholder="Ej: Completar informe mensual"
            {...register('title', {
              required: 'El título es obligatorio',
              minLength: {
                value: 3,
                message: 'Mínimo 3 caracteres'
              }
            })}
          />
          {errors.title && (
            <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Descripción
          </label>
          <textarea
            className="input-field"
            rows="3"
            placeholder="Descripción detallada de la tarea..."
            {...register('description')}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Categoría *
            </label>
            <select
              className="input-field"
              {...register('category', { required: true })}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Prioridad *
            </label>
            <select
              className="input-field"
              {...register('priority', { required: true })}
            >
              {PRIORITIES.map((priority) => (
                <option key={priority.id} value={priority.id}>
                  {priority.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fecha de vencimiento
            </label>
            <input
              type="date"
              className="input-field"
              {...register('dueDate')}
            />
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary disabled:opacity-50"
          >
            {loading
              ? (isEditing ? 'Actualizando...' : 'Guardando...')
              : (isEditing ? 'Actualizar' : 'Crear Tarea')
            }
          </button>
        </div>
      </form>
    </div>
  );
}
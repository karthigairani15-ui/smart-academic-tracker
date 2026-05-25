import { useState, useEffect } from 'react';
import {
  fetchTasks,
  createTask,
  updateTask,
  deleteTask,
} from '../services/api';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import TaskForm from '../components/TaskForm';
import TaskTable from '../components/TaskTable';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [editData, setEditData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [mobileOpen, setMobileOpen] = useState(false);

  const loadTasks = async () => {
    console.log('[Tasks] Loading tasks');
    try {
      const { data } = await fetchTasks();
      setTasks(data);
    } catch (err) {
      console.error('Load tasks error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleCreate = async (form) => {
    console.log('[Tasks] Creating task', { title: form.title });
    const { data } = await createTask(form);
    setTasks((prev) => [...prev, data]);
  };

  const handleUpdate = async (form) => {
    console.log('[Tasks] Updating task', { id: editData?.id });
    const { data } = await updateTask(editData.id, form);
    setTasks((prev) => prev.map((t) => (t.id === data.id ? data : t)));
    setEditData(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    console.log('[Tasks] Deleting task', { id });
    await deleteTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const filters = ['All', 'Pending', 'In Progress', 'Completed'];
  const filtered =
    filter === 'All' ? tasks : tasks.filter((t) => t.status === filter);

  const counts = {
    All: tasks.length,
    Pending: tasks.filter((t) => t.status === 'Pending').length,
    'In Progress': tasks.filter((t) => t.status === 'In Progress').length,
    Completed: tasks.filter((t) => t.status === 'Completed').length,
  };

  return (
    <div className="flex min-h-screen bg-surface">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        <Navbar
          title="Task Manager"
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />
        <main className="flex-1 p-6 lg:p-8 space-y-6">
          {/* Form card */}
          <div className="card">
            <h2 className="text-sm font-semibold text-main mb-4">
              {editData ? 'Edit Task' : 'Add New Task'}
            </h2>
            <TaskForm
              onSubmit={editData ? handleUpdate : handleCreate}
              editData={editData}
              onCancel={() => setEditData(null)}
            />
          </div>

          {/* Table card */}
          <div className="card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <h2 className="text-sm font-semibold text-main">
                All Tasks{' '}
                <span className="text-subtle font-normal">
                  ({filtered.length})
                </span>
              </h2>
              <div className="flex gap-1 bg-surface-light rounded-lg p-1 overflow-x-auto">
                {filters.map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`text-xs px-3 py-1.5 rounded-md font-medium transition-all whitespace-nowrap ${
                      filter === f
                        ? 'bg-primary text-white shadow'
                        : 'text-muted hover:text-main'
                    }`}
                  >
                    {f}
                    <span className="ml-1.5 opacity-60">{counts[f]}</span>
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <TaskTable
                tasks={filtered}
                onEdit={setEditData}
                onDelete={handleDelete}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Tasks;

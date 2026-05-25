import { useState, useEffect } from 'react';

const defaultForm = {
  title: '',
  subject: '',
  deadline: '',
  priority: 'Medium',
  status: 'Pending',
};

const TaskForm = ({ onSubmit, editData, onCancel }) => {
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    console.log('[TaskForm] Syncing form mode', { editMode: Boolean(editData) });
    if (editData) {
      setForm({
        title: editData.title || '',
        subject: editData.subject || '',
        deadline: editData.deadline ? editData.deadline.split('T')[0] : '',
        priority: editData.priority || 'Medium',
        status: editData.status || 'Pending',
      });
    } else {
      setForm(defaultForm);
    }
  }, [editData]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('[TaskForm] Submitting form', { editMode: Boolean(editData) });
    setError('');
    setLoading(true);
    try {
      await onSubmit(form);
      if (!editData) setForm(defaultForm);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-muted mb-1.5">
            Task Title
          </label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            placeholder="e.g. Complete assignment"
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted mb-1.5">
            Subject
          </label>
          <input
            name="subject"
            value={form.subject}
            onChange={handleChange}
            required
            placeholder="e.g. Mathematics"
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted mb-1.5">
            Deadline
          </label>
          <input
            name="deadline"
            type="date"
            value={form.deadline}
            onChange={handleChange}
            required
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted mb-1.5">
            Priority
          </label>
          <select
            name="priority"
            value={form.priority}
            onChange={handleChange}
            className="input-field"
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>
        {editData && (
          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">
              Status
            </label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="input-field"
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        )}
      </div>
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="btn-primary disabled:opacity-50"
        >
          {loading ? 'Saving...' : editData ? 'Update Task' : 'Add Task'}
        </button>
        {editData && (
          <button type="button" onClick={onCancel} className="btn-ghost">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default TaskForm;

import { useState, useEffect } from 'react';

const defaultForm = { subject: '', attended: '', total_classes: '' };

const AttendanceForm = ({ onSubmit, editData, onCancel }) => {
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    console.log('[AttendanceForm] Syncing form mode', { editMode: Boolean(editData) });
    if (editData) {
      setForm({
        subject: editData.subject || '',
        attended: editData.attended ?? '',
        total_classes: editData.total_classes ?? '',
      });
    } else {
      setForm(defaultForm);
    }
  }, [editData]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('[AttendanceForm] Submitting form', { editMode: Boolean(editData) });
    setError('');

    if (parseInt(form.attended) > parseInt(form.total_classes)) {
      setError('Attended classes cannot exceed total classes');
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        ...form,
        attended: parseInt(form.attended),
        total_classes: parseInt(form.total_classes),
      });
      if (!editData) setForm(defaultForm);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const percentage =
    form.attended && form.total_classes && parseInt(form.total_classes) > 0
      ? ((parseInt(form.attended) / parseInt(form.total_classes)) * 100).toFixed(1)
      : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
            disabled={!!editData}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted mb-1.5">
            Classes Attended
          </label>
          <input
            name="attended"
            type="number"
            min="0"
            value={form.attended}
            onChange={handleChange}
            required
            placeholder="e.g. 18"
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted mb-1.5">
            Total Classes
          </label>
          <input
            name="total_classes"
            type="number"
            min="1"
            value={form.total_classes}
            onChange={handleChange}
            required
            placeholder="e.g. 24"
            className="input-field"
          />
        </div>
      </div>

      {percentage !== null && (
        <div
          className={`text-sm px-4 py-2.5 rounded-lg border ${
            parseFloat(percentage) < 75
              ? 'bg-red-500/10 border-red-500/30 text-red-400'
              : parseFloat(percentage) < 85
              ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'
              : 'bg-green-500/10 border-green-500/30 text-green-400'
          }`}
        >
          Preview: <strong>{percentage}%</strong> —{' '}
          {parseFloat(percentage) < 75
            ? '⚠ High Risk (below 75%)'
            : parseFloat(percentage) < 85
            ? '⚡ Warning (below 85%)'
            : '✓ Safe'}
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="btn-primary disabled:opacity-50"
        >
          {loading ? 'Saving...' : editData ? 'Update' : 'Add Subject'}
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

export default AttendanceForm;

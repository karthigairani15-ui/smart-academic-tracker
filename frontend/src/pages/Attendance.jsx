import { useState, useEffect } from 'react';
import {
  fetchAttendance,
  createAttendance,
  updateAttendance,
  deleteAttendance,
} from '../services/api';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import AttendanceForm from '../components/AttendanceForm';
import { AttendanceChart } from '../components/Charts';

const RiskBadge = ({ risk }) => {
  const styles = {
    'High Risk': 'bg-red-500/20 text-red-400 border-red-500/30',
    Warning: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    Safe: 'bg-green-500/20 text-green-400 border-green-500/30',
    'No Data': 'bg-slate-500/20 text-muted border-slate-500/30',
  };
  return (
    <span
      className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
        styles[risk] || styles['No Data']
      }`}
    >
      {risk}
    </span>
  );
};

const classesNeededFor75 = (attended, total) => {
  console.log('[Attendance] Calculating classes needed', { attended, total });
  const needed = Math.ceil((0.75 * total - attended) / 0.25);
  return needed > 0 ? needed : 0;
};

const Attendance = () => {
  const [records, setRecords] = useState([]);
  const [editData, setEditData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const loadAttendance = async () => {
    console.log('[Attendance] Loading records');
    try {
      const { data } = await fetchAttendance();
      setRecords(data);
    } catch (err) {
      console.error('Load attendance error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAttendance();
  }, []);

  const handleCreate = async (form) => {
    console.log('[Attendance] Creating attendance', { subject: form.subject });
    await createAttendance(form);
    await loadAttendance();
  };

  const handleUpdate = async (form) => {
    console.log('[Attendance] Updating attendance', { id: editData?.id });
    await updateAttendance(editData.id, form);
    setEditData(null);
    await loadAttendance();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this attendance record?')) return;
    console.log('[Attendance] Deleting attendance', { id });
    await deleteAttendance(id);
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="flex min-h-screen bg-surface">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        <Navbar
          title="Attendance Manager"
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />
        <main className="flex-1 p-6 lg:p-8 space-y-6">
          {/* Form card */}
          <div className="card">
            <h2 className="text-sm font-semibold text-main mb-4">
              {editData ? 'Update Attendance' : 'Add Subject Attendance'}
            </h2>
            <AttendanceForm
              onSubmit={editData ? handleUpdate : handleCreate}
              editData={editData}
              onCancel={() => setEditData(null)}
            />
          </div>

          {/* Chart */}
          {records.length > 0 && <AttendanceChart attendance={records} />}

          {/* Table card */}
          <div className="card">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-semibold text-main">
                Attendance Records{' '}
                <span className="text-subtle font-normal">
                  ({records.length})
                </span>
              </h2>
              <div className="flex items-center gap-4 text-xs text-subtle">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
                  Safe ≥85%
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />
                  Warning 75–85%
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />
                  Risk &lt;75%
                </span>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : records.length === 0 ? (
              <div className="text-center py-12 text-subtle">
                <svg
                  className="w-10 h-10 mx-auto mb-3 opacity-40"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
                <p className="text-sm">No attendance records yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      {[
                        'Subject',
                        'Attended',
                        'Total',
                        'Percentage',
                        'Status',
                        'Classes Needed',
                        'Actions',
                      ].map((h) => (
                        <th
                          key={h}
                          className="text-left text-xs font-semibold text-muted uppercase tracking-wide pb-3 pr-4 last:pr-0 whitespace-nowrap"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {records.map((r) => {
                      const pct =
                        r.total_classes > 0
                          ? ((r.attended / r.total_classes) * 100).toFixed(1)
                          : 0;
                      const need = classesNeededFor75(
                        r.attended,
                        r.total_classes
                      );
                      return (
                        <tr
                          key={r.id}
                          className="hover:bg-surface-light/30 transition-colors"
                        >
                          <td className="py-3 pr-4 text-sm text-main font-medium">
                            {r.subject}
                          </td>
                          <td className="py-3 pr-4 text-sm text-muted font-mono">
                            {r.attended}
                          </td>
                          <td className="py-3 pr-4 text-sm text-muted font-mono">
                            {r.total_classes}
                          </td>
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-2">
                              <div className="w-20 h-1.5 bg-border rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all ${
                                    parseFloat(pct) < 75
                                      ? 'bg-red-400'
                                      : parseFloat(pct) < 85
                                      ? 'bg-yellow-400'
                                      : 'bg-green-400'
                                  }`}
                                  style={{
                                    width: `${Math.min(parseFloat(pct), 100)}%`,
                                  }}
                                />
                              </div>
                              <span className="text-sm font-mono text-main">
                                {pct}%
                              </span>
                            </div>
                          </td>
                          <td className="py-3 pr-4">
                            <RiskBadge risk={r.risk} />
                          </td>
                          <td className="py-3 pr-4 text-sm font-mono">
                            {parseFloat(pct) >= 75 ? (
                              <span className="text-green-400">Safe ✓</span>
                            ) : (
                              <span className="text-red-400">
                                {need} class{need !== 1 ? 'es' : ''}
                              </span>
                            )}
                          </td>
                          <td className="py-3">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setEditData(r)}
                                className="p-1.5 rounded-lg text-muted hover:text-primary hover:bg-primary/10 transition-all"
                                title="Edit"
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                  />
                                </svg>
                              </button>
                              <button
                                onClick={() => handleDelete(r.id)}
                                className="p-1.5 rounded-lg text-muted hover:text-red-400 hover:bg-red-500/10 transition-all"
                                title="Delete"
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                  />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Attendance;

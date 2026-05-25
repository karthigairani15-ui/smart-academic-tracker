import { useState, useEffect } from 'react';
import { fetchTasks, fetchAttendance } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import DashboardCards from '../components/DashboardCards';
import { TaskStatusChart, AttendanceChart, PriorityChart } from '../components/Charts';

const Dashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      console.log('[Dashboard] Loading dashboard data');
      try {
        const [t, a] = await Promise.all([fetchTasks(), fetchAttendance()]);
        setTasks(t.data);
        setAttendance(a.data);
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="flex min-h-screen bg-surface">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        <Navbar
          title="Dashboard"
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />
        <main className="flex-1 p-6 lg:p-8 space-y-6">
          {/* Greeting */}
          <div>
            <h2 className="text-xl font-semibold text-main">
              {getGreeting()},{' '}
              <span className="text-primary">{user?.name?.split(' ')[0]}</span>
            </h2>
            <p className="text-muted text-sm mt-1">
              Here&apos;s your academic overview for today
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {/* Stat cards */}
              <DashboardCards tasks={tasks} attendance={attendance} />

              {/* Charts row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <TaskStatusChart tasks={tasks} />
                <PriorityChart tasks={tasks} />
                <AttendanceChart attendance={attendance} />
              </div>

              {/* Recent tasks */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-main">
                    Recent Tasks
                  </h3>
                  <span className="text-xs text-subtle">
                    {tasks.length} total
                  </span>
                </div>
                {tasks.length === 0 ? (
                  <p className="text-subtle text-sm py-4">
                    No tasks yet. Go to Tasks to add some.
                  </p>
                ) : (
                  <div className="space-y-0">
                    {tasks.slice(0, 6).map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center justify-between py-3 border-b border-border/50 last:border-0"
                      >
                        <div className="min-w-0 mr-4">
                          <p className="text-sm text-main font-medium truncate">
                            {task.title}
                          </p>
                          <p className="text-xs text-subtle">{task.subject}</p>
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              task.priority === 'High'
                                ? 'bg-red-500/20 text-red-400'
                                : task.priority === 'Medium'
                                ? 'bg-yellow-500/20 text-yellow-400'
                                : 'bg-green-500/20 text-green-400'
                            }`}
                          >
                            {task.priority}
                          </span>
                          <span className="text-xs text-subtle font-mono">
                            {new Date(task.deadline).toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: 'short',
                            })}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;

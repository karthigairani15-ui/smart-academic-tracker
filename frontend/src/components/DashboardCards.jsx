const StatCard = ({ title, value, subtitle, icon, color }) => (
  <div className="card flex items-start gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
      {icon}
    </div>
    <div className="min-w-0">
      <p className="text-muted text-sm">{title}</p>
      <p className="text-2xl font-bold text-main mt-0.5">{value}</p>
      {subtitle && <p className="text-xs text-subtle mt-1">{subtitle}</p>}
    </div>
  </div>
);

const DashboardCards = ({ tasks, attendance }) => {
  console.log('[DashboardCards] Calculating metrics', {
    taskCount: tasks.length,
    attendanceCount: attendance.length,
  });
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  const pendingTasks = tasks.filter((t) => t.status === 'Pending').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
  const highPriorityPending = tasks.filter(
    (t) => t.priority === 'High' && t.status !== 'Completed'
  ).length;

  const avgAttendance =
    attendance.length > 0
      ? (
          attendance.reduce(
            (acc, a) =>
              acc +
              (a.total_classes > 0 ? (a.attended / a.total_classes) * 100 : 0),
            0
          ) / attendance.length
        ).toFixed(1)
      : 0;

  const atRisk = attendance.filter(
    (a) => a.total_classes > 0 && (a.attended / a.total_classes) * 100 < 75
  ).length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      <StatCard
        title="Total Tasks"
        value={totalTasks}
        subtitle={`${completedTasks} completed · ${inProgressTasks} in progress`}
        color="bg-primary/20"
        icon={
          <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        }
      />
      <StatCard
        title="Pending Tasks"
        value={pendingTasks}
        subtitle={
          highPriorityPending > 0
            ? `${highPriorityPending} high priority`
            : 'No high priority pending'
        }
        color="bg-yellow-500/20"
        icon={
          <svg className="w-6 h-6 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
      />
      <StatCard
        title="Avg Attendance"
        value={`${avgAttendance}%`}
        subtitle={
          atRisk > 0 ? `⚠ ${atRisk} subject(s) below 75%` : 'All subjects are safe'
        }
        color={parseFloat(avgAttendance) < 75 ? 'bg-red-500/20' : 'bg-green-500/20'}
        icon={
          <svg
            className={`w-6 h-6 ${parseFloat(avgAttendance) < 75 ? 'text-red-400' : 'text-green-400'}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        }
      />
    </div>
  );
};

export default DashboardCards;

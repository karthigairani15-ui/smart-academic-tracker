import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444'];

const CustomTooltip = ({ active, payload, label }) => {
  console.log('[Charts] Tooltip render', { active, label });
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface-card border border-border rounded-lg px-3 py-2 shadow-xl">
        {label && <p className="text-xs text-muted mb-1">{label}</p>}
        {payload.map((p, i) => (
          <p key={i} className="text-sm font-medium" style={{ color: p.color }}>
            {p.name}: {p.value}
            {p.name === 'Attendance' ? '%' : ''}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const TaskStatusChart = ({ tasks }) => {
  console.log('[Charts] Building task status chart', { count: tasks.length });
  const data = [
    { name: 'Completed', value: tasks.filter((t) => t.status === 'Completed').length },
    { name: 'In Progress', value: tasks.filter((t) => t.status === 'In Progress').length },
    { name: 'Pending', value: tasks.filter((t) => t.status === 'Pending').length },
  ].filter((d) => d.value > 0);

  return (
    <div className="card">
      <h3 className="text-sm font-semibold text-main mb-4">Task Status Distribution</h3>
      {data.length === 0 ? (
        <p className="text-subtle text-sm text-center py-8">No tasks yet</p>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={4}
              dataKey="value"
            >
              {data.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              formatter={(value) => (
                <span className="text-xs text-muted">{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export const AttendanceChart = ({ attendance }) => {
  console.log('[Charts] Building attendance chart', { count: attendance.length });
  const data = attendance.map((a) => ({
    subject:
      a.subject.length > 10 ? a.subject.slice(0, 10) + '…' : a.subject,
    Attendance: parseFloat(
      ((a.attended / (a.total_classes || 1)) * 100).toFixed(1)
    ),
  }));

  return (
    <div className="card">
      <h3 className="text-sm font-semibold text-main mb-4">
        Attendance by Subject
      </h3>
      {data.length === 0 ? (
        <p className="text-subtle text-sm text-center py-8">
          No attendance data
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart
            data={data}
            margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#3a3a52" />
            <XAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: '#94a3b8', fontSize: 11 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="Attendance" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell
                  key={index}
                  fill={
                    entry.Attendance < 75
                      ? '#ef4444'
                      : entry.Attendance < 85
                      ? '#f59e0b'
                      : '#10b981'
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export const PriorityChart = ({ tasks }) => {
  console.log('[Charts] Building priority chart', { count: tasks.length });
  const data = [
    { name: 'High', value: tasks.filter((t) => t.priority === 'High').length },
    { name: 'Medium', value: tasks.filter((t) => t.priority === 'Medium').length },
    { name: 'Low', value: tasks.filter((t) => t.priority === 'Low').length },
  ];

  return (
    <div className="card">
      <h3 className="text-sm font-semibold text-main mb-4">
        Tasks by Priority
      </h3>
      {tasks.length === 0 ? (
        <p className="text-subtle text-sm text-center py-8">No tasks yet</p>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart
            data={data}
            margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#3a3a52" />
            <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
            <YAxis
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" name="Tasks" radius={[4, 4, 0, 0]}>
              <Cell fill="#ef4444" />
              <Cell fill="#f59e0b" />
              <Cell fill="#10b981" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

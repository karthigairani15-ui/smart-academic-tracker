const PriorityBadge = ({ priority }) => {
  console.log('[TaskTable] Rendering priority badge', { priority });
  const cls = {
    High: 'badge-high',
    Medium: 'badge-medium',
    Low: 'badge-low',
  };
  return <span className={cls[priority] || 'badge-medium'}>{priority}</span>;
};

const StatusBadge = ({ status }) => {
  console.log('[TaskTable] Rendering status badge', { status });
  const cls = {
    Pending: 'badge-pending',
    'In Progress': 'badge-progress',
    Completed: 'badge-completed',
  };
  return <span className={cls[status] || 'badge-pending'}>{status}</span>;
};

const TaskTable = ({ tasks, onEdit, onDelete }) => {
  console.log('[TaskTable] Rendering task table', { count: tasks.length });
  if (tasks.length === 0) {
    return (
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
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
        <p className="text-sm">No tasks found.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            {['Title', 'Subject', 'Deadline', 'Priority', 'Status', 'Actions'].map(
              (h) => (
                <th
                  key={h}
                  className="text-left text-xs font-semibold text-muted uppercase tracking-wide pb-3 pr-4 last:pr-0 whitespace-nowrap"
                >
                  {h}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {tasks.map((task) => (
            <tr
              key={task.id}
              className="hover:bg-surface-light/30 transition-colors"
            >
              <td className="py-3 pr-4 text-sm text-main font-medium">
                {task.title}
              </td>
              <td className="py-3 pr-4 text-sm text-muted">
                {task.subject}
              </td>
              <td className="py-3 pr-4 text-sm text-muted font-mono whitespace-nowrap">
                {new Date(task.deadline).toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </td>
              <td className="py-3 pr-4">
                <PriorityBadge priority={task.priority} />
              </td>
              <td className="py-3 pr-4">
                <StatusBadge status={task.status} />
              </td>
              <td className="py-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onEdit(task)}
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
                    onClick={() => onDelete(task.id)}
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
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TaskTable;

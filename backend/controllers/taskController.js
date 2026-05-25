const db = require('../config/db');

const getTasks = async (req, res) => {
  console.log('[TaskController] getTasks', { userId: req.user?.id });
  try {
    const [tasks] = await db.query(
      'SELECT * FROM tasks WHERE user_id = ? ORDER BY deadline ASC',
      [req.user.id]
    );
    res.json(tasks);
  } catch (err) {
    console.error('[TaskController] getTasks failed', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const createTask = async (req, res) => {
  console.log('[TaskController] createTask', { userId: req.user?.id });
  const { title, subject, deadline, priority, status } = req.body;

  if (!title || !subject || !deadline || !priority) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO tasks (user_id, title, subject, deadline, priority, status) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.id, title, subject, deadline, priority, status || 'Pending']
    );

    const [task] = await db.query(
      'SELECT * FROM tasks WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json(task[0]);
  } catch (err) {
    console.error('[TaskController] createTask failed', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const updateTask = async (req, res) => {
  console.log('[TaskController] updateTask', { id: req.params.id, userId: req.user?.id });
  const { id } = req.params;
  const { title, subject, deadline, priority, status } = req.body;

  try {
    const [existing] = await db.query(
      'SELECT id FROM tasks WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await db.query(
      'UPDATE tasks SET title = ?, subject = ?, deadline = ?, priority = ?, status = ? WHERE id = ? AND user_id = ?',
      [title, subject, deadline, priority, status, id, req.user.id]
    );

    const [updated] = await db.query(
      'SELECT * FROM tasks WHERE id = ?',
      [id]
    );

    res.json(updated[0]);
  } catch (err) {
    console.error('[TaskController] updateTask failed', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const deleteTask = async (req, res) => {
  console.log('[TaskController] deleteTask', { id: req.params.id, userId: req.user?.id });
  const { id } = req.params;

  try {
    const [existing] = await db.query(
      'SELECT id FROM tasks WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await db.query(
      'DELETE FROM tasks WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    console.error('[TaskController] deleteTask failed', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };

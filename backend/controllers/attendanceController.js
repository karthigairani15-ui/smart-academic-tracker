const db = require('../config/db');

const getRisk = (attended, total) => {
  console.log('[AttendanceController] getRisk', { attended, total });
  if (total === 0) return 'No Data';
  const pct = (attended / total) * 100;
  if (pct < 75) return 'High Risk';
  if (pct < 85) return 'Warning';
  return 'Safe';
};

const getAttendance = async (req, res) => {
  console.log('[AttendanceController] getAttendance', { userId: req.user?.id });
  try {
    const [rows] = await db.query(
      'SELECT * FROM attendance WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

    const enriched = rows.map((r) => ({
      ...r,
      percentage:
        r.total_classes > 0
          ? parseFloat(((r.attended / r.total_classes) * 100).toFixed(2))
          : 0,
      risk: getRisk(r.attended, r.total_classes)
    }));

    res.json(enriched);
  } catch (err) {
    console.error('[AttendanceController] getAttendance failed', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const createAttendance = async (req, res) => {
  console.log('[AttendanceController] createAttendance', { userId: req.user?.id });
  const { subject, attended, total_classes } = req.body;

  if (!subject || attended === undefined || !total_classes) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const [existing] = await db.query(
      'SELECT id FROM attendance WHERE user_id = ? AND subject = ?',
      [req.user.id, subject]
    );

    if (existing.length > 0) {
      return res
        .status(409)
        .json({ message: 'Subject already exists. Use update instead.' });
    }

    const [result] = await db.query(
      'INSERT INTO attendance (user_id, subject, attended, total_classes) VALUES (?, ?, ?, ?)',
      [req.user.id, subject, attended, total_classes]
    );

    const [row] = await db.query(
      'SELECT * FROM attendance WHERE id = ?',
      [result.insertId]
    );

    const r = row[0];
    res.status(201).json({
      ...r,
      percentage:
        r.total_classes > 0
          ? parseFloat(((r.attended / r.total_classes) * 100).toFixed(2))
          : 0,
      risk: getRisk(r.attended, r.total_classes)
    });
  } catch (err) {
    console.error('[AttendanceController] createAttendance failed', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const updateAttendance = async (req, res) => {
  console.log('[AttendanceController] updateAttendance', { id: req.params.id, userId: req.user?.id });
  const { id } = req.params;
  const { subject, attended, total_classes } = req.body;

  try {
    const [existing] = await db.query(
      'SELECT id FROM attendance WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Record not found' });
    }

    await db.query(
      'UPDATE attendance SET subject = ?, attended = ?, total_classes = ? WHERE id = ? AND user_id = ?',
      [subject, attended, total_classes, id, req.user.id]
    );

    const [updated] = await db.query(
      'SELECT * FROM attendance WHERE id = ?',
      [id]
    );

    const r = updated[0];
    res.json({
      ...r,
      percentage:
        r.total_classes > 0
          ? parseFloat(((r.attended / r.total_classes) * 100).toFixed(2))
          : 0,
      risk: getRisk(r.attended, r.total_classes)
    });
  } catch (err) {
    console.error('[AttendanceController] updateAttendance failed', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const deleteAttendance = async (req, res) => {
  console.log('[AttendanceController] deleteAttendance', { id: req.params.id, userId: req.user?.id });
  const { id } = req.params;

  try {
    const [existing] = await db.query(
      'SELECT id FROM attendance WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Record not found' });
    }

    await db.query(
      'DELETE FROM attendance WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    res.json({ message: 'Attendance record deleted' });
  } catch (err) {
    console.error('[AttendanceController] deleteAttendance failed', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = {
  getAttendance,
  createAttendance,
  updateAttendance,
  deleteAttendance
};

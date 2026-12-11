// Paste into server.js ABOVE app.listen(...).
// Delete the OLD `app.get('/api/missing', ...)` route first: the one below replaces it
// (it adds report_id, which the control room needs for "Mark found").

const crypto = require('crypto');
const AADHAAR_SALT = process.env.AADHAAR_SALT || 'change-this-salt-before-real-use';

// Ghat dropdown
app.get('/api/ghats', async (req, res) => {
  const [rows] = await pool.query('SELECT ghat_id, name, location FROM ghats ORDER BY name');
  res.json(rows);
});

// Checkpoint dropdown for one ghat, in route order
app.get('/api/checkpoints', async (req, res) => {
  const [rows] = await pool.query(
    'SELECT checkpoint_id, name, type, sequence_no FROM checkpoints WHERE ghat_id = ? ORDER BY sequence_no',
    [req.query.ghat_id]
  );
  res.json(rows);
});

// Tag counter: register a family and return its QR text.
// members[0] is the family head.
app.post('/api/family', async (req, res) => {
  const { ghat_id, head_phone, aadhaar, issued_by, members } = req.body;
  if (
    !/^\d{12}$/.test(aadhaar || '') ||
    !/^\d{10}$/.test(head_phone || '') ||
    !Array.isArray(members) || members.length < 1 || members.length > 30 ||
    members.some(m => !m.name || !Number.isInteger(m.age))
  ) {
    return res.status(400).json({ error: 'Invalid input' });
  }

  // Raw Aadhaar is never stored: only a salted hash and the last 4 digits.
  const hash = crypto.createHash('sha256').update(AADHAAR_SALT + aadhaar).digest('hex');

  const conn = await pool.getConnection();
  try {
    const [dup] = await conn.query(
      "SELECT family_id FROM families WHERE aadhaar_hash = ? AND status <> 'EXITED'",
      [hash]
    );
    if (dup.length) return res.status(409).json({ error: 'Active QR already exists' });

    await conn.beginTransaction();
    const qr = 'GP-' + crypto.randomBytes(5).toString('hex').toUpperCase();

    const [f] = await conn.query(
      `INSERT INTO families
       (qr_code, head_name, head_phone, aadhaar_hash, aadhaar_last4, total_members, ghat_id, issued_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [qr, members[0].name, head_phone, hash, aadhaar.slice(-4), members.length, ghat_id, issued_by || null]
    );

    for (let i = 0; i < members.length; i++) {
      const m = members[i];
      await conn.query(
        'INSERT INTO family_members (family_id, name, age, gender, is_head) VALUES (?, ?, ?, ?, ?)',
        [f.insertId, m.name, m.age, m.gender, i === 0]
      );
    }

    await conn.commit();
    res.json({ ok: true, qr_code: qr, family_id: f.insertId });
  } catch (e) {
    await conn.rollback();
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  } finally {
    conn.release();
  }
});

// Control room: open missing cases (REPLACES the older GET /api/missing)
app.get('/api/missing', async (req, res) => {
  const [rows] = await pool.query(`
    SELECT mr.report_id, m.name AS missing_person, f.head_name, f.head_phone,
           c.name AS last_counter_departed, mr.last_seen_at
    FROM missing_reports mr
    JOIN family_members m ON m.member_id = mr.member_id
    JOIN families f ON f.family_id = mr.family_id
    LEFT JOIN checkpoints c ON c.checkpoint_id = mr.last_checkpoint_id
    WHERE mr.status = 'OPEN'
    ORDER BY mr.reported_at DESC`);
  res.json(rows);
});

// Control room: mark a missing person as found
app.patch('/api/missing/:id/found', async (req, res) => {
  const [r] = await pool.query(
    "SELECT member_id, family_id FROM missing_reports WHERE report_id = ? AND status = 'OPEN'",
    [req.params.id]
  );
  if (!r.length) return res.status(404).json({ error: 'Not found' });

  await pool.query("UPDATE missing_reports SET status = 'FOUND' WHERE report_id = ?", [req.params.id]);
  await pool.query("UPDATE family_members SET status = 'FOUND' WHERE member_id = ?", [r[0].member_id]);

  const [open] = await pool.query(
    "SELECT 1 FROM missing_reports WHERE family_id = ? AND status = 'OPEN' LIMIT 1",
    [r[0].family_id]
  );
  if (!open.length) {
    await pool.query("UPDATE families SET status = 'ACTIVE' WHERE family_id = ?", [r[0].family_id]);
  }
  res.json({ ok: true });
});

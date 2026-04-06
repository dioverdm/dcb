import bcrypt from 'bcrypt';
import { query, queryOne, transaction } from '../config/database.js';

// ============================================
// SETTINGS MANAGEMENT
// ============================================

// Get all settings
export async function getSettings(req, res) {
  try {
    const { category } = req.query;
    
    let sql = 'SELECT * FROM cms_settings';
    const params = [];
    
    if (category) {
      sql += ' WHERE category = ?';
      params.push(category);
    }
    
    sql += ' ORDER BY category, setting_key';
    
    const settings = await query(sql, params);
    
    // Group by category
    const grouped = settings.reduce((acc, setting) => {
      if (!acc[setting.category]) {
        acc[setting.category] = [];
      }
      acc[setting.category].push(setting);
      return acc;
    }, {});
    
    res.json({
      success: true,
      data: grouped
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener configuraciones'
    });
  }
}

// Update setting
export async function updateSetting(req, res) {
  try {
    const { key, value } = req.body;
    
    if (!key || value === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Key y value son requeridos'
      });
    }
    
    const setting = await queryOne(
      'SELECT * FROM cms_settings WHERE setting_key = ?',
      [key]
    );
    
    if (!setting) {
      return res.status(404).json({
        success: false,
        message: 'Configuración no encontrada'
      });
    }
    
    await query(
      'UPDATE cms_settings SET setting_value = ? WHERE setting_key = ?',
      [value, key]
    );
    
    // Log action
    await query(
      `INSERT INTO cms_logs (user_id, action, description, severity) 
       VALUES (?, 'update_setting', ?, 'warning')`,
      [req.user.id, `Configuración actualizada: ${key} = ${value}`]
    );
    
    res.json({
      success: true,
      message: 'Configuración actualizada exitosamente'
    });
  } catch (error) {
    console.error('Update setting error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar configuración'
    });
  }
}

// ============================================
// USER MANAGEMENT
// ============================================

// Get all users
export async function getUsers(req, res) {
  try {
    const { page = 1, limit = 20, search, rank, online } = req.query;
    const offset = (page - 1) * limit;
    
    let sql = `
      SELECT u.id, u.username, u.mail, u.motto, u.look, u.rank, u.online,
             u.last_online, u.credits, u.pixels, u.points, u.vip, u.ip_current,
             r.name as rank_name, r.level as rank_level
      FROM users u
      INNER JOIN ranks r ON u.rank = r.id
      WHERE 1=1
    `;
    const params = [];
    
    if (search) {
      sql += ' AND (u.username LIKE ? OR u.mail LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    
    if (rank) {
      sql += ' AND u.rank = ?';
      params.push(rank);
    }
    
    if (online === '1') {
      sql += ' AND u.online = "1"';
    }
    
    sql += ' ORDER BY u.id DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    
    const users = await query(sql, params);
    
    // Get total count
    let countSql = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
    const countParams = [];
    
    if (search) {
      countSql += ' AND (username LIKE ? OR mail LIKE ?)';
      countParams.push(`%${search}%`, `%${search}%`);
    }
    
    if (rank) {
      countSql += ' AND rank = ?';
      countParams.push(rank);
    }
    
    if (online === '1') {
      countSql += ' AND online = "1"';
    }
    
    const [{ total }] = await query(countSql, countParams);
    
    res.json({
      success: true,
      data: {
        users: users.map(u => ({
          ...u,
          online: u.online === '1',
          vip: u.vip === '1'
        })),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener usuarios'
    });
  }
}

// Get user by ID
export async function getUser(req, res) {
  try {
    const { id } = req.params;
    
    const user = await queryOne(
      `SELECT u.*, r.name as rank_name, r.level as rank_level
       FROM users u
       INNER JOIN ranks r ON u.rank = r.id
       WHERE u.id = ?`,
      [id]
    );
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }
    
    // Get user settings
    const settings = await queryOne(
      'SELECT * FROM users_settings WHERE user_id = ?',
      [id]
    );
    
    // Check if banned
    const ban = await queryOne(
      'SELECT * FROM bans WHERE user_id = ? AND ban_expire > UNIX_TIMESTAMP() LIMIT 1',
      [id]
    );
    
    res.json({
      success: true,
      data: {
        ...user,
        settings,
        ban,
        online: user.online === '1',
        vip: user.vip === '1'
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener usuario'
    });
  }
}

// Update user
export async function updateUser(req, res) {
  try {
    const { id } = req.params;
    const { rank, credits, pixels, points, vip, motto, email } = req.body;
    
    const user = await queryOne('SELECT * FROM users WHERE id = ?', [id]);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }
    
    const updates = [];
    const params = [];
    
    if (rank !== undefined) {
      updates.push('rank = ?');
      params.push(rank);
    }
    if (credits !== undefined) {
      updates.push('credits = ?');
      params.push(credits);
    }
    if (pixels !== undefined) {
      updates.push('pixels = ?');
      params.push(pixels);
    }
    if (points !== undefined) {
      updates.push('points = ?');
      params.push(points);
    }
    if (vip !== undefined) {
      updates.push('vip = ?');
      params.push(vip ? '1' : '0');
    }
    if (motto !== undefined) {
      updates.push('motto = ?');
      params.push(motto);
    }
    if (email !== undefined) {
      updates.push('mail = ?');
      params.push(email);
    }
    
    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No hay campos para actualizar'
      });
    }
    
    params.push(id);
    await query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);
    
    // Log action
    await query(
      `INSERT INTO cms_logs (user_id, action, description, severity) 
       VALUES (?, 'update_user', ?, 'warning')`,
      [req.user.id, `Usuario actualizado: ${user.username}`]
    );
    
    res.json({
      success: true,
      message: 'Usuario actualizado exitosamente'
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar usuario'
    });
  }
}

// Delete user
export async function deleteUser(req, res) {
  try {
    const { id } = req.params;
    
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'No puedes eliminar tu propia cuenta'
      });
    }
    
    const user = await queryOne('SELECT * FROM users WHERE id = ?', [id]);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }
    
    await transaction(async (conn) => {
      await conn.execute('DELETE FROM users_settings WHERE user_id = ?', [id]);
      await conn.execute('DELETE FROM bans WHERE user_id = ?', [id]);
      await conn.execute('DELETE FROM users WHERE id = ?', [id]);
    });
    
    // Log action
    await query(
      `INSERT INTO cms_logs (user_id, action, description, severity) 
       VALUES (?, 'delete_user', ?, 'critical')`,
      [req.user.id, `Usuario eliminado: ${user.username}`]
    );
    
    res.json({
      success: true,
      message: 'Usuario eliminado exitosamente'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar usuario'
    });
  }
}

// ============================================
// BAN MANAGEMENT
// ============================================

// Ban user
export async function banUser(req, res) {
  try {
    const { userId, reason, duration, type = 'user' } = req.body;
    
    if (!userId || !reason || !duration) {
      return res.status(400).json({
        success: false,
        message: 'userId, reason y duration son requeridos'
      });
    }
    
    const user = await queryOne('SELECT * FROM users WHERE id = ?', [userId]);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }
    
    const banExpire = Math.floor(Date.now() / 1000) + (duration * 3600); // duration in hours
    const ipAddress = user.ip_current || '0.0.0.0';
    const machineId = user.machine_id || '';
    
    await query(
      `INSERT INTO bans (user_id, user_staff_id, ip, machine_id, ban_reason, ban_expire, timestamp, type)
       VALUES (?, ?, ?, ?, ?, ?, UNIX_TIMESTAMP(), ?)`,
      [userId, req.user.id, ipAddress, machineId, reason, banExpire, type]
    );
    
    // Disconnect user if online
    await query('UPDATE users SET online = "0", auth_ticket = NULL WHERE id = ?', [userId]);
    
    // Log action
    await query(
      `INSERT INTO cms_logs (user_id, action, description, severity) 
       VALUES (?, 'ban_user', ?, 'critical')`,
      [req.user.id, `Usuario baneado: ${user.username} - Razón: ${reason}`]
    );
    
    res.json({
      success: true,
      message: 'Usuario baneado exitosamente'
    });
  } catch (error) {
    console.error('Ban user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al banear usuario'
    });
  }
}

// Unban user
export async function unbanUser(req, res) {
  try {
    const { userId } = req.params;
    
    const user = await queryOne('SELECT * FROM users WHERE id = ?', [userId]);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }
    
    await query('DELETE FROM bans WHERE user_id = ?', [userId]);
    
    // Log action
    await query(
      `INSERT INTO cms_logs (user_id, action, description, severity) 
       VALUES (?, 'unban_user', ?, 'warning')`,
      [req.user.id, `Usuario desbaneado: ${user.username}`]
    );
    
    res.json({
      success: true,
      message: 'Usuario desbaneado exitosamente'
    });
  } catch (error) {
    console.error('Unban user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al desbanear usuario'
    });
  }
}

// Get all bans
export async function getBans(req, res) {
  try {
    const { page = 1, limit = 20, active = true } = req.query;
    const offset = (page - 1) * limit;
    
    let sql = `
      SELECT b.*, u.username, u.look, s.username as staff_name
      FROM bans b
      INNER JOIN users u ON b.user_id = u.id
      INNER JOIN users s ON b.user_staff_id = s.id
    `;
    
    if (active) {
      sql += ' WHERE b.ban_expire > UNIX_TIMESTAMP()';
    }
    
    sql += ' ORDER BY b.timestamp DESC LIMIT ? OFFSET ?';
    
    const bans = await query(sql, [parseInt(limit), parseInt(offset)]);
    
    // Get total count
    let countSql = 'SELECT COUNT(*) as total FROM bans';
    if (active) {
      countSql += ' WHERE ban_expire > UNIX_TIMESTAMP()';
    }
    
    const [{ total }] = await query(countSql);
    
    res.json({
      success: true,
      data: {
        bans,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get bans error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener baneos'
    });
  }
}

// ============================================
// STATISTICS
// ============================================

// Get dashboard stats
export async function getStats(req, res) {
  try {
    const [usersOnline] = await query('SELECT COUNT(*) as count FROM users WHERE online = "1"');
    const [totalUsers] = await query('SELECT COUNT(*) as count FROM users');
    const [totalArticles] = await query('SELECT COUNT(*) as count FROM cms_articles');
    const [activeBans] = await query('SELECT COUNT(*) as count FROM bans WHERE ban_expire > UNIX_TIMESTAMP()');
    
    // Get registrations per day (last 30 days)
    const registrations = await query(`
      SELECT DATE(FROM_UNIXTIME(account_created)) as date, COUNT(*) as count
      FROM users
      WHERE account_created > UNIX_TIMESTAMP(DATE_SUB(NOW(), INTERVAL 30 DAY))
      GROUP BY DATE(FROM_UNIXTIME(account_created))
      ORDER BY date DESC
    `);
    
    // Get latest users
    const latestUsers = await query(`
      SELECT id, username, look, account_created
      FROM users
      ORDER BY account_created DESC
      LIMIT 10
    `);
    
    // Get top users by credits
    const topUsers = await query(`
      SELECT u.id, u.username, u.look, u.credits, r.name as rank_name
      FROM users u
      INNER JOIN ranks r ON u.rank = r.id
      ORDER BY u.credits DESC
      LIMIT 10
    `);
    
    res.json({
      success: true,
      data: {
        overview: {
          usersOnline: usersOnline.count,
          totalUsers: totalUsers.count,
          totalArticles: totalArticles.count,
          activeBans: activeBans.count
        },
        registrations,
        latestUsers,
        topUsers
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener estadísticas'
    });
  }
}

// Get logs
export async function getLogs(req, res) {
  try {
    const { page = 1, limit = 50, severity, action } = req.query;
    const offset = (page - 1) * limit;
    
    let sql = `
      SELECT l.*, u.username
      FROM cms_logs l
      LEFT JOIN users u ON l.user_id = u.id
      WHERE 1=1
    `;
    const params = [];
    
    if (severity) {
      sql += ' AND l.severity = ?';
      params.push(severity);
    }
    
    if (action) {
      sql += ' AND l.action LIKE ?';
      params.push(`%${action}%`);
    }
    
    sql += ' ORDER BY l.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    
    const logs = await query(sql, params);
    
    // Get total count
    let countSql = 'SELECT COUNT(*) as total FROM cms_logs WHERE 1=1';
    const countParams = [];
    
    if (severity) {
      countSql += ' AND severity = ?';
      countParams.push(severity);
    }
    
    if (action) {
      countSql += ' AND action LIKE ?';
      countParams.push(`%${action}%`);
    }
    
    const [{ total }] = await query(countSql, countParams);
    
    res.json({
      success: true,
      data: {
        logs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener logs'
    });
  }
}

export default {
  getSettings,
  updateSetting,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  banUser,
  unbanUser,
  getBans,
  getStats,
  getLogs
};

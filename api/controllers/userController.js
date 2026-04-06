import bcrypt from 'bcrypt';
import { query, queryOne } from '../config/database.js';

// Get user profile
export async function getProfile(req, res) {
  try {
    const { username } = req.params;
    
    const user = await queryOne(
      `SELECT u.id, u.username, u.motto, u.look, u.gender, u.online,
              u.last_online, u.account_created, u.respect, u.achievement_score,
              r.name as rank_name, r.badge as rank_badge, r.level as rank_level
       FROM users u
       INNER JOIN ranks r ON u.rank = r.id
       WHERE u.username = ?`,
      [username]
    );
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }
    
    res.json({
      success: true,
      data: {
        ...user,
        online: user.online === '1'
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener perfil'
    });
  }
}

// Update profile
export async function updateProfile(req, res) {
  try {
    const { motto, email } = req.body;
    const userId = req.user.id;
    
    const updates = [];
    const params = [];
    
    if (motto !== undefined) {
      if (motto.length > 100) {
        return res.status(400).json({
          success: false,
          message: 'El motto no puede tener más de 100 caracteres'
        });
      }
      updates.push('motto = ?');
      params.push(motto);
    }
    
    if (email !== undefined) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({
          success: false,
          message: 'Email inválido'
        });
      }
      
      // Check if email is already used
      const existingEmail = await queryOne(
        'SELECT id FROM users WHERE mail = ? AND id != ?',
        [email, userId]
      );
      
      if (existingEmail) {
        return res.status(400).json({
          success: false,
          message: 'El email ya está en uso'
        });
      }
      
      updates.push('mail = ?');
      params.push(email);
    }
    
    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No hay campos para actualizar'
      });
    }
    
    params.push(userId);
    await query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);
    
    res.json({
      success: true,
      message: 'Perfil actualizado exitosamente'
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar perfil'
    });
  }
}

// Change password
export async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Contraseña actual y nueva son requeridas'
      });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'La nueva contraseña debe tener al menos 6 caracteres'
      });
    }
    
    // Get current password
    const user = await queryOne('SELECT password FROM users WHERE id = ?', [userId]);
    
    // Verify current password
    const validPassword = await bcrypt.compare(currentPassword, user.password);
    
    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: 'Contraseña actual incorrecta'
      });
    }
    
    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Update password
    await query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, userId]);
    
    // Log action
    await query(
      `INSERT INTO cms_logs (user_id, action, description, severity) 
       VALUES (?, 'change_password', 'Contraseña cambiada', 'info')`,
      [userId]
    );
    
    res.json({
      success: true,
      message: 'Contraseña cambiada exitosamente'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al cambiar contraseña'
    });
  }
}

// Get user settings
export async function getSettings(req, res) {
  try {
    const userId = req.user.id;
    
    const settings = await queryOne(
      'SELECT * FROM users_settings WHERE user_id = ?',
      [userId]
    );
    
    if (!settings) {
      // Create default settings if not exist
      await query('INSERT INTO users_settings (user_id) VALUES (?)', [userId]);
      
      const newSettings = await queryOne(
        'SELECT * FROM users_settings WHERE user_id = ?',
        [userId]
      );
      
      return res.json({
        success: true,
        data: newSettings
      });
    }
    
    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener configuraciones'
    });
  }
}

// Update user settings
export async function updateSettings(req, res) {
  try {
    const userId = req.user.id;
    const {
      blockFollowing,
      blockFriendrequests,
      blockRoominvites,
      blockCameraFollow,
      blockAlerts,
      oldChat,
      ignoreBots,
      ignorePets,
      preferOldchat,
      disableForcedFx,
      canTrade
    } = req.body;
    
    const updates = [];
    const params = [];
    
    if (blockFollowing !== undefined) {
      updates.push('block_following = ?');
      params.push(blockFollowing ? '1' : '0');
    }
    if (blockFriendrequests !== undefined) {
      updates.push('block_friendrequests = ?');
      params.push(blockFriendrequests ? '1' : '0');
    }
    if (blockRoominvites !== undefined) {
      updates.push('block_roominvites = ?');
      params.push(blockRoominvites ? '1' : '0');
    }
    if (blockCameraFollow !== undefined) {
      updates.push('block_camera_follow = ?');
      params.push(blockCameraFollow ? '1' : '0');
    }
    if (blockAlerts !== undefined) {
      updates.push('block_alerts = ?');
      params.push(blockAlerts ? '1' : '0');
    }
    if (oldChat !== undefined) {
      updates.push('old_chat = ?');
      params.push(oldChat ? '1' : '0');
    }
    if (ignoreBots !== undefined) {
      updates.push('ignore_bots = ?');
      params.push(ignoreBots ? '1' : '0');
    }
    if (ignorePets !== undefined) {
      updates.push('ignore_pets = ?');
      params.push(ignorePets ? '1' : '0');
    }
    if (preferOldchat !== undefined) {
      updates.push('prefer_oldchat = ?');
      params.push(preferOldchat ? '1' : '0');
    }
    if (disableForcedFx !== undefined) {
      updates.push('disable_forced_fx = ?');
      params.push(disableForcedFx ? '1' : '0');
    }
    if (canTrade !== undefined) {
      updates.push('can_trade = ?');
      params.push(canTrade ? '1' : '0');
    }
    
    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No hay campos para actualizar'
      });
    }
    
    params.push(userId);
    await query(`UPDATE users_settings SET ${updates.join(', ')} WHERE user_id = ?`, params);
    
    res.json({
      success: true,
      message: 'Configuraciones actualizadas exitosamente'
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar configuraciones'
    });
  }
}

// Get user currency
export async function getCurrency(req, res) {
  try {
    const userId = req.user.id;
    
    const user = await queryOne(
      'SELECT credits, pixels, points FROM users WHERE id = ?',
      [userId]
    );
    
    res.json({
      success: true,
      data: {
        credits: user.credits,
        duckets: user.pixels,
        diamonds: user.points
      }
    });
  } catch (error) {
    console.error('Get currency error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener monedas'
    });
  }
}

export default {
  getProfile,
  updateProfile,
  changePassword,
  getSettings,
  updateSettings,
  getCurrency
};

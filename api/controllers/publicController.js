import { query, queryOne } from '../config/database.js';

// Get public stats
export async function getStats(req, res) {
  try {
    const [usersOnline] = await query('SELECT COUNT(*) as count FROM users WHERE online = "1"');
    const [totalUsers] = await query('SELECT COUNT(*) as count FROM users');
    
    // Get hotel settings
    const hotelName = await queryOne("SELECT setting_value FROM cms_settings WHERE setting_key = 'hotel_name'");
    const hotelDescription = await queryOne("SELECT setting_value FROM cms_settings WHERE setting_key = 'hotel_description'");
    
    res.json({
      success: true,
      data: {
        hotelName: hotelName?.setting_value || 'HabbUP',
        hotelDescription: hotelDescription?.setting_value || '',
        usersOnline: usersOnline.count,
        totalUsers: totalUsers.count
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

// Get online users
export async function getOnlineUsers(req, res) {
  try {
    const { limit = 50 } = req.query;
    
    const users = await query(
      `SELECT u.id, u.username, u.motto, u.look, r.name as rank_name, r.badge as rank_badge
       FROM users u
       INNER JOIN ranks r ON u.rank = r.id
       WHERE u.online = "1"
       ORDER BY r.level DESC, u.username ASC
       LIMIT ?`,
      [parseInt(limit)]
    );
    
    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Get online users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener usuarios online'
    });
  }
}

// Get top users by credits
export async function getTopCredits(req, res) {
  try {
    const { limit = 10 } = req.query;
    
    const users = await query(
      `SELECT u.id, u.username, u.look, u.credits, r.name as rank_name, r.badge as rank_badge
       FROM users u
       INNER JOIN ranks r ON u.rank = r.id
       ORDER BY u.credits DESC
       LIMIT ?`,
      [parseInt(limit)]
    );
    
    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Get top credits error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener ranking de créditos'
    });
  }
}

// Get top users by diamonds
export async function getTopDiamonds(req, res) {
  try {
    const { limit = 10 } = req.query;
    
    const users = await query(
      `SELECT u.id, u.username, u.look, u.points as diamonds, r.name as rank_name, r.badge as rank_badge
       FROM users u
       INNER JOIN ranks r ON u.rank = r.id
       ORDER BY u.points DESC
       LIMIT ?`,
      [parseInt(limit)]
    );
    
    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Get top diamonds error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener ranking de diamantes'
    });
  }
}

// Get top users by achievements
export async function getTopAchievements(req, res) {
  try {
    const { limit = 10 } = req.query;
    
    const users = await query(
      `SELECT u.id, u.username, u.look, u.achievement_score, r.name as rank_name, r.badge as rank_badge
       FROM users u
       INNER JOIN ranks r ON u.rank = r.id
       ORDER BY u.achievement_score DESC
       LIMIT ?`,
      [parseInt(limit)]
    );
    
    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Get top achievements error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener ranking de logros'
    });
  }
}

// Get staff members
export async function getStaff(req, res) {
  try {
    const staff = await query(
      `SELECT u.id, u.username, u.motto, u.look, r.name as rank_name, r.badge as rank_badge, r.level as rank_level
       FROM users u
       INNER JOIN ranks r ON u.rank = r.id
       WHERE r.level >= 3
       ORDER BY r.level DESC, u.username ASC`
    );
    
    // Group by rank level
    const grouped = staff.reduce((acc, member) => {
      const level = member.rank_level;
      if (!acc[level]) {
        acc[level] = {
          rankName: member.rank_name,
          members: []
        };
      }
      acc[level].members.push(member);
      return acc;
    }, {});
    
    res.json({
      success: true,
      data: grouped
    });
  } catch (error) {
    console.error('Get staff error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener staff'
    });
  }
}

// Get all ranks
export async function getRanks(req, res) {
  try {
    const ranks = await query('SELECT * FROM ranks ORDER BY level ASC');
    
    res.json({
      success: true,
      data: ranks
    });
  } catch (error) {
    console.error('Get ranks error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener rangos'
    });
  }
}

// Get hotel settings (public)
export async function getHotelSettings(req, res) {
  try {
    const settings = await query(
      `SELECT setting_key, setting_value 
       FROM cms_settings 
       WHERE category IN ('general', 'social', 'client') 
       AND setting_key NOT LIKE '%secret%' 
       AND setting_key NOT LIKE '%password%'`
    );
    
    const settingsObj = settings.reduce((acc, setting) => {
      acc[setting.setting_key] = setting.setting_value;
      return acc;
    }, {});
    
    res.json({
      success: true,
      data: settingsObj
    });
  } catch (error) {
    console.error('Get hotel settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener configuraciones'
    });
  }
}

export default {
  getStats,
  getOnlineUsers,
  getTopCredits,
  getTopDiamonds,
  getTopAchievements,
  getStaff,
  getRanks,
  getHotelSettings
};

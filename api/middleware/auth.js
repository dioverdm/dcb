import jwt from 'jsonwebtoken';
import { queryOne } from '../config/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'habbup_super_secret_key_2026';

// Generate JWT token
export function generateToken(userId, username, rank) {
  return jwt.sign(
    { 
      userId, 
      username, 
      rank,
      type: 'access'
    },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// Verify JWT token
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

// Auth middleware
export async function authenticate(req, res, next) {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No se proporcionó token de autenticación'
      });
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'Token inválido o expirado'
      });
    }

    // Verify user still exists and is not banned
    const user = await queryOne(
      `SELECT u.id, u.username, u.rank, u.mail, u.online, r.name as rank_name, r.level as rank_level
       FROM users u 
       INNER JOIN ranks r ON u.rank = r.id 
       WHERE u.id = ?`,
      [decoded.userId]
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // Check if user is banned
    const ban = await queryOne(
      'SELECT * FROM bans WHERE user_id = ? AND ban_expire > UNIX_TIMESTAMP() LIMIT 1',
      [user.id]
    );

    if (ban) {
      const expireDate = new Date(ban.ban_expire * 1000).toLocaleString('es-ES');
      return res.status(403).json({
        success: false,
        message: `Tu cuenta está baneada hasta ${expireDate}. Razón: ${ban.ban_reason}`
      });
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error de autenticación'
    });
  }
}

// Admin middleware
export async function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Autenticación requerida'
    });
  }

  if (req.user.rank_level < 5) {
    return res.status(403).json({
      success: false,
      message: 'Se requieren permisos de administrador'
    });
  }

  next();
}

// Moderator middleware
export async function requireModerator(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Autenticación requerida'
    });
  }

  if (req.user.rank_level < 4) {
    return res.status(403).json({
      success: false,
      message: 'Se requieren permisos de moderador'
    });
  }

  next();
}

// Staff middleware
export async function requireStaff(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Autenticación requerida'
    });
  }

  if (req.user.rank_level < 3) {
    return res.status(403).json({
      success: false,
      message: 'Se requieren permisos de staff'
    });
  }

  next();
}

export default { authenticate, requireAdmin, requireModerator, requireStaff, generateToken, verifyToken };

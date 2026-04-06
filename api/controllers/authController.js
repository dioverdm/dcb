import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { query, queryOne, transaction } from '../config/database.js';
import { generateToken } from '../middleware/auth.js';

// Register new user
export async function register(req, res) {
  try {
    const { username, email, password, gender, look } = req.body;

    // Validate input
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Todos los campos son requeridos'
      });
    }

    // Validate username (3-20 chars, alphanumeric)
    if (!/^[a-zA-Z0-9_-]{3,20}$/.test(username)) {
      return res.status(400).json({
        success: false,
        message: 'El nombre de usuario debe tener entre 3 y 20 caracteres (solo letras, números, guiones)'
      });
    }

    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Email inválido'
      });
    }

    // Validate password (min 6 chars)
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'La contraseña debe tener al menos 6 caracteres'
      });
    }

    // Check if username exists
    const existingUser = await queryOne(
      'SELECT id FROM users WHERE username = ?',
      [username]
    );

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'El nombre de usuario ya está en uso'
      });
    }

    // Check if email exists
    const existingEmail = await queryOne(
      'SELECT id FROM users WHERE mail = ?',
      [email]
    );

    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: 'El email ya está registrado'
      });
    }

    // Check if registration is enabled
    const registrationEnabled = await queryOne(
      "SELECT setting_value FROM cms_settings WHERE setting_key = 'registration_enabled'"
    );

    if (registrationEnabled && registrationEnabled.setting_value === '0') {
      return res.status(403).json({
        success: false,
        message: 'El registro está temporalmente deshabilitado'
      });
    }

    // Get default settings
    const defaultMotto = await queryOne(
      "SELECT setting_value FROM cms_settings WHERE setting_key = 'default_motto'"
    );
    const defaultCredits = await queryOne(
      "SELECT setting_value FROM cms_settings WHERE setting_key = 'starting_credits'"
    );
    const defaultDuckets = await queryOne(
      "SELECT setting_value FROM cms_settings WHERE setting_key = 'starting_duckets'"
    );
    const defaultDiamonds = await queryOne(
      "SELECT setting_value FROM cms_settings WHERE setting_key = 'starting_diamonds'"
    );

    // Get default look based on gender
    const defaultLookKey = gender === 'F' ? 'default_look_female' : 'default_look_male';
    const defaultLookResult = await queryOne(
      'SELECT setting_value FROM cms_settings WHERE setting_key = ?',
      [defaultLookKey]
    );

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Get IP address
    const ipAddress = req.ip || req.connection.remoteAddress || '0.0.0.0';

    // Create user
    const result = await transaction(async (connection) => {
      // Insert user
      const [userResult] = await connection.execute(
        `INSERT INTO users (
          username, password, mail, rank, credits, pixels, points,
          motto, look, gender, account_created, ip_register, ip_current
        ) VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?, UNIX_TIMESTAMP(), ?, ?)`,
        [
          username,
          hashedPassword,
          email,
          defaultCredits?.setting_value || 5000,
          defaultDuckets?.setting_value || 100,
          defaultDiamonds?.setting_value || 5,
          defaultMotto?.setting_value || '¡Amo HabbUP!',
          look || defaultLookResult?.setting_value || 'hd-180-1.ch-210-66.lg-270-82',
          gender || 'M',
          ipAddress,
          ipAddress
        ]
      );

      const userId = userResult.insertId;

      // Insert user settings
      await connection.execute(
        'INSERT INTO users_settings (user_id) VALUES (?)',
        [userId]
      );

      return userId;
    });

    // Log registration
    await query(
      `INSERT INTO cms_logs (user_id, action, description, ip_address, severity) 
       VALUES (?, 'register', 'Usuario registrado', ?, 'info')`,
      [result, ipAddress]
    );

    res.status(201).json({
      success: true,
      message: '¡Registro exitoso! Ya puedes iniciar sesión',
      data: {
        username
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al registrar usuario'
    });
  }
}

// Login user
export async function login(req, res) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Usuario y contraseña son requeridos'
      });
    }

    // Check maintenance mode
    const maintenance = await queryOne(
      "SELECT setting_value FROM cms_settings WHERE setting_key = 'maintenance_enabled'"
    );

    // Get user
    const user = await queryOne(
      `SELECT u.*, r.name as rank_name, r.level as rank_level 
       FROM users u 
       INNER JOIN ranks r ON u.rank = r.id 
       WHERE u.username = ?`,
      [username]
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Usuario o contraseña incorrectos'
      });
    }

    // Verify password
    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: 'Usuario o contraseña incorrectos'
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
        message: `Tu cuenta está baneada hasta ${expireDate}`,
        ban: {
          reason: ban.ban_reason,
          expires: expireDate
        }
      });
    }

    // Check maintenance (allow staff)
    if (maintenance?.setting_value === '1' && user.rank_level < 3) {
      const maintenanceMsg = await queryOne(
        "SELECT setting_value FROM cms_settings WHERE setting_key = 'maintenance_message'"
      );
      
      return res.status(503).json({
        success: false,
        message: maintenanceMsg?.setting_value || 'El hotel está en mantenimiento'
      });
    }

    // Generate auth ticket for client
    const authTicket = uuidv4();
    const ipAddress = req.ip || req.connection.remoteAddress || '0.0.0.0';

    // Update user
    await query(
      'UPDATE users SET auth_ticket = ?, ip_current = ?, last_online = UNIX_TIMESTAMP() WHERE id = ?',
      [authTicket, ipAddress, user.id]
    );

    // Generate JWT
    const token = generateToken(user.id, user.username, user.rank);

    // Log login
    await query(
      `INSERT INTO cms_logs (user_id, action, description, ip_address, severity) 
       VALUES (?, 'login', 'Inicio de sesión', ?, 'info')`,
      [user.id, ipAddress]
    );

    res.json({
      success: true,
      message: '¡Bienvenido a HabbUP!',
      data: {
        token,
        authTicket,
        user: {
          id: user.id,
          username: user.username,
          email: user.mail,
          motto: user.motto,
          look: user.look,
          credits: user.credits,
          pixels: user.pixels,
          points: user.points,
          rank: user.rank,
          rankName: user.rank_name,
          rankLevel: user.rank_level,
          online: user.online === '1',
          vip: user.vip === '1'
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al iniciar sesión'
    });
  }
}

// Logout user
export async function logout(req, res) {
  try {
    const userId = req.user.id;

    // Clear auth ticket
    await query(
      'UPDATE users SET auth_ticket = NULL, online = "0" WHERE id = ?',
      [userId]
    );

    // Log logout
    await query(
      `INSERT INTO cms_logs (user_id, action, description, severity) 
       VALUES (?, 'logout', 'Cierre de sesión', 'info')`,
      [userId]
    );

    res.json({
      success: true,
      message: 'Sesión cerrada exitosamente'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al cerrar sesión'
    });
  }
}

// Get current user
export async function getCurrentUser(req, res) {
  try {
    const user = await queryOne(
      `SELECT u.id, u.username, u.mail, u.motto, u.look, u.gender,
              u.credits, u.pixels, u.points, u.online, u.last_online,
              u.rank, u.vip, u.respect, u.achievement_score,
              r.name as rank_name, r.level as rank_level, r.badge as rank_badge
       FROM users u
       INNER JOIN ranks r ON u.rank = r.id
       WHERE u.id = ?`,
      [req.user.id]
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
        online: user.online === '1',
        vip: user.vip === '1'
      }
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener datos del usuario'
    });
  }
}

// Verify auth ticket (for client)
export async function verifyAuthTicket(req, res) {
  try {
    const { ticket } = req.params;

    const user = await queryOne(
      `SELECT u.*, r.level as rank_level 
       FROM users u 
       INNER JOIN ranks r ON u.rank = r.id 
       WHERE u.auth_ticket = ?`,
      [ticket]
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Ticket inválido'
      });
    }

    // Update online status
    await query('UPDATE users SET online = "1" WHERE id = ?', [user.id]);

    res.json({
      success: true,
      data: {
        userId: user.id,
        username: user.username,
        look: user.look,
        motto: user.motto,
        rank: user.rank,
        rankLevel: user.rank_level
      }
    });
  } catch (error) {
    console.error('Verify ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al verificar ticket'
    });
  }
}

export default { register, login, logout, getCurrentUser, verifyAuthTicket };

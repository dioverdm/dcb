-- HabbUP CMS Database Schema
-- Compatible with Arcturus Morningstar & PLUS Emulator
-- Created: 2026

-- Drop tables if exist
DROP TABLE IF EXISTS `cms_settings`;
DROP TABLE IF EXISTS `cms_articles`;
DROP TABLE IF EXISTS `cms_pages`;
DROP TABLE IF EXISTS `cms_badges`;
DROP TABLE IF EXISTS `cms_logs`;
DROP TABLE IF EXISTS `users_settings`;
DROP TABLE IF EXISTS `bans`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `ranks`;

-- ============================================
-- CORE TABLES
-- ============================================

-- Ranks Table
CREATE TABLE `ranks` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL DEFAULT 'User',
  `badge` varchar(100) NOT NULL DEFAULT '',
  `level` int(11) NOT NULL DEFAULT '1',
  `room_effect` int(11) NOT NULL DEFAULT '0',
  `log_commands` enum('0','1') NOT NULL DEFAULT '0',
  `prefix` varchar(50) DEFAULT NULL,
  `prefix_color` varchar(7) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default ranks
INSERT INTO `ranks` (`id`, `name`, `badge`, `level`, `room_effect`, `log_commands`, `prefix`, `prefix_color`) VALUES
(1, 'Usuario', '', 1, 0, '0', NULL, NULL),
(2, 'VIP', 'VIP', 2, 0, '0', '[VIP]', '#FFD700'),
(3, 'Helper', 'HLP', 3, 0, '1', '[Helper]', '#00CED1'),
(4, 'Moderador', 'MOD', 4, 0, '1', '[Mod]', '#FF6347'),
(5, 'Administrador', 'ADM', 5, 0, '1', '[Admin]', '#FF0000'),
(6, 'Manager', 'MNG', 6, 0, '1', '[Manager]', '#8B008B'),
(7, 'Fundador', 'OWN', 7, 0, '1', '[Owner]', '#000000');

-- Users Table (compatible with emulators)
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `mail` varchar(100) NOT NULL,
  `auth_ticket` varchar(255) DEFAULT NULL,
  `rank` int(11) NOT NULL DEFAULT '1',
  `credits` int(11) NOT NULL DEFAULT '5000',
  `pixels` int(11) NOT NULL DEFAULT '0',
  `points` int(11) NOT NULL DEFAULT '0',
  `motto` varchar(100) NOT NULL DEFAULT '¡Amo HabbUP!',
  `look` varchar(255) NOT NULL DEFAULT 'hd-180-1.ch-210-66.lg-270-82.sh-290-81.ha-1012-110.hr-828-61',
  `gender` enum('M','F') NOT NULL DEFAULT 'M',
  `online` enum('0','1') NOT NULL DEFAULT '0',
  `last_online` int(11) NOT NULL DEFAULT '0',
  `ip_register` varchar(45) NOT NULL DEFAULT '',
  `ip_current` varchar(45) NOT NULL DEFAULT '',
  `account_created` int(11) NOT NULL,
  `account_day_of_birth` int(2) NOT NULL DEFAULT '1',
  `account_month_of_birth` int(2) NOT NULL DEFAULT '1',
  `account_year_of_birth` int(4) NOT NULL DEFAULT '2000',
  `home_room` int(11) NOT NULL DEFAULT '0',
  `respect` int(11) NOT NULL DEFAULT '0',
  `daily_respect_points` int(11) NOT NULL DEFAULT '3',
  `daily_pet_respect_points` int(11) NOT NULL DEFAULT '3',
  `achievement_score` int(11) NOT NULL DEFAULT '0',
  `block_newfriends` enum('0','1') NOT NULL DEFAULT '0',
  `hide_online` enum('0','1') NOT NULL DEFAULT '0',
  `hide_inroom` enum('0','1') NOT NULL DEFAULT '0',
  `vip` enum('0','1') NOT NULL DEFAULT '0',
  `vip_points` int(11) NOT NULL DEFAULT '0',
  `machine_id` varchar(255) DEFAULT NULL,
  `volume` int(3) NOT NULL DEFAULT '100',
  `chat_preference` enum('0','1') NOT NULL DEFAULT '0',
  `focus_preference` enum('0','1') NOT NULL DEFAULT '0',
  `friends_stream` enum('0','1') NOT NULL DEFAULT '1',
  `ignore_invites` enum('0','1') NOT NULL DEFAULT '0',
  `last_change` int(11) NOT NULL DEFAULT '0',
  `forums_post_count` int(11) NOT NULL DEFAULT '0',
  `secret_key` varchar(255) DEFAULT NULL,
  `pincode` varchar(4) DEFAULT NULL,
  `extra_rank` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `mail` (`mail`),
  KEY `rank` (`rank`),
  KEY `online` (`online`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Users Settings Table
CREATE TABLE `users_settings` (
  `user_id` int(11) NOT NULL,
  `achievement_score` int(11) NOT NULL DEFAULT '0',
  `respects_received` int(11) NOT NULL DEFAULT '0',
  `respects_given` int(11) NOT NULL DEFAULT '0',
  `daily_respects` int(11) NOT NULL DEFAULT '3',
  `daily_pet_respects` int(11) NOT NULL DEFAULT '3',
  `block_following` enum('0','1') NOT NULL DEFAULT '0',
  `block_friendrequests` enum('0','1') NOT NULL DEFAULT '0',
  `block_roominvites` enum('0','1') NOT NULL DEFAULT '0',
  `block_camera_follow` enum('0','1') NOT NULL DEFAULT '0',
  `block_alerts` enum('0','1') NOT NULL DEFAULT '0',
  `old_chat` enum('0','1') NOT NULL DEFAULT '0',
  `ignore_bots` enum('0','1') NOT NULL DEFAULT '0',
  `ignore_pets` enum('0','1') NOT NULL DEFAULT '0',
  `prefer_oldchat` enum('0','1') NOT NULL DEFAULT '0',
  `disable_forced_fx` enum('0','1') NOT NULL DEFAULT '0',
  `can_trade` enum('0','1') NOT NULL DEFAULT '1',
  PRIMARY KEY (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bans Table
CREATE TABLE `bans` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `user_staff_id` int(11) NOT NULL,
  `ip` varchar(45) NOT NULL,
  `machine_id` varchar(255) NOT NULL,
  `ban_reason` varchar(255) NOT NULL,
  `ban_expire` int(11) NOT NULL,
  `timestamp` int(11) NOT NULL,
  `type` enum('user','ip','machine') NOT NULL DEFAULT 'user',
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `ban_expire` (`ban_expire`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- CMS TABLES
-- ============================================

-- CMS Settings Table
CREATE TABLE `cms_settings` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `setting_key` varchar(100) NOT NULL,
  `setting_value` text NOT NULL,
  `setting_type` enum('text','number','boolean','json') NOT NULL DEFAULT 'text',
  `category` varchar(50) NOT NULL DEFAULT 'general',
  `description` varchar(255) DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `setting_key` (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default settings
INSERT INTO `cms_settings` (`setting_key`, `setting_value`, `setting_type`, `category`, `description`) VALUES
('hotel_name', 'HabbUP', 'text', 'general', 'Nombre del hotel'),
('hotel_description', 'El mejor hotel retro de Habbo en español', 'text', 'general', 'Descripción del hotel'),
('hotel_logo', '/assets/images/logo.png', 'text', 'general', 'Logo del hotel'),
('hotel_url', 'https://habbup.com', 'text', 'general', 'URL del hotel'),
('maintenance_enabled', '0', 'boolean', 'general', 'Modo mantenimiento'),
('maintenance_message', 'Estamos en mantenimiento, vuelve pronto.', 'text', 'general', 'Mensaje de mantenimiento'),
('registration_enabled', '1', 'boolean', 'general', 'Registro habilitado'),
('max_online_users', '500', 'number', 'general', 'Máximo de usuarios online'),
('starting_credits', '5000', 'number', 'game', 'Créditos iniciales'),
('starting_duckets', '100', 'number', 'game', 'Duckets iniciales'),
('starting_diamonds', '5', 'number', 'game', 'Diamantes iniciales'),
('default_motto', '¡Amo HabbUP!', 'text', 'game', 'Motto por defecto'),
('default_look_male', 'hd-180-1.ch-210-66.lg-270-82.sh-290-81.ha-1012-110.hr-828-61', 'text', 'game', 'Look por defecto masculino'),
('default_look_female', 'hd-600-1.ch-635-70.lg-716-76.sh-735-68.ha-1012-110.hr-828-61', 'text', 'game', 'Look por defecto femenino'),
('facebook_url', 'https://facebook.com/habbup', 'text', 'social', 'Facebook URL'),
('twitter_url', 'https://twitter.com/habbup', 'text', 'social', 'Twitter URL'),
('discord_url', 'https://discord.gg/habbup', 'text', 'social', 'Discord URL'),
('swf_folder', '/swf/', 'text', 'client', 'Carpeta SWF'),
('external_variables', '/swf/gamedata/external_variables.txt', 'text', 'client', 'External variables'),
('external_texts', '/swf/gamedata/external_flash_texts.txt', 'text', 'client', 'External texts'),
('productdata', '/swf/gamedata/productdata.txt', 'text', 'client', 'Product data'),
('furnidata', '/swf/gamedata/furnidata.xml', 'text', 'client', 'Furni data'),
('client_url', 'http://localhost:3000/client', 'text', 'client', 'Client URL'),
('emulator_host', '127.0.0.1', 'text', 'emulator', 'Emulator host'),
('emulator_port', '30000', 'number', 'emulator', 'Emulator port'),
('emulator_type', 'arcturus', 'text', 'emulator', 'Tipo de emulador (arcturus/plus)'),
('recaptcha_enabled', '0', 'boolean', 'security', 'reCAPTCHA habilitado'),
('recaptcha_site_key', '', 'text', 'security', 'reCAPTCHA site key'),
('recaptcha_secret_key', '', 'text', 'security', 'reCAPTCHA secret key'),
('smtp_enabled', '0', 'boolean', 'email', 'SMTP habilitado'),
('smtp_host', 'smtp.gmail.com', 'text', 'email', 'SMTP host'),
('smtp_port', '587', 'number', 'email', 'SMTP port'),
('smtp_user', '', 'text', 'email', 'SMTP usuario'),
('smtp_password', '', 'text', 'email', 'SMTP contraseña'),
('smtp_from', 'noreply@habbup.com', 'text', 'email', 'Email remitente');

-- CMS Articles Table (News/Blog)
CREATE TABLE `cms_articles` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `content` longtext NOT NULL,
  `image` varchar(255) DEFAULT NULL,
  `author_id` int(11) NOT NULL,
  `category` varchar(50) NOT NULL DEFAULT 'news',
  `status` enum('draft','published','archived') NOT NULL DEFAULT 'published',
  `views` int(11) NOT NULL DEFAULT '0',
  `likes` int(11) NOT NULL DEFAULT '0',
  `featured` enum('0','1') NOT NULL DEFAULT '0',
  `allow_comments` enum('0','1') NOT NULL DEFAULT '1',
  `published_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  KEY `author_id` (`author_id`),
  KEY `status` (`status`),
  KEY `category` (`category`),
  KEY `featured` (`featured`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert welcome article
INSERT INTO `cms_articles` (`title`, `slug`, `description`, `content`, `image`, `author_id`, `category`, `status`, `featured`, `published_at`) VALUES
('¡Bienvenido a HabbUP!', 'bienvenido-a-habbup', 'Descubre todo lo que HabbUP tiene para ofrecerte', '<h2>¡Bienvenido a HabbUP!</h2>\n<p>Nos complace darte la bienvenida a <strong>HabbUP</strong>, el hotel retro de Habbo más emocionante y moderno de 2026.</p>\n\n<h3>¿Qué hace especial a HabbUP?</h3>\n<ul>\n<li>🎮 <strong>Juegos exclusivos</strong> y eventos semanales</li>\n<li>🏆 <strong>Sistema de rangos</strong> y recompensas</li>\n<li>👥 <strong>Comunidad activa</strong> 24/7</li>\n<li>🛡️ <strong>Staff profesional</strong> y comprometido</li>\n<li>🎨 <strong>Raros únicos</strong> y mobis personalizados</li>\n</ul>\n\n<h3>Comienza tu aventura</h3>\n<p>Registra tu cuenta, personaliza tu avatar y únete a miles de usuarios que ya forman parte de nuestra comunidad. ¡Te esperamos dentro del hotel!</p>\n\n<p><strong>El equipo de HabbUP</strong></p>', '/assets/images/articles/welcome.png', 1, 'news', 'published', '1', NOW());

-- CMS Pages Table (Static pages)
CREATE TABLE `cms_pages` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `content` longtext NOT NULL,
  `meta_description` varchar(255) DEFAULT NULL,
  `meta_keywords` varchar(255) DEFAULT NULL,
  `status` enum('draft','published') NOT NULL DEFAULT 'published',
  `order` int(11) NOT NULL DEFAULT '0',
  `show_in_footer` enum('0','1') NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default pages
INSERT INTO `cms_pages` (`title`, `slug`, `content`, `meta_description`, `show_in_footer`, `order`) VALUES
('Reglas del Hotel', 'reglas', '<h1>Reglas de HabbUP</h1>\n\n<h2>Normas Generales</h2>\n<ol>\n<li><strong>Respeto:</strong> Trata a todos los usuarios con respeto. No se tolerará el acoso, discriminación o bullying.</li>\n<li><strong>Lenguaje apropiado:</strong> Mantén un lenguaje adecuado en salas públicas. Evita insultos, spam y contenido ofensivo.</li>\n<li><strong>No scam:</strong> Está prohibido estafar, engañar o robar a otros usuarios.</li>\n<li><strong>No publicidad:</strong> No se permite promocionar otros hoteles retro.</li>\n<li><strong>Cuenta personal:</strong> No compartas tu cuenta ni uses cuentas de otros usuarios.</li>\n</ol>\n\n<h2>Normas de Salas</h2>\n<ol>\n<li>Respeta al dueño de la sala y sus reglas específicas.</li>\n<li>No hagas flood ni spam en las salas.</li>\n<li>No bloquees la entrada ni el paso en salas públicas.</li>\n</ol>\n\n<h2>Consecuencias</h2>\n<p>El incumplimiento de estas reglas puede resultar en:</p>\n<ul>\n<li>⚠️ Advertencia verbal</li>\n<li>🔇 Muteo temporal</li>\n<li>🚫 Baneo temporal</li>\n<li>⛔ Baneo permanente</li>\n</ul>\n\n<p><em>El staff de HabbUP se reserva el derecho de tomar acciones según su criterio.</em></p>', 'Conoce las reglas y normas de conducta en HabbUP', '1', 1),
('Términos de Servicio', 'terminos', '<h1>Términos de Servicio</h1>\n\n<h2>Aceptación de términos</h2>\n<p>Al acceder y usar HabbUP, aceptas estar sujeto a estos términos de servicio y todas las leyes aplicables.</p>\n\n<h2>Uso del servicio</h2>\n<p>HabbUP es un juego de rol social gratuito. Nos reservamos el derecho de modificar o discontinuar el servicio en cualquier momento.</p>\n\n<h2>Cuenta de usuario</h2>\n<ul>\n<li>Debes tener al menos 13 años para registrarte.</li>\n<li>Eres responsable de mantener la seguridad de tu cuenta.</li>\n<li>No puedes vender, transferir o compartir tu cuenta.</li>\n</ul>\n\n<h2>Contenido del usuario</h2>\n<p>Eres responsable del contenido que publicas. No publiques contenido ilegal, ofensivo o que viole derechos de autor.</p>\n\n<h2>Moneda virtual</h2>\n<p>Los créditos, duckets y diamantes son virtuales y no tienen valor monetario real. No son reembolsables.</p>\n\n<h2>Modificaciones</h2>\n<p>Nos reservamos el derecho de modificar estos términos en cualquier momento.</p>', 'Términos y condiciones de uso de HabbUP', '1', 2),
('Política de Privacidad', 'privacidad', '<h1>Política de Privacidad</h1>\n\n<h2>Información que recopilamos</h2>\n<ul>\n<li>Información de cuenta: nombre de usuario, email, fecha de nacimiento</li>\n<li>Información técnica: dirección IP, navegador, dispositivo</li>\n<li>Información de actividad: acciones en el juego, logs de chat (cuando sea necesario para moderación)</li>\n</ul>\n\n<h2>Cómo usamos la información</h2>\n<ul>\n<li>Proporcionar y mantener el servicio</li>\n<li>Mejorar la experiencia del usuario</li>\n<li>Comunicarnos contigo sobre actualizaciones</li>\n<li>Proteger contra fraude y abuso</li>\n</ul>\n\n<h2>Compartir información</h2>\n<p>No vendemos ni compartimos tu información personal con terceros, excepto cuando sea necesario para operar el servicio o cumplir con la ley.</p>\n\n<h2>Seguridad</h2>\n<p>Implementamos medidas de seguridad para proteger tu información, pero ningún sistema es 100% seguro.</p>\n\n<h2>Cookies</h2>\n<p>Usamos cookies para mejorar tu experiencia y mantener tu sesión activa.</p>\n\n<h2>Tus derechos</h2>\n<p>Puedes solicitar acceso, corrección o eliminación de tus datos personales contactando al staff.</p>', 'Política de privacidad y protección de datos de HabbUP', '1', 3),
('Staff', 'staff', '<h1>Equipo de HabbUP</h1>\n\n<p>Nuestro equipo trabaja 24/7 para brindarte la mejor experiencia en HabbUP.</p>\n\n<h2>👑 Fundadores</h2>\n<p>Los creadores y líderes de HabbUP.</p>\n\n<h2>👨‍💼 Managers</h2>\n<p>Gestionan las operaciones diarias del hotel y lideran al staff.</p>\n\n<h2>🛡️ Administradores</h2>\n<p>Supervisan la seguridad, moderación y desarrollo del hotel.</p>\n\n<h2>⚖️ Moderadores</h2>\n<p>Mantienen el orden y ayudan a los usuarios con problemas.</p>\n\n<h2>💡 Helpers</h2>\n<p>Asisten a nuevos usuarios y responden preguntas.</p>\n\n<h2>¿Quieres ser parte del Staff?</h2>\n<p>Mantente atento a nuestras convocatorias en las noticias oficiales.</p>', 'Conoce al equipo de staff de HabbUP', '1', 4);

-- CMS Badges Table
CREATE TABLE `cms_badges` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `code` varchar(50) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text,
  `image` varchar(255) DEFAULT NULL,
  `category` varchar(50) DEFAULT 'event',
  `active` enum('0','1') NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CMS Logs Table
CREATE TABLE `cms_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL,
  `action` varchar(100) NOT NULL,
  `description` text,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` varchar(255) DEFAULT NULL,
  `severity` enum('info','warning','error','critical') NOT NULL DEFAULT 'info',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `action` (`action`),
  KEY `created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- VIEWS FOR COMPATIBILITY
-- ============================================

-- View for online users count
CREATE OR REPLACE VIEW `view_online_count` AS
SELECT COUNT(*) as count FROM `users` WHERE `online` = '1';

-- View for latest articles
CREATE OR REPLACE VIEW `view_latest_articles` AS
SELECT * FROM `cms_articles` WHERE `status` = 'published' ORDER BY `published_at` DESC LIMIT 10;

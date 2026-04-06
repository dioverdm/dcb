# 🏨 HabbUP CMS - Hotel Retro de Habbo 2026

CMS moderno y completo para hoteles retro de Habbo, compatible con **Arcturus Morningstar** y **PLUS Emulator**.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Características

### 🎮 Frontend (React)
- ✅ Diseño moderno 2026 estilo Habbo con CSS puro
- ✅ Sistema de autenticación completo
- ✅ Noticias y artículos con editor
- ✅ Rankings y comunidad
- ✅ Panel de usuario
- ✅ Panel de administración completo
- ✅ Responsive y optimizado para móviles
- ✅ Integración con cliente Habbo

### ⚙️ Backend (Node.js + Express)
- ✅ API RESTful completa
- ✅ Autenticación JWT
- ✅ Sistema de rangos y permisos
- ✅ CRUD de artículos, páginas y usuarios
- ✅ Sistema de baneos (IP, usuario, máquina)
- ✅ Logs de actividad
- ✅ Estadísticas en tiempo real
- ✅ Compatible con Arcturus Morningstar
- ✅ Compatible con PLUS Emulator

### 🗄️ Base de Datos (MySQL/MariaDB)
- ✅ Schema completo y optimizado
- ✅ Tablas compatibles con emuladores
- ✅ Sistema de configuraciones
- ✅ Datos precargados de HabbUP
- ✅ Motto predeterminado: "¡Amo HabbUP!"

## 📋 Requisitos

- **Node.js** 18+ 
- **MySQL** 5.7+ o **MariaDB** 10.3+
- **NPM** o **Yarn**

## 🚀 Instalación

### 1️⃣ Base de Datos

```bash
# Crear base de datos
mysql -u root -p

CREATE DATABASE habbup CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
exit;

# Importar schema
mysql -u root -p habbup < database/schema.sql
```

### 2️⃣ Backend (API)

```bash
cd api

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
nano .env  # Editar configuración

# Iniciar servidor
npm start

# Modo desarrollo (con nodemon)
npm run dev
```

La API estará disponible en `http://localhost:5000`

### 3️⃣ Frontend (Cliente)

```bash
cd client

# Instalar dependencias
npm install

# Iniciar en desarrollo
npm run dev

# Compilar para producción
npm run build
```

El cliente estará disponible en `http://localhost:3000`

## ⚙️ Configuración

### Variables de Entorno (API)

Edita el archivo `api/.env`:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_contraseña
DB_NAME=habbup

# JWT
JWT_SECRET=cambia_este_secreto_en_produccion

# Emulator
EMULATOR_TYPE=arcturus  # o "plus"
EMULATOR_HOST=127.0.0.1
EMULATOR_PORT=30000
```

### Configuración del Hotel

Una vez instalado, accede al panel de administración:

1. Registra un usuario
2. En la base de datos, actualiza su rango a 7 (Fundador):
   ```sql
   UPDATE users SET rank = 7 WHERE username = 'tu_usuario';
   ```
3. Accede a `/admin` con tu cuenta
4. Configura el hotel desde el panel

## 📁 Estructura del Proyecto

```
habbup-cms/
├── api/                    # Backend Node.js
│   ├── config/            # Configuraciones
│   ├── controllers/       # Controladores
│   ├── middleware/        # Middlewares
│   ├── routes/            # Rutas API
│   ├── .env.example       # Ejemplo variables de entorno
│   ├── package.json
│   └── server.js          # Servidor principal
│
├── client/                # Frontend React
│   ├── public/           # Archivos públicos
│   ├── src/
│   │   ├── components/   # Componentes React
│   │   ├── contexts/     # Contextos (Auth, etc)
│   │   ├── pages/        # Páginas
│   │   ├── styles/       # CSS
│   │   ├── utils/        # Utilidades (API, etc)
│   │   ├── App.jsx       # App principal
│   │   └── main.jsx      # Entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── database/              # Base de datos
│   └── schema.sql        # Schema SQL completo
│
└── README.md             # Este archivo
```

## 🎯 Uso

### Crear un Usuario Administrador

```sql
-- Opción 1: Actualizar usuario existente
UPDATE users SET rank = 7 WHERE username = 'tu_usuario';

-- Opción 2: Crear desde cero (cambiar datos)
INSERT INTO users (username, password, mail, rank, motto, account_created)
VALUES ('admin', '$2b$10$...', 'admin@habbup.com', 7, '¡Soy el fundador!', UNIX_TIMESTAMP());
```

### Crear un Artículo

Desde el panel admin (`/admin`) o mediante la API:

```javascript
POST /api/articles
Authorization: Bearer {token}

{
  "title": "¡Bienvenidos!",
  "description": "Descripción corta",
  "content": "<p>Contenido HTML</p>",
  "category": "news",
  "featured": true
}
```

### Banear un Usuario

```javascript
POST /api/admin/bans
Authorization: Bearer {token}

{
  "userId": 123,
  "reason": "Infracción de reglas",
  "duration": 24,  // horas
  "type": "user"   // user, ip, machine
}
```

## 🛡️ Seguridad

- ✅ Contraseñas hasheadas con bcrypt
- ✅ Autenticación JWT
- ✅ Rate limiting
- ✅ Helmet.js para headers de seguridad
- ✅ Validación de inputs
- ✅ Protección contra SQL injection
- ✅ CORS configurado

## 🌐 Compatibilidad con Emuladores

### Arcturus Morningstar

Compatible por defecto. Asegúrate de que:
- La tabla `users` tenga los campos necesarios
- El puerto del emulador esté configurado en `.env`

### PLUS Emulator

Compatible con ajustes menores:
- Verifica los nombres de campos en la tabla `users`
- Ajusta el `EMULATOR_TYPE` a `plus` en `.env`

## 📝 Changelog

### v1.0.0 (2026-04-06)
- ✅ Lanzamiento inicial
- ✅ Sistema completo de autenticación
- ✅ Panel de administración
- ✅ CRUD de artículos y páginas
- ✅ Sistema de rankings
- ✅ Compatible con Arcturus y PLUS

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver `LICENSE` para más información.

## 👥 Créditos

Desarrollado para **HabbUP** - El mejor hotel retro de Habbo 2026

## 📞 Soporte

- **Documentación**: Lee este README completo
- **Issues**: Reporta bugs en GitHub Issues
- **Discord**: Únete a nuestra comunidad

---

**¡Disfruta construyendo tu hotel con HabbUP CMS! 🎮🏨**

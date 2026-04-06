# 🚀 Guía de Instalación Rápida - HabbUP CMS

## Paso 1: Requisitos Previos

Asegúrate de tener instalado:
- Node.js 18 o superior
- MySQL 5.7+ o MariaDB 10.3+
- NPM o Yarn

## Paso 2: Base de Datos

```bash
# Conectar a MySQL
mysql -u root -p

# Crear base de datos
CREATE DATABASE habbup CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Usar la base de datos
USE habbup;

# Salir
exit;

# Importar el schema
mysql -u root -p habbup < database/schema.sql
```

## Paso 3: Configurar Backend

```bash
# Ir a la carpeta api
cd api

# Instalar dependencias
npm install

# Copiar archivo de configuración
cp .env.example .env

# Editar .env con tus datos
nano .env
```

**Configuración mínima en .env:**
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_contraseña_mysql
DB_NAME=habbup
JWT_SECRET=cambia_este_secreto_por_uno_aleatorio
```

## Paso 4: Configurar Frontend

```bash
# Ir a la carpeta client
cd ../client

# Instalar dependencias
npm install
```

## Paso 5: Iniciar el Sistema

### Terminal 1 - Backend:
```bash
cd api
npm start
```

### Terminal 2 - Frontend:
```bash
cd client
npm run dev
```

## Paso 6: Crear Usuario Administrador

```bash
# Conectar a MySQL
mysql -u root -p habbup

# Registra un usuario desde la web primero, luego:
UPDATE users SET rank = 7 WHERE username = 'tu_usuario';

# Salir
exit;
```

## ✅ Verificación

1. Backend: http://localhost:5000/api/health
2. Frontend: http://localhost:3000
3. Admin: http://localhost:3000/admin

## 🎯 Primer Login

1. Ve a http://localhost:3000/register
2. Crea tu cuenta
3. Actualiza el rango en MySQL (ver Paso 6)
4. Inicia sesión en http://localhost:3000/login
5. Accede al panel admin en http://localhost:3000/admin

## 📝 Configurar el Hotel

Desde el panel admin puedes configurar:
- Nombre del hotel
- Logo y metadata
- Créditos/duckets iniciales
- URLs del cliente
- Mantenimiento
- Y mucho más...

## ⚠️ Solución de Problemas

### Error de conexión a base de datos
- Verifica que MySQL esté corriendo
- Verifica credenciales en .env
- Verifica que la base de datos existe

### Puerto en uso
- Cambia PORT en api/.env
- O detén el proceso que use el puerto

### Error de módulos
```bash
rm -rf node_modules package-lock.json
npm install
```

## 🆘 Ayuda

Si tienes problemas, revisa:
1. README.md - Documentación completa
2. CHANGELOG.md - Características disponibles
3. Logs de consola del backend/frontend

¡Listo! Tu CMS de HabbUP está funcionando 🎉

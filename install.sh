#!/bin/bash

echo "╔═══════════════════════════════════════════╗"
echo "║     HabbUP CMS - Instalación Rápida       ║"
echo "╚═══════════════════════════════════════════╝"
echo ""

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js no está instalado${NC}"
    echo "Por favor instala Node.js 18+ desde https://nodejs.org/"
    exit 1
fi

echo -e "${GREEN}✓ Node.js detectado: $(node -v)${NC}"

# Verificar MySQL
if ! command -v mysql &> /dev/null; then
    echo -e "${YELLOW}⚠ MySQL no detectado${NC}"
    echo "Asegúrate de tener MySQL o MariaDB instalado"
fi

# Instalar dependencias del backend
echo ""
echo "📦 Instalando dependencias del backend..."
cd api && npm install

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Backend instalado${NC}"
else
    echo -e "${RED}❌ Error instalando backend${NC}"
    exit 1
fi

# Crear .env si no existe
if [ ! -f .env ]; then
    cp .env.example .env
    echo -e "${YELLOW}⚠ Archivo .env creado. ¡Configúralo antes de iniciar!${NC}"
fi

# Instalar dependencias del frontend
echo ""
echo "📦 Instalando dependencias del frontend..."
cd ../client && npm install

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Frontend instalado${NC}"
else
    echo -e "${RED}❌ Error instalando frontend${NC}"
    exit 1
fi

echo ""
echo "╔═══════════════════════════════════════════╗"
echo "║          ✅ Instalación Completa          ║"
echo "╚═══════════════════════════════════════════╝"
echo ""
echo "Próximos pasos:"
echo "1. Configura la base de datos:"
echo "   mysql -u root -p < database/schema.sql"
echo ""
echo "2. Configura el archivo api/.env"
echo ""
echo "3. Inicia el backend:"
echo "   cd api && npm start"
echo ""
echo "4. Inicia el frontend (en otra terminal):"
echo "   cd client && npm run dev"
echo ""
echo "5. Accede a http://localhost:3000"
echo ""
echo "Ver INSTALL.md para más detalles"

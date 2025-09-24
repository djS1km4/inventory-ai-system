# 🤖 Sistema de Inventario con IA

**Sistema de gestión de inventario moderno con análisis inteligente y predicciones de demanda**

![Inventory AI System](https://img.shields.io/badge/Status-Demo%20Ready-brightgreen)
![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-blue)
![Backend](https://img.shields.io/badge/Backend-FastAPI%20%2B%20Python-green)
![Database](https://img.shields.io/badge/Database-SQLite-orange)
![AI](https://img.shields.io/badge/AI-Demand%20Forecasting-purple)

## 🌟 Características Principales

### 🔐 **Gestión de Usuarios y Autenticación**
- Sistema de autenticación JWT seguro
- Roles de usuario (Admin/Usuario regular)
- Gestión completa de usuarios para administradores
- Registro y login con validación

### 📊 **Dashboard Inteligente**
- Métricas en tiempo real
- Gráficos interactivos con Chart.js
- Análisis de tendencias
- Indicadores de rendimiento (KPIs)

### 📦 **Gestión de Inventario**
- CRUD completo de productos
- Control de stock por ubicaciones
- Movimientos de inventario
- Alertas de stock bajo

### 🏢 **Gestión de Ubicaciones**
- Múltiples ubicaciones/almacenes
- Transferencias entre ubicaciones
- Seguimiento por ubicación

### 🔔 **Sistema de Notificaciones**
- Notificaciones en tiempo real
- Alertas automáticas
- Centro de notificaciones integrado

### ⚙️ **Configuración Avanzada**
- Tema claro/oscuro
- Configuración de perfil
- Gestión de preferencias

## 🚀 Instalación Rápida

### Opción 1: Script Automático (Recomendado)

**Windows:**
```bash
setup.bat
```

**Linux/macOS:**
```bash
chmod +x setup.sh
./setup.sh
```

### Opción 2: Instalación Manual

#### Prerrequisitos
- **Node.js** (v18 o superior)
- **Python** (v3.8 o superior)
- **Git**

#### 1. Clonar el Repositorio
```bash
git clone https://github.com/djs1km4/inventory-ai-system.git
cd inventory-ai-system
```

#### 2. Configurar Backend
```bash
cd backend

# Crear entorno virtual
python -m venv venv

# Activar entorno virtual
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno
cp .env.example .env

# Inicializar base de datos
python -m alembic upgrade head

# Cargar datos de demostración (RECOMENDADO para demo)
python demo_data.py

# O usar datos básicos
python seed_data.py

# Iniciar servidor
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

#### 3. Configurar Frontend
```bash
cd ../frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

### 🎯 Datos de Demostración

Para una experiencia completa de demostración, ejecuta:
```bash
cd backend
python demo_data.py
```

Esto creará:
- **12 productos premium** (MacBook Pro, iPhone 15, PlayStation 5, etc.)
- **4 ubicaciones** (Almacén Principal, Tienda Centro, Sucursal Norte, Almacén Medellín)
- **Inventario realista** distribuido en todas las ubicaciones
- **Movimientos de inventario** históricos
- **Notificaciones** de ejemplo

### 4. Acceder a la Aplicación
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Documentación API**: http://localhost:8000/docs

## 👤 Credenciales de Demo

### Usuario Administrador
- **Email**: admin@decorativa.com
- **Password**: admin123

### Usuario Regular
- **Email**: user@decorativa.com
- **Password**: user123

## 🛠️ Tecnologías Utilizadas

### Frontend
- **React 18** con TypeScript
- **Vite** para desarrollo rápido
- **Tailwind CSS** para estilos
- **Zustand** para gestión de estado
- **React Hook Form** para formularios
- **Chart.js** para gráficos
- **Lucide React** para iconos
- **Axios** para peticiones HTTP

### Backend
- **FastAPI** framework moderno de Python
- **SQLAlchemy** ORM
- **Pydantic** para validación de datos
- **JWT** para autenticación
- **SQLite** base de datos
- **Uvicorn** servidor ASGI

## 📁 Estructura del Proyecto

```
decorativa/
├── backend/
│   ├── app/
│   │   ├── api/          # Endpoints de la API
│   │   ├── core/         # Configuración y seguridad
│   │   ├── models/       # Modelos de base de datos
│   │   ├── schemas/      # Esquemas Pydantic
│   │   └── services/     # Lógica de negocio
│   ├── .env.example      # Variables de entorno
│   └── requirements.txt  # Dependencias Python
├── frontend/
│   ├── src/
│   │   ├── components/   # Componentes React
│   │   ├── pages/        # Páginas principales
│   │   ├── services/     # Servicios API
│   │   ├── stores/       # Gestión de estado
│   │   └── types/        # Tipos TypeScript
│   └── package.json      # Dependencias Node.js
└── README.md
```

## 🎯 Funcionalidades para Demo

### 1. **Login y Autenticación**
- Prueba con las credenciales de demo
- Cambio entre usuarios admin y regular

### 2. **Dashboard Principal**
- Visualización de métricas
- Gráficos interactivos
- Datos en tiempo real

### 3. **Gestión de Productos**
- Crear, editar y eliminar productos
- Búsqueda y filtrado
- Control de stock

### 4. **Gestión de Usuarios** (Solo Admin)
- Crear nuevos usuarios
- Asignar roles
- Gestión completa

### 5. **Sistema de Notificaciones**
- Notificaciones automáticas
- Centro de notificaciones
- Alertas en tiempo real

## 🔧 Scripts Disponibles

### Backend
```bash
# Iniciar servidor de desarrollo
uvicorn app.main:app --reload

# Ejecutar migraciones
alembic upgrade head

# Crear datos de prueba
python seed_data.py
```

### Frontend
```bash
# Desarrollo
npm run dev

# Construcción para producción
npm run build

# Vista previa de producción
npm run preview

# Linting
npm run lint
```

## 🌐 Despliegue

### Variables de Entorno Importantes
```env
# Backend (.env)
SECRET_KEY=tu-clave-secreta-super-segura
DATABASE_URL=sqlite:///./inventory.db
CORS_ORIGINS=http://localhost:3000

# Frontend (opcional)
VITE_API_URL=http://localhost:8000
```

## 📝 Notas para Reclutadores

Esta aplicación demuestra:

- **Arquitectura Full-Stack** moderna y escalable
- **Mejores prácticas** de desarrollo
- **Código limpio** y bien documentado
- **Seguridad** implementada correctamente
- **UI/UX** moderna y responsiva
- **Gestión de estado** eficiente
- **API RESTful** bien diseñada

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

## 📞 Contacto

**Desarrollador**: djs1km4
- **GitHub**: [djs1km4](https://github.com/djs1km4)
- **Proyecto**: [inventory-ai-system](https://github.com/djs1km4/inventory-ai-system)

---

⭐ **¡Dale una estrella si te gusta el proyecto!** ⭐
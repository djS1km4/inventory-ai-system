# 🎨 Decorativa - Guía de Demostración

## 📋 Resumen Ejecutivo

**Decorativa** es un sistema moderno de gestión de inventario desarrollado con tecnologías de vanguardia, diseñado para empresas que buscan optimizar sus operaciones de inventario con una interfaz elegante y funcionalidades avanzadas.

## 🎯 Funcionalidades Principales

### 1. 🔐 Sistema de Autenticación
- **Login seguro** con JWT tokens
- **Roles de usuario** (Administrador, Vendedor, Visualizador)
- **Sesiones persistentes** y logout seguro
- **Credenciales de demo:**
  - Admin: `admin@decorativa.com` / `admin123`
  - Usuario: `user@decorativa.com` / `user123`

### 2. 📊 Dashboard Inteligente
- **Métricas en tiempo real** del inventario
- **Gráficos interactivos** de ventas y stock
- **Alertas automáticas** de stock bajo
- **Resumen financiero** con valores totales
- **Notificaciones** importantes del sistema

### 3. 📦 Gestión de Productos
- **Catálogo completo** con productos premium (iPhone, MacBook, PlayStation, etc.)
- **Información detallada** (SKU, categoría, proveedor, precios)
- **Gestión de stock** mínimo y máximo
- **Puntos de reorden** automáticos
- **Búsqueda y filtrado** avanzado

### 4. 📍 Gestión de Ubicaciones
- **Múltiples ubicaciones** (Almacenes, Tiendas, Sucursales)
- **Distribución geográfica** (Bogotá, Medellín)
- **Stock por ubicación** en tiempo real
- **Transferencias** entre ubicaciones
- **Gestión centralizada** de inventario

### 5. 📈 Movimientos de Inventario
- **Historial completo** de movimientos
- **Tipos de movimiento** (Entrada, Salida, Ajuste, Transferencia)
- **Trazabilidad total** con referencias y notas
- **Reportes detallados** por fecha y ubicación
- **Costos y valores** asociados

### 6. 🔔 Sistema de Notificaciones
- **Alertas automáticas** de stock bajo
- **Notificaciones** de reorden necesario
- **Confirmaciones** de operaciones importantes
- **Estado de lectura** y gestión de notificaciones
- **Tipos diferenciados** (Info, Warning, Success, Error)

### 7. 📱 Diseño Responsivo
- **Interfaz moderna** con Tailwind CSS
- **Tipografía Poppins** para mejor legibilidad
- **Tema oscuro/claro** adaptable
- **Navegación intuitiva** con sidebar colapsible
- **Optimizado** para desktop y móvil

## 🛠️ Stack Tecnológico

### Backend
- **FastAPI** - Framework web moderno y rápido
- **SQLAlchemy** - ORM para base de datos
- **PostgreSQL/SQLite** - Base de datos relacional
- **JWT** - Autenticación segura
- **Alembic** - Migraciones de base de datos
- **Pydantic** - Validación de datos

### Frontend
- **React 18** - Biblioteca de UI moderna
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Framework de estilos
- **React Router** - Navegación SPA
- **Axios** - Cliente HTTP
- **Recharts** - Gráficos interactivos

### DevOps & Herramientas
- **Vite** - Build tool rápido
- **ESLint** - Linting de código
- **Git** - Control de versiones
- **Scripts automatizados** - Setup y deployment

## 🎬 Flujo de Demostración Recomendado

### 1. Inicio (2 minutos)
1. **Mostrar el login** con credenciales de demo
2. **Explicar la arquitectura** (Frontend React + Backend FastAPI)
3. **Destacar el diseño moderno** con Poppins y Tailwind

### 2. Dashboard (3 minutos)
1. **Métricas principales** - Total de productos, ubicaciones, valor del inventario
2. **Gráficos interactivos** - Mostrar datos en tiempo real
3. **Notificaciones** - Explicar el sistema de alertas automáticas
4. **Navegación** - Demostrar la sidebar responsiva

### 3. Gestión de Productos (4 minutos)
1. **Catálogo premium** - Mostrar productos como iPhone 15, MacBook Pro, PlayStation 5
2. **Detalles completos** - SKU, categorías, precios, proveedores
3. **Búsqueda y filtros** - Demostrar funcionalidad de búsqueda
4. **Stock por ubicación** - Mostrar distribución geográfica

### 4. Inventario y Movimientos (3 minutos)
1. **Historial de movimientos** - Mostrar trazabilidad completa
2. **Tipos de operaciones** - Entradas, salidas, ajustes, transferencias
3. **Reportes detallados** - Filtros por fecha y ubicación
4. **Valores y costos** - Mostrar cálculos automáticos

### 5. Funcionalidades Avanzadas (3 minutos)
1. **Gestión de ubicaciones** - Múltiples almacenes y tiendas
2. **Sistema de alertas** - Stock bajo y reorden automático
3. **Roles de usuario** - Diferentes niveles de acceso
4. **Responsividad** - Mostrar en diferentes tamaños de pantalla

## 💡 Puntos Clave para Destacar

### Técnicos
- **Arquitectura moderna** con separación frontend/backend
- **API RESTful** bien documentada con FastAPI
- **Base de datos relacional** con migraciones automáticas
- **Autenticación JWT** segura
- **Código TypeScript** tipado y mantenible
- **Diseño responsivo** con Tailwind CSS

### Funcionales
- **Gestión completa** de inventario multi-ubicación
- **Trazabilidad total** de movimientos
- **Alertas automáticas** y notificaciones
- **Interfaz intuitiva** y moderna
- **Datos realistas** para demostración
- **Escalabilidad** para empresas en crecimiento

### Diferenciadores
- **Diseño premium** con tipografía Poppins
- **Datos de demo realistas** (productos premium)
- **Setup automatizado** con scripts
- **Documentación completa** para desarrolladores
- **Código limpio** y bien estructurado
- **Preparado para producción**

## 🚀 Preparación para Demo

### Antes de la Demostración
1. **Ejecutar datos de demo:** `python demo_data.py`
2. **Verificar servidores:** Frontend (3000) y Backend (8000)
3. **Probar credenciales:** admin@decorativa.com / admin123
4. **Revisar notificaciones** y alertas de stock
5. **Preparar navegador** en pantalla completa

### Durante la Demostración
1. **Comenzar con el login** y explicar la seguridad
2. **Mostrar el dashboard** con métricas en tiempo real
3. **Navegar por productos** destacando la calidad de datos
4. **Demostrar movimientos** y trazabilidad
5. **Explicar la arquitectura** y tecnologías utilizadas
6. **Mostrar responsividad** en diferentes tamaños

### Preguntas Frecuentes
- **¿Qué tecnologías usaste?** React, TypeScript, FastAPI, PostgreSQL
- **¿Cuánto tiempo tomó desarrollar?** [Ajustar según tu experiencia]
- **¿Es escalable?** Sí, arquitectura modular y base de datos relacional
- **¿Tiene tests?** Preparado para testing con pytest y Jest
- **¿Se puede desplegar?** Sí, con Docker y scripts automatizados

## 📞 Contacto

**Desarrollador:** [Tu Nombre]  
**Email:** [tu-email@ejemplo.com]  
**LinkedIn:** [tu-perfil-linkedin]  
**GitHub:** [tu-usuario-github]

---

*Decorativa - Sistema de gestión de inventario moderno y elegante* 🎨
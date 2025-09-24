@echo off
echo ========================================
echo    🎨 DECORATIVA - SETUP AUTOMÁTICO
echo ========================================
echo.

:: Verificar si Node.js está instalado
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Error: Node.js no está instalado
    echo Por favor instala Node.js desde https://nodejs.org/
    pause
    exit /b 1
)

:: Verificar si Python está instalado
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Error: Python no está instalado
    echo Por favor instala Python desde https://python.org/
    pause
    exit /b 1
)

echo ✅ Prerrequisitos verificados
echo.

:: Configurar Backend
echo 🔧 Configurando Backend...
cd backend

:: Crear entorno virtual si no existe
if not exist "venv" (
    echo Creando entorno virtual...
    python -m venv venv
)

:: Activar entorno virtual
echo Activando entorno virtual...
call venv\Scripts\activate.bat

:: Instalar dependencias
echo Instalando dependencias de Python...
pip install -r requirements.txt

:: Configurar variables de entorno
if not exist ".env" (
    echo Configurando variables de entorno...
    copy .env.example .env
)

:: Inicializar base de datos
echo Inicializando base de datos...
python -m alembic upgrade head

echo.
echo ¿Deseas cargar datos de demostración completos? (Recomendado para demo)
echo [1] Sí - Datos de demostración completos (productos premium, inventario realista)
echo [2] No - Solo datos básicos
set /p demo_choice="Selecciona una opción (1 o 2): "

if "%demo_choice%"=="1" (
    echo Cargando datos de demostración completos...
    python demo_data.py
) else (
    echo Cargando datos básicos...
    python seed_data.py
)

:: Crear usuario de prueba
echo Creando usuarios de demo...
python create_test_user.py

echo ✅ Backend configurado correctamente
echo.

:: Configurar Frontend
echo 🎨 Configurando Frontend...
cd ..\frontend

:: Instalar dependencias
echo Instalando dependencias de Node.js...
npm install

echo ✅ Frontend configurado correctamente
echo.

:: Volver al directorio raíz
cd ..

echo ========================================
echo    🎉 ¡SETUP COMPLETADO!
echo ========================================
echo.
echo Para iniciar la aplicación:
echo.
echo 1. Backend (Terminal 1):
echo    cd backend
echo    venv\Scripts\activate
echo    uvicorn app.main:app --reload
echo.
echo 2. Frontend (Terminal 2):
echo    cd frontend
echo    npm run dev
echo.
echo 3. Acceder a:
echo    - Frontend: http://localhost:3000
echo    - Backend API: http://localhost:8000
echo    - Documentación: http://localhost:8000/docs
echo.
echo 4. Credenciales de demo:
echo    - Admin: admin@decorativa.com / admin123
echo    - Usuario: user@decorativa.com / user123
echo.
echo ¡Disfruta usando Decorativa! 🎨
echo.
pause
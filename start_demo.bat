@echo off
echo ===================================================
echo     AstraMind - Autonomous AI Decision Engine
echo             Demo Launch Sequence
echo ===================================================

echo [1/4] Starting Multi-Source Data Generator Streams...
start cmd /k "cd backend && call venv\Scripts\activate && python data_generator.py"

echo [2/4] Starting AI Live Streaming Evaluator Pipeline...
start cmd /k "cd backend && call venv\Scripts\activate && python main_windows.py"

echo [3/4] Starting API Server...
start cmd /k "cd backend && call venv\Scripts\activate && python server.py"

echo [4/4] Starting React Command Center UI...
start cmd /k "cd frontend && npm run dev"

echo.
echo All microservices have been launched in separate terminal windows!
echo Once the Vite server finishes starting, open your browser to:
echo http://localhost:5174/  (or the port shown in the frontend terminal)
echo.
pause

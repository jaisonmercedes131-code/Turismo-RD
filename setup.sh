#!/bin/bash

# Script de instalación y desarrollo para ViajaMundo
# Uso: bash setup.sh

echo "╔════════════════════════════════════════════╗"
echo "║     ViajaMundo - Setup Script              ║"
echo "║     Agencia de Turismo Profesional         ║"
echo "╚════════════════════════════════════════════╝"
echo ""

# Verificar Python
if command -v python3 &> /dev/null; then
    echo "✓ Python 3 encontrado"
    PYTHON="python3"
elif command -v python &> /dev/null; then
    echo "✓ Python encontrado"
    PYTHON="python"
else
    echo "✗ Python no está instalado"
    echo "  Descárgalo desde: https://www.python.org"
    exit 1
fi

# Verificar Node.js
if command -v node &> /dev/null; then
    echo "✓ Node.js encontrado"
    NODE_VERSION=$(node -v)
    echo "  Versión: $NODE_VERSION"
fi

echo ""
echo "Opciones:"
echo "1. Iniciar servidor de desarrollo (Python)"
echo "2. Iniciar servidor HTTP simple"
echo "3. Validar archivos"
echo "4. Limpiar cache"
echo "5. Salir"
echo ""
read -p "Selecciona una opción (1-5): " option

case $option in
    1)
        echo "▶ Iniciando servidor Python en http://localhost:8000"
        echo "  Presiona Ctrl+C para detener"
        echo ""
        $PYTHON -m http.server 8000
        ;;
    2)
        echo "▶ Iniciando servidor HTTP"
        if command -v php &> /dev/null; then
            echo "  Usando PHP - http://localhost:8000"
            php -S localhost:8000
        elif command -v npx &> /dev/null; then
            echo "  Usando Node.js http-server"
            npx http-server
        else
            echo "✗ No se encontró servidor disponible"
            exit 1
        fi
        ;;
    3)
        echo "▶ Validando archivos..."
        echo ""
        
        # Verificar archivos principales
        files=(
            "index.html"
            "css/styles.css"
            "js/main.js"
            "manifest.json"
            "README.md"
        )
        
        missing=0
        for file in "${files[@]}"; do
            if [ -f "$file" ]; then
                size=$(stat -f%z "$file" 2>/dev/null || stat -c%s "$file" 2>/dev/null)
                echo "✓ $file ($(($size / 1024))KB)"
            else
                echo "✗ $file - FALTA"
                missing=$((missing + 1))
            fi
        done
        
        echo ""
        if [ $missing -eq 0 ]; then
            echo "✓ Todos los archivos están presentes"
        else
            echo "✗ Faltan $missing archivos"
        fi
        ;;
    4)
        echo "▶ Limpiando cache..."
        # Limpiar archivo temporal
        rm -f .DS_Store
        rm -f Thumbs.db
        echo "✓ Cache limpio"
        ;;
    5)
        echo "Adiós!"
        exit 0
        ;;
    *)
        echo "Opción no válida"
        exit 1
        ;;
esac

echo ""
echo "✓ Completado"

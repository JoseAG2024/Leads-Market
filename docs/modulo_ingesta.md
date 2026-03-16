# Módulo de Ingesta y Clasificación (Baker Tool)

## 1. Introducción
El **Módulo de Ingesta** es una unidad satélite autónoma diseñada para el procesamiento masivo de leads (prospectos) desde archivos externos (XLSX, CSV). Su función principal es limpiar, normalizar y puntuar cada negocio mediante un algoritmo determinista antes de inyectarlos en el Core CRM.

## 2. Arquitectura Técnica
El módulo opera de forma independiente para no consumir recursos del servidor principal durante procesos pesados.

- **Tecnologías:** Python 3.12, FastAPI, SQLite, Pandas.
- **Base de Datos de Trabajo (`baker_work.db`):** Almacena temporalmente los leads durante el proceso de clasificación para liberar la memoria RAM.
- **Optimización de Memoria:** Diseñado para sistemas con recursos limitados (8GB RAM). Utiliza un sistema de *Streaming* y *Lazy Loading* para procesar archivos de gran tamaño sin saturar el sistema.

## 3. Algoritmo de Clasificación (Scoring)
A diferencia de procesos basados en IA, este módulo utiliza un **Algoritmo Determinista**. Esto garantiza que un mismo lead siempre obtendrá la misma puntuación bajo las mismas condiciones.

### Variables Evaluadas:
Los pesos son configurables desde la interfaz de ajustes:
- **Sitio Web:** Valor asignado por la presencia de una URL oficial.
- **Teléfono:** Valor por disponer de contacto directo.
- **Rating:** Puntos extra si la calificación es >= 4.5.
- **Reseñas:** Puntos extra si tiene más de 100 valoraciones.
- **Descripción:** Valor por riqueza de información comercial.
- **Dirección:** Valor por localización física completa.
- **Verificado:** Valor si el negocio está reclamado en Google Maps.

## 4. Manual de Usuario

### 4.1 Configuración Inicial
Antes de procesar datos, haga clic en el icono de **Ajustes** (engranaje):
1. **URL Servidor:** La dirección donde corre su Core CRM (ej: `http://localhost:5000`).
2. **API Key:** La clave de seguridad que autoriza al módulo a inyectar datos en la vitrina.
3. **Pesos del Algoritmo:** Ajuste cuántos puntos otorga cada característica según su estrategia comercial.

### 4.2 Flujo de Trabajo
1. **Selección:** Arrastre o seleccione su archivo Excel/CSV. El sistema contará automáticamente los leads válidos.
2. **Procesamiento:** Haga clic en "Iniciar Carga Masiva". Podrá ver en tiempo real cómo los leads aparecen en la tabla con su puntuación calculada.
3. **Reparto:** Una vez finalizado, el módulo enviará los datos automáticamente al CRM por goteo (lotes de 100) para asegurar la integridad de la transferencia.

## 5. Seguridad
- **Handshake de Seguridad:** Toda comunicación con el Core CRM requiere una cabecera `X-Factory-Key`.
- **Limpieza Automática:** Al iniciar un nuevo proceso, la base de datos temporal se vacía completamente para evitar duplicados o residuos de sesiones anteriores.

---
*Documentación actualizada: 14 de Enero, 2026*

import logging
import sys
import os
import sqlite3
import uuid
import pandas as pd
import json
import asyncio
from fastapi import FastAPI, UploadFile, File, Form, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from .engine import ProcessingEngine
from .mappers import BotasaurusMapper, GenericMapper
from .ai_horno import AIHorno
from .exportador import VitrinaExportador

# Configuración de logging profesional
class ColorFormatter(logging.Formatter):
    GREY, CYAN, YELLOW, RED, BOLD_RED = "\x1b[38;20m", "\x1b[36;20m", "\x1b[33;20m", "\x1b[31;20m", "\x1b[31;1m"
    RESET = "\x1b[0m"
    FORMAT = "[%(asctime)s] [%(levelname)s] [%(name)s]: %(message)s"
    FORMATS = {
        logging.DEBUG: GREY + FORMAT + RESET,
        logging.INFO: CYAN + FORMAT + RESET,
        logging.WARNING: YELLOW + FORMAT + RESET,
        logging.ERROR: RED + FORMAT + RESET,
        logging.CRITICAL: BOLD_RED + FORMAT + RESET
    }
    def format(self, record):
        log_fmt = self.FORMATS.get(record.levelno)
        formatter = logging.Formatter(log_fmt, datefmt="%Y-%m-%d %H:%M:%S")
        return formatter.format(record)

is_detailed = os.environ.get('DETAILED_LOG', '0') == '1'
logger = logging.getLogger('baker_tool')
logger.setLevel(logging.DEBUG if is_detailed else logging.INFO)
ch = logging.StreamHandler(sys.stdout)
ch.setFormatter(ColorFormatter())
if not logger.handlers:
    logger.addHandler(ch)

app = FastAPI(title="Baker Tool - Lead Processing Engine")

process_status = {}

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Directorio para archivos temporales
UPLOAD_DIR = "temp_uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

DB_PATH = "baker_work.db"
SETTINGS_PATH = "baker_tool/settings.json"

def load_settings():
    if os.path.exists(SETTINGS_PATH):
        with open(SETTINGS_PATH, "r") as f:
            return json.load(f)
    return {
        "core_url": "http://localhost:5000",
        "factory_api_key": "reparto-seguro-2026",
        "ai_mode": "api",
        "concurrency_limit": 3,
        "prompt_template": "Analiza el siguiente negocio y devuelve un JSON con: 1. score: (1-100), 2. resumen, 3. precio_sugerido. Datos: {data}"
    }

def save_settings(settings):
    with open(SETTINGS_PATH, "w") as f:
        json.dump(settings, f, indent=4)

def init_db():
    conn = sqlite3.connect(DB_PATH)
    # Tabla de leads de trabajo
    conn.execute("""
        CREATE TABLE IF NOT EXISTS working_leads (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            id_externo TEXT UNIQUE,
            data_raw TEXT,
            data_normalized TEXT,
            score INTEGER,
            batch_id TEXT,
            status TEXT,
            error_log TEXT
        )
    """)
    
    # Tabla de mapeadores personalizados
    conn.execute("""
        CREATE TABLE IF NOT EXISTS custom_mappers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT UNIQUE,
            mapeo_json TEXT
        )
    """)
    
    # Insertar Botasaurus como mapeador base si la tabla está vacía
    cursor = conn.cursor()
    cursor.execute("SELECT count(*) FROM custom_mappers")
    if cursor.fetchone()[0] == 0:
        botasaurus_default = {
            "name": "nombre",
            "phone": "telefono",
            "website": "sitio_web",
            "address": "direccion",
            "main_category": "categoria_principal",
            "rating": "calificacion",
            "reviews": "total_resenas",
            "latitude": "latitud",
            "longitude": "longitud",
            "description": "descripcion"
        }
        conn.execute("INSERT INTO custom_mappers (nombre, mapeo_json) VALUES (?, ?)", 
                     ("Botasaurus Standard", json.dumps(botasaurus_default)))
    
    conn.commit()
    conn.close()

init_db()

# Modelos Pydantic
class MapperUpdate(BaseModel):
    nombre: str
    mapeo_json: dict

@app.get("/mappers")
async def list_mappers():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    rows = cursor.execute("SELECT * FROM custom_mappers").fetchall()
    conn.close()
    return [dict(r) for r in rows]

@app.post("/mappers")
async def save_mapper(mapper: MapperUpdate):
    try:
        conn = sqlite3.connect(DB_PATH)
        conn.execute("INSERT OR REPLACE INTO custom_mappers (nombre, mapeo_json) VALUES (?, ?)", 
                     (mapper.nombre, json.dumps(mapper.mapeo_json)))
        conn.commit()
        conn.close()
        return {"status": "success"}
    except Exception as e:
        return {"error": str(e)}

@app.delete("/mappers/{mapper_id}")
async def delete_mapper(mapper_id: int):
    conn = sqlite3.connect(DB_PATH)
    conn.execute("DELETE FROM custom_mappers WHERE id = ?", (mapper_id,))
    conn.commit()
    conn.close()
    return {"status": "success"}

def flatten_keys(obj, prefix=''):
    """Genera una lista plana de claves usando notación de puntos."""
    keys = []
    if isinstance(obj, dict):
        for k, v in obj.items():
            full_key = f"{prefix}.{k}" if prefix else k
            if isinstance(v, dict):
                keys.extend(flatten_keys(v, full_key))
            else:
                keys.append(full_key)
    return keys

def read_file_to_df(file_path):
    """Lee archivos y normaliza celdas que contengan JSON."""
    data = []
    if file_path.endswith('.xlsx'):
        df = pd.read_excel(file_path)
        data = df.to_dict(orient='records')
    elif file_path.endswith('.csv'):
        df = pd.read_csv(file_path)
        data = df.to_dict(orient='records')
    elif file_path.endswith('.json'):
        with open(file_path, 'r') as f:
            raw_data = json.load(f)
            if isinstance(raw_data, dict):
                for val in raw_data.values():
                    if isinstance(val, list):
                        data = val
                        break
            else:
                data = raw_data if isinstance(raw_data, list) else [raw_data]
    
    # Intento de parsear strings JSON dentro de las celdas (común en Botasaurus)
    for record in data:
        for k, v in record.items():
            if isinstance(v, str) and (v.startswith('{') or v.startswith('[')):
                try:
                    record[k] = json.loads(v)
                except: pass
    return data

@app.post("/inspect")
async def inspect_file(file: UploadFile = File(...)):
    """Cuenta los leads y extrae cabeceras (incluyendo anidadas) para el Wizard."""
    batch_id = str(uuid.uuid4())
    file_path = os.path.join(UPLOAD_DIR, f"inspect_{batch_id}_{file.filename}")
    with open(file_path, "wb") as f:
        f.write(await file.read())
    
    try:
        data = read_file_to_df(file_path)
        count = len(data)
        
        # Extraer cabeceras inteligentes (con aplanado)
        headers = []
        if count > 0:
            headers = flatten_keys(data[0])
        
        os.remove(file_path)
        return {"total_leads": count, "headers": headers}
    except Exception as e:
        return {"error": str(e)}

async def run_baker_pipeline(batch_id: str, file_path: str, origin: str, variables: list, mapping_dict: dict):
    try:
        # 1. Lectura Optimizada
        import gc
        process_status[batch_id] = {
            "step": "Ingesta", 
            "progress": 0, 
            "message": "Cargando archivo...",
            "processed_leads": [],
            "total_leads": 0,
            "completed_count": 0
        }
        
        data = read_file_to_df(file_path)
        total = len(data)
        process_status[batch_id]["total_leads"] = total
        process_status[batch_id]["message"] = f"Normalizando {total} leads..."
        
        # 2. Normalización e Inserción Directa
        conn = sqlite3.connect(DB_PATH)
        
        for i, row in enumerate(data):
            # USAR EL NUEVO MAPPER UNIVERSAL
            lead = GenericMapper.map_row(row, mapping_dict)
            id_ext = lead.get('id_externo', str(uuid.uuid4()))
            conn.execute("INSERT OR REPLACE INTO working_leads (id_externo, data_raw, batch_id, status) VALUES (?, ?, ?, ?)",
                        (id_ext, json.dumps(lead), batch_id, 'pending'))
            
            # Hacer commit cada 100 para balancear velocidad/memoria
            if i % 100 == 0:
                conn.commit()
        
        conn.commit()
        conn.close()
        
        # LIBERACIÓN CRÍTICA DE RAM
        del data
        gc.collect()
        
        print(f"DEBUG: {total} leads guardados y RAM liberada.")

        # 4. Scoring Algorítmico (Sin IA - Proceso Determinista)
        from .logic import LeadScorer
        settings = load_settings() # Cargar ajustes para obtener pesos
        scorer = LeadScorer(weights=settings.get("scoring_weights"))
        
        process_status[batch_id]["step"] = "Clasificación"
        process_status[batch_id]["message"] = "Calculando puntuación comercial..."
        
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        rows = conn.execute("SELECT * FROM working_leads WHERE batch_id = ? AND status = 'pending'", (batch_id,)).fetchall()
        conn.close()

        total = len(rows)
        for i, r in enumerate(rows):
            lead_data = json.loads(r['data_raw'])
            score = scorer.calculate_score(lead_data)
            
            # Actualización visual instantánea
            visual_lead = {
                "nombre": lead_data.get('nombre', 'Desconocido'),
                "score": score,
                "resumen": "Lead verificado y puntuado"
            }
            
            # Actualizar DB y Status
            conn = sqlite3.connect(DB_PATH)
            conn.execute("UPDATE working_leads SET status = 'enriched', score = ?, data_normalized = ? WHERE id = ?",
                        (score, json.dumps({"score_base": score}), r['id']))
            conn.commit()
            conn.close()

            if batch_id in process_status:
                process_status[batch_id]["completed_count"] = i + 1
                process_status[batch_id]["progress"] = int(((i + 1) / total) * 100) if total > 0 else 100
                process_status[batch_id]["processed_leads"] = ([visual_lead] + process_status[batch_id].get("processed_leads", []))[:15]

        # 5. Reparto a Vitrina
        await asyncio.sleep(0.5)
        settings = load_settings() # CORRECCIÓN: Carga de ajustes necesaria
        if batch_id in process_status:
            process_status[batch_id]["step"] = "Reparto"
            process_status[batch_id]["message"] = "Repartiendo a Vitrina..."
        
        exportador = VitrinaExportador(
            core_url=settings.get("core_url"), 
            api_key=settings.get("factory_api_key")
        )
        
        chunk_size = 100
        while True:
            conn = sqlite3.connect(DB_PATH)
            conn.row_factory = sqlite3.Row
            # Traemos solo un pequeño grupo cada vez
            ready_leads = conn.execute(
                "SELECT * FROM working_leads WHERE batch_id = ? AND status = 'enriched' LIMIT ?", 
                (batch_id, chunk_size)
            ).fetchall()
            conn.close()
            
            if not ready_leads:
                break
                
            payload_to_send = []
            ids_to_mark = []
            for r in ready_leads:
                # Recuperar el lead completo mapeado
                l = json.loads(r['data_raw'])
                
                # Inyectar el score y otros metadatos calculados
                l['score_ia'] = r['score']
                l['estado_enriquecimiento'] = 'Premium'
                
                # Asegurar que todos los campos del mapeador se incluyan
                # (ciudad, pais, latitud, longitud, etc. ya están en 'l' gracias al mapeador)
                
                # Limpieza de NaNs para evitar errores en JSON
                def is_nan(x):
                    if isinstance(x, (list, dict)): return False
                    return pd.isna(x)
                
                l = {k: (None if is_nan(v) else v) for k, v in l.items()}
                
                payload_to_send.append(l)
                ids_to_mark.append(r['id'])
            
            success, res = await exportador.repartir_lote(payload_to_send)
            
            if success:
                # Marcamos como entregados
                conn = sqlite3.connect(DB_PATH)
                placeholders = ','.join(['?'] * len(ids_to_mark))
                conn.execute(f"UPDATE working_leads SET status = 'delivered' WHERE id IN ({placeholders})", ids_to_mark)
                conn.commit()
                conn.close()
            
        # Final instantáneo
        process_status[batch_id]["step"] = "Completado"
        process_status[batch_id]["progress"] = 100
        process_status[batch_id]["message"] = "¡Lote entregado con éxito!"

    except Exception as e:
        process_status[batch_id] = {"step": "Error", "progress": 0, "message": str(e)}

@app.post("/ingest")
async def start_ingestion(
    background_tasks: BackgroundTasks, 
    file: UploadFile = File(...), 
    origin: str = Form(...), 
    variables: str = Form(...),
    mapper_id: int = Form(1)
):
    batch_id = str(uuid.uuid4())
    file_path = os.path.join(UPLOAD_DIR, f"{batch_id}_{file.filename}")
    
    with open(file_path, "wb") as f:
        f.write(await file.read())
    
    # Cargar el mapeador de la DB
    conn = sqlite3.connect(DB_PATH)
    row = conn.execute("SELECT mapeo_json FROM custom_mappers WHERE id = ?", (mapper_id,)).fetchone()
    
    # LIMPIEZA DE DB ANTES DE EMPEZAR
    conn.execute("DELETE FROM working_leads")
    conn.commit()
    conn.close()
    
    if not row:
        return {"error": "Mapeador no encontrado"}
    
    mapping_dict = json.loads(row[0])
    vars_list = variables.split(',')
    background_tasks.add_task(run_baker_pipeline, batch_id, file_path, origin, vars_list, mapping_dict)
    
    return {"batch_id": batch_id}

@app.get("/status/{batch_id}")
async def get_status(batch_id: str):
    return process_status.get(batch_id, {"step": "Inexistente", "progress": 0, "message": "No se encontró el lote"})

@app.get("/settings")
async def get_settings():
    return load_settings()

@app.post("/settings")
async def update_settings(settings: dict):
    current = load_settings()
    current.update(settings)
    save_settings(current)
    return {"status": "success", "message": "Ajustes actualizados"}

# Servir la UI
app.mount("/", StaticFiles(directory="baker_tool/static", html=True), name="static")


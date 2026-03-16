from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class Usuario(db.Model):
    __tablename__ = 'usuarios'
    id = db.Column(db.Integer, primary_key=True)
    nombre_usuario = db.Column(db.String(80), unique=True, nullable=False)
    correo = db.Column(db.String(120), unique=True, nullable=False)
    contrasena_hash = db.Column(db.String(255), nullable=False)
    rol = db.Column(db.String(20), nullable=False, default='cliente') # administrador, ayudante, cliente
    creditos = db.Column(db.Integer, default=0)
    fecha_creacion = db.Column(db.DateTime, default=datetime.utcnow)

    def definir_contrasena(self, contrasena):
        self.contrasena_hash = generate_password_hash(contrasena)

    def verificar_contrasena(self, contrasena):
        return check_password_hash(self.contrasena_hash, contrasena)

class Prospecto(db.Model):
    """Modelo unificado para leads/prospectos del Core."""
    __tablename__ = 'prospectos'
    id = db.Column(db.Integer, primary_key=True)
    id_externo = db.Column(db.String(100), unique=True, nullable=False) # e.g. place_id
    nombre = db.Column(db.String(200), nullable=False)
    telefono = db.Column(db.String(50))
    sitio_web = db.Column(db.String(500))
    direccion = db.Column(db.Text)
    categoria_principal = db.Column(db.String(100))
    calificacion = db.Column(db.Float, default=0.0)
    total_resenas = db.Column(db.Integer, default=0)
    
    # Campos Expandidos del Core (Botasaurus/Maps)
    descripcion = db.Column(db.Text)
    gasta_en_ads = db.Column(db.Boolean, default=False)
    competidores = db.Column(db.JSON) # Lista de nombres/IDs
    palabras_clave_resenas = db.Column(db.JSON)
    enlace_maps = db.Column(db.String(500))
    rango_precio = db.Column(db.String(20))
    es_reclamado = db.Column(db.Boolean, default=False)
    
    # Campos Botasaurus / Google Maps Full
    place_id = db.Column(db.String(100), unique=True)
    description_full = db.Column(db.Text)
    is_spending_on_ads = db.Column(db.Boolean, default=False)
    reviews_count = db.Column(db.Integer, default=0)
    rating_val = db.Column(db.Float, default=0.0)
    competitors_list = db.Column(db.JSON)
    can_claim = db.Column(db.Boolean, default=False)
    owner_info = db.Column(db.JSON)
    featured_image = db.Column(db.String(500))
    categories_list = db.Column(db.JSON)
    workday_timing = db.Column(db.JSON)
    is_temporarily_closed = db.Column(db.Boolean, default=False)
    is_permanently_closed = db.Column(db.Boolean, default=False)
    closed_on = db.Column(db.JSON)
    review_keywords_list = db.Column(db.JSON)
    price_range_val = db.Column(db.String(50))
    reviews_per_rating = db.Column(db.JSON)
    featured_question = db.Column(db.Text)
    plus_code = db.Column(db.String(50))
    detailed_address_json = db.Column(db.JSON)
    time_zone = db.Column(db.String(50))
    cid = db.Column(db.String(100))
    data_id = db.Column(db.String(100))
    about_json = db.Column(db.JSON)
    images_list = db.Column(db.JSON)
    hours_json = db.Column(db.JSON)
    most_popular_times = db.Column(db.JSON)
    popular_times = db.Column(db.JSON)
    menu_link = db.Column(db.String(500))
    reservations_info = db.Column(db.JSON)
    order_online_links = db.Column(db.JSON)
    featured_reviews = db.Column(db.JSON)
    detailed_reviews_json = db.Column(db.JSON)
    query_origin = db.Column(db.String(200))
    
    score_ia = db.Column(db.Integer, default=0) # Definido por Baker Tool
    
    # Coordenadas GPS
    latitud = db.Column(db.Float)
    longitud = db.Column(db.Float)

    # Ubicación Detallada (Mundial)
    pais = db.Column(db.String(100))
    provincia_estado = db.Column(db.String(100))
    ciudad = db.Column(db.String(100))
    codigo_postal = db.Column(db.String(20))
    barrio = db.Column(db.String(100))
    calle = db.Column(db.String(200))
    numero = db.Column(db.String(20))
    
    # Almacén de respaldo
    datos_crudos = db.Column(db.JSON) 
    
    estado_enriquecimiento = db.Column(db.String(50), default='Crudo') # Crudo, Enriqueciendo, Premium
    estado_crm = db.Column(db.String(50), default='Nuevo')
    fecha_actualizacion = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    fecha_creacion = db.Column(db.DateTime, default=datetime.utcnow)

class Plugin(db.Model):
    __tablename__ = 'plugins'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(50), unique=True)
    activo = db.Column(db.Boolean, default=True)
    configuracion = db.Column(db.JSON) # Icono, Ruta, Hooks de menú, etc.
    
    # Monetización de Plugins
    tipo_cobro = db.Column(db.String(20), default='compra_unica') # 'compra_unica', 'renta_mensual'
    precio_creditos = db.Column(db.Integer, default=50)

    def get_menu(self):
        """Extrae el item de menú configurado para este plugin."""
        config = self.configuracion or {}
        return config.get('menu_item')

class LicenciaPlugin(db.Model):
    """Registro de acceso a plugins por usuario."""
    __tablename__ = 'licencias_plugins'
    id = db.Column(db.Integer, primary_key=True)
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'), nullable=False)
    plugin_id = db.Column(db.Integer, db.ForeignKey('plugins.id'), nullable=False)
    fecha_adquisicion = db.Column(db.DateTime, default=datetime.utcnow)
    fecha_expiracion = db.Column(db.DateTime, nullable=True) # Solo para renta_mensual
    activa = db.Column(db.Boolean, default=True)

class MetadatosProspecto(db.Model):
    """Aquí los plugins guardan su lógica adicional."""
    __tablename__ = 'metadatos_prospectos'
    id = db.Column(db.Integer, primary_key=True)
    prospecto_id = db.Column(db.Integer, db.ForeignKey('prospectos.id'), nullable=False)
    plugin_id = db.Column(db.Integer, db.ForeignKey('plugins.id'), nullable=False)
    clave = db.Column(db.String(50)) # e.g. "marketing_score"
    valor = db.Column(db.JSON)

class ImportacionMetadata(db.Model):
    """Metadatos para rastrear el historial de ingesta de datos."""
    __tablename__ = 'importaciones_metadata'
    id = db.Column(db.Integer, primary_key=True)
    nombre_archivo = db.Column(db.String(255))
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'))
    total_registros = db.Column(db.Integer, default=0)
    exitosos = db.Column(db.Integer, default=0)
    fallidos = db.Column(db.Integer, default=0)
    fecha_importacion = db.Column(db.DateTime, default=datetime.utcnow)

class CompraLead(db.Model):
    """Registro de leads comprados por clientes (Vault)."""
    __tablename__ = 'compras_leads'
    id = db.Column(db.Integer, primary_key=True)
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'), nullable=False)
    prospecto_id = db.Column(db.Integer, db.ForeignKey('prospectos.id'), nullable=False)
    fecha_compra = db.Column(db.DateTime, default=datetime.utcnow)
    precio_creditos = db.Column(db.Integer, default=1)

class Interaccion(db.Model):
    """Registro de eventos de seguimiento CRM (Llamadas, Notas, etc)."""
    __tablename__ = 'interacciones'
    id = db.Column(db.Integer, primary_key=True)
    prospecto_id = db.Column(db.Integer, db.ForeignKey('prospectos.id'), nullable=False)
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'), nullable=False)
    tipo = db.Column(db.String(50), default='Nota') # Llamada, Email, WhatsApp, Nota
    contenido = db.Column(db.Text, nullable=False)
    fecha = db.Column(db.DateTime, default=datetime.utcnow)

class Transaccion(db.Model):
    """Libro contable del sistema (Accounting Ledger)."""
    __tablename__ = 'transacciones'
    id = db.Column(db.Integer, primary_key=True)
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'), nullable=False)
    monto = db.Column(db.Integer, nullable=False) # Positivo (recarga) o Negativo (gasto)
    tipo = db.Column(db.String(50), nullable=False) # 'Compra Lead', 'Recarga', 'Bono Bienvenida'
    detalle = db.Column(db.String(200))
    fecha = db.Column(db.DateTime, default=datetime.utcnow)

class Notificacion(db.Model):
    """Sistema centralizado de alertas y mensajes para el usuario."""
    __tablename__ = 'notificaciones'
    id = db.Column(db.Integer, primary_key=True)
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'), nullable=False)
    titulo = db.Column(db.String(100), nullable=False)
    mensaje = db.Column(db.Text, nullable=False)
    leida = db.Column(db.Boolean, default=False)
    tipo = db.Column(db.String(50), default='info') # 'info', 'success', 'warning', 'opportunity'
    fecha_creacion = db.Column(db.DateTime, default=datetime.utcnow)

class Actividad(db.Model):
    """Muro de actividad global del usuario (Feed)."""
    __tablename__ = 'actividades'
    id = db.Column(db.Integer, primary_key=True)
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'), nullable=False)
    tipo = db.Column(db.String(50)) # 'COMPRA', 'REGISTRO', 'NOTA', 'IMPORTACION'
    descripcion = db.Column(db.String(255))
    fecha = db.Column(db.DateTime, default=datetime.utcnow)

class AIConfig(db.Model):
    """Configuración global para servicios de IA."""
    __tablename__ = 'ai_configs'
    id = db.Column(db.Integer, primary_key=True)
    provider = db.Column(db.String(50), default='Google Gemini')
    model_name = db.Column(db.String(100), default='gemini-2.0-flash')
    api_key = db.Column(db.String(255), nullable=True)

class SEOAudit(db.Model):
    __tablename__ = 'plugin_seo_audits'
    id = db.Column(db.Integer, primary_key=True)
    prospecto_id = db.Column(db.Integer, db.ForeignKey('prospectos.id'), nullable=False)
    agente = db.Column(db.String(50)) # tecnico, visual, gbp, contenido, etc.
    resultado_json = db.Column(db.JSON)
    fecha_generacion = db.Column(db.DateTime, default=datetime.utcnow)

class SEOPrompt(db.Model):
    __tablename__ = 'plugin_seo_prompts'
    id = db.Column(db.Integer, primary_key=True)
    agente = db.Column(db.String(50), unique=True)
    prompt_text = db.Column(db.Text)
    activo = db.Column(db.Boolean, default=True)

class ProspectoReputacion(db.Model):
    """Metadatos de reputación y reseñas para análisis de sentimientos/SEO."""
    __tablename__ = 'prospectos_reputacion'
    id = db.Column(db.Integer, primary_key=True)
    prospecto_id = db.Column(db.Integer, db.ForeignKey('prospectos.id'), unique=True, nullable=False)
    total_resenas = db.Column(db.Integer, default=0)
    puntuacion = db.Column(db.Float, default=0.0)
    keywords_resenas = db.Column(db.JSON) # review_keywords_list
    resenas_por_puntuacion = db.Column(db.JSON) # reviews_per_rating
    resenas_destacadas = db.Column(db.JSON) # featured_reviews
    resenas_detalladas = db.Column(db.JSON) # detailed_reviews_json
    
    # Análisis derivado (IA)
    sentimiento_general = db.Column(db.String(50)) # Positivo, Neutro, Negativo
    puntos_dolor_reputacion = db.Column(db.JSON)

class ProspectoOperaciones(db.Model):
    """Horarios, menús y servicios detallados."""
    __tablename__ = 'prospecto_operaciones'
    id = db.Column(db.Integer, primary_key=True)
    prospecto_id = db.Column(db.Integer, db.ForeignKey('prospectos.id'), unique=True, nullable=False)
    horarios = db.Column(db.JSON) # hours_json
    horario_laboral = db.Column(db.JSON) # workday_timing
    esta_cerrado_temporalmente = db.Column(db.Boolean, default=False)
    esta_cerrado_permanentemente = db.Column(db.Boolean, default=False)
    enlace_menu = db.Column(db.String(500))
    informacion_reservas = db.Column(db.JSON)
    enlaces_pedido_online = db.Column(db.JSON)
    horas_populares = db.Column(db.JSON)

class ProspectoCompetencia(db.Model):
    """Relación de rivalidad comercial calculada matemáticamente."""
    __tablename__ = 'prospectos_competencia'
    id = db.Column(db.Integer, primary_key=True)
    prospecto_id = db.Column(db.Integer, db.ForeignKey('prospectos.id'), nullable=False)
    competidor_id = db.Column(db.Integer, db.ForeignKey('prospectos.id'), nullable=False)
    distancia_km = db.Column(db.Float)
    es_misma_categoria = db.Column(db.Boolean, default=True)

class ConfiguracionGlobal(db.Model):
    """Ajustes generales del sistema (No hardcoding)."""
    __tablename__ = 'configuracion_global'
    id = db.Column(db.Integer, primary_key=True)
    nombre_sistema = db.Column(db.String(100), default='MapsCRM Core')
    creditos_iniciales_nuevo_usuario = db.Column(db.Integer, default=5)
    
    # Motor de Precios
    precio_base_100 = db.Column(db.Integer, default=10) # Créditos por un lead de score 100
    valor_punto_dinero = db.Column(db.Float, default=1.0) # Precio real de cada punto
    compra_minima_puntos = db.Column(db.Integer, default=10)
    compra_maxima_mensual_puntos = db.Column(db.Integer, default=1000)
    moneda_simbolo = db.Column(db.String(10), default='🪙')
    leads_por_pagina = db.Column(db.Integer, default=20)

    def to_dict(self):
        return {
            "nombre_sistema": self.nombre_sistema,
            "creditos_iniciales": self.creditos_iniciales_nuevo_usuario,
            "precio_base_100": self.precio_base_100,
            "valor_punto_dinero": self.valor_punto_dinero,
            "compra_minima_puntos": self.compra_minima_puntos,
            "compra_maxima_mensual_puntos": self.compra_maxima_mensual_puntos,
            "moneda_simbolo": self.moneda_simbolo,
            "leads_por_pagina": self.leads_por_pagina
        }
    
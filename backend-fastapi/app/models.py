from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, Float, Text, DateTime, ForeignKey, JSON, Index
from sqlalchemy.orm import relationship
from app.database import Base


class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    nombre_usuario = Column(String(80), unique=True, nullable=False, index=True)
    correo = Column(String(120), unique=True, nullable=False, index=True)
    contrasena_hash = Column(String(255), nullable=False)
    rol = Column(String(20), nullable=False, default="cliente")
    creditos = Column(Integer, default=0)
    fecha_creacion = Column(DateTime, default=datetime.utcnow)
    email_verificado = Column(Boolean, default=False)
    fecha_verificacion = Column(DateTime, nullable=True)
    dos_factor_activo = Column(Boolean, default=False)
    dos_factor_secreto = Column(String(32), nullable=True)


class Prospecto(Base):
    __tablename__ = "prospectos"

    id = Column(Integer, primary_key=True, index=True)
    id_externo = Column(String(100), unique=True, nullable=False, index=True)
    nombre = Column(String(200), nullable=False)
    telefono = Column(String(50))
    sitio_web = Column(String(500))
    direccion = Column(Text)
    categoria_principal = Column(String(100), index=True)
    calificacion = Column(Float, default=0.0)
    total_resenas = Column(Integer, default=0)
    descripcion = Column(Text)
    gasta_en_ads = Column(Boolean, default=False)
    competidores = Column(JSON)
    palabras_clave_resenas = Column(JSON)
    enlace_maps = Column(String(500))
    rango_precio = Column(String(20))
    es_reclamado = Column(Boolean, default=False)
    place_id = Column(String(100), unique=True)
    description_full = Column(Text)
    is_spending_on_ads = Column(Boolean, default=False)
    reviews_count = Column(Integer, default=0)
    rating_val = Column(Float, default=0.0)
    competitors_list = Column(JSON)
    can_claim = Column(Boolean, default=False)
    owner_info = Column(JSON)
    featured_image = Column(String(500))
    categories_list = Column(JSON)
    workday_timing = Column(JSON)
    is_temporarily_closed = Column(Boolean, default=False)
    is_permanently_closed = Column(Boolean, default=False)
    closed_on = Column(JSON)
    review_keywords_list = Column(JSON)
    price_range_val = Column(String(50))
    reviews_per_rating = Column(JSON)
    featured_question = Column(Text)
    plus_code = Column(String(50))
    detailed_address_json = Column(JSON)
    time_zone = Column(String(50))
    cid = Column(String(100))
    data_id = Column(String(100))
    about_json = Column(JSON)
    images_list = Column(JSON)
    hours_json = Column(JSON)
    most_popular_times = Column(JSON)
    popular_times = Column(JSON)
    menu_link = Column(String(500))
    reservations_info = Column(JSON)
    order_online_links = Column(JSON)
    featured_reviews = Column(JSON)
    detailed_reviews_json = Column(JSON)
    query_origin = Column(String(200))
    score_ia = Column(Integer, default=0, index=True)
    latitud = Column(Float)
    longitud = Column(Float)
    pais = Column(String(100), index=True)
    provincia_estado = Column(String(100), index=True)
    ciudad = Column(String(100), index=True)
    codigo_postal = Column(String(20))
    barrio = Column(String(100))
    calle = Column(String(200))
    numero = Column(String(20))
    datos_crudos = Column(JSON)
    estado_enriquecimiento = Column(String(50), default="Crudo")
    estado_crm = Column(String(50), default="Nuevo", index=True)
    fecha_actualizacion = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    fecha_creacion = Column(DateTime, default=datetime.utcnow)

    __table_args__ = (
        Index("idx_prospecto_ciudad", "ciudad"),
        Index("idx_prospecto_categoria", "categoria_principal"),
        Index("idx_prospecto_score", "score_ia"),
        Index("idx_prospecto_coords", "latitud", "longitud"),
    )


class Plugin(Base):
    __tablename__ = "plugins"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(50), unique=True)
    activo = Column(Boolean, default=True)
    configuracion = Column(JSON)
    tipo_cobro = Column(String(20), default="compra_unica")
    precio_creditos = Column(Integer, default=50)


class LicenciaPlugin(Base):
    __tablename__ = "licencias_plugins"

    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False, index=True)
    plugin_id = Column(Integer, ForeignKey("plugins.id"), nullable=False, index=True)
    fecha_adquisicion = Column(DateTime, default=datetime.utcnow)
    fecha_expiracion = Column(DateTime, nullable=True)
    activa = Column(Boolean, default=True)


class MetadatosProspecto(Base):
    __tablename__ = "metadatos_prospectos"

    id = Column(Integer, primary_key=True, index=True)
    prospecto_id = Column(Integer, ForeignKey("prospectos.id"), nullable=False, index=True)
    plugin_id = Column(Integer, ForeignKey("plugins.id"), nullable=False, index=True)
    clave = Column(String(50), index=True)
    valor = Column(JSON)


class CompraLead(Base):
    __tablename__ = "compras_leads"

    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False, index=True)
    prospecto_id = Column(Integer, ForeignKey("prospectos.id"), nullable=False, index=True)
    fecha_compra = Column(DateTime, default=datetime.utcnow)
    precio_creditos = Column(Integer, default=1)


class Interaccion(Base):
    __tablename__ = "interacciones"

    id = Column(Integer, primary_key=True, index=True)
    prospecto_id = Column(Integer, ForeignKey("prospectos.id"), nullable=False, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False, index=True)
    tipo = Column(String(50), default="Nota")
    contenido = Column(Text, nullable=False)
    fecha = Column(DateTime, default=datetime.utcnow)


class Transaccion(Base):
    __tablename__ = "transacciones"

    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False, index=True)
    monto = Column(Integer, nullable=False)
    tipo = Column(String(50), nullable=False)
    detalle = Column(String(200))
    fecha = Column(DateTime, default=datetime.utcnow)


class Notificacion(Base):
    __tablename__ = "notificaciones"

    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False, index=True)
    titulo = Column(String(100), nullable=False)
    mensaje = Column(Text, nullable=False)
    leida = Column(Boolean, default=False)
    tipo = Column(String(50), default="info")
    fecha_creacion = Column(DateTime, default=datetime.utcnow)


class Actividad(Base):
    __tablename__ = "actividades"

    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False, index=True)
    tipo = Column(String(50))
    descripcion = Column(String(255))
    fecha = Column(DateTime, default=datetime.utcnow)


class AIConfig(Base):
    __tablename__ = "ai_configs"

    id = Column(Integer, primary_key=True, index=True)
    provider = Column(String(50), default="Google Gemini")
    model_name = Column(String(100), default="gemini-2.0-flash")
    api_key = Column(String(255), nullable=True)


class SEOAudit(Base):
    __tablename__ = "plugin_seo_audits"

    id = Column(Integer, primary_key=True, index=True)
    prospecto_id = Column(Integer, ForeignKey("prospectos.id"), nullable=False, index=True)
    agente = Column(String(50))
    resultado_json = Column(JSON)
    fecha_generacion = Column(DateTime, default=datetime.utcnow)


class SEOPrompt(Base):
    __tablename__ = "plugin_seo_prompts"

    id = Column(Integer, primary_key=True, index=True)
    agente = Column(String(50), unique=True)
    prompt_text = Column(Text)
    activo = Column(Boolean, default=True)


class ConfiguracionGlobal(Base):
    __tablename__ = "configuracion_global"

    id = Column(Integer, primary_key=True)
    nombre_sistema = Column(String(100), default="MapsCRM Core")
    creditos_iniciales_nuevo_usuario = Column(Integer, default=5)
    precio_base_100 = Column(Integer, default=10)
    valor_punto_dinero = Column(Float, default=1.0)
    compra_minima_puntos = Column(Integer, default=10)
    compra_maxima_mensual_puntos = Column(Integer, default=1000)
    moneda_simbolo = Column(String(10), default="🪙")
    leads_por_pagina = Column(Integer, default=20)


class RefreshToken(Base):
    __tablename__ = "refresh_tokens"

    id = Column(Integer, primary_key=True, index=True)
    token = Column(String(255), unique=True, nullable=False, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False, index=True)
    fecha_expiracion = Column(DateTime, nullable=False)
    creado_en = Column(DateTime, default=datetime.utcnow)
    revocado = Column(Boolean, default=False)
    fecha_revocacion = Column(DateTime, nullable=True)

    usuario = relationship("Usuario")


class PasswordResetToken(Base):
    __tablename__ = "password_reset_tokens"

    id = Column(Integer, primary_key=True, index=True)
    token = Column(String(255), unique=True, nullable=False, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False, index=True)
    fecha_expiracion = Column(DateTime, nullable=False)
    usado = Column(Boolean, default=False)
    fecha_uso = Column(DateTime, nullable=True)
    creado_en = Column(DateTime, default=datetime.utcnow)

    usuario = relationship("Usuario")


class EmailVerificationToken(Base):
    __tablename__ = "email_verification_tokens"

    id = Column(Integer, primary_key=True, index=True)
    token = Column(String(255), unique=True, nullable=False, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False, index=True)
    fecha_expiracion = Column(DateTime, nullable=False)
    usado = Column(Boolean, default=False)
    fecha_uso = Column(DateTime, nullable=True)
    creado_en = Column(DateTime, default=datetime.utcnow)

    usuario = relationship("Usuario")
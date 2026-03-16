from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime


class UserBase(BaseModel):
    nombre_usuario: str = Field(..., min_length=3, max_length=80)
    correo: EmailStr


class UserCreate(UserBase):
    contrasena: str = Field(..., min_length=8)


class UserLogin(BaseModel):
    nombre_usuario: str
    contrasena: str


class UserResponse(UserBase):
    id: int
    rol: str
    creditos: int
    fecha_creacion: datetime

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse


class TokenRefreshRequest(BaseModel):
    refresh_token: str


class TokenRefreshResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class LeadBase(BaseModel):
    nombre: str = Field(..., max_length=200)
    telefono: Optional[str] = None
    sitio_web: Optional[str] = None
    direccion: Optional[str] = None
    categoria_principal: Optional[str] = None
    calificacion: Optional[float] = Field(default=0.0, ge=0, le=5)
    total_resenas: Optional[int] = Field(default=0, ge=0)
    latitud: Optional[float] = None
    longitud: Optional[float] = None
    ciudad: Optional[str] = None
    pais: Optional[str] = None


class LeadCreate(LeadBase):
    id_externo: str = Field(..., max_length=100)


class LeadUpdate(BaseModel):
    nombre: Optional[str] = Field(None, max_length=200)
    telefono: Optional[str] = None
    sitio_web: Optional[str] = None
    direccion: Optional[str] = None
    categoria_principal: Optional[str] = None
    calificacion: Optional[float] = Field(None, ge=0, le=5)
    total_resenas: Optional[int] = Field(None, ge=0)
    estado_crm: Optional[str] = None


class LeadResponse(LeadBase):
    id: int
    id_externo: str
    score_ia: int
    estado_enriquecimiento: str
    estado_crm: str
    gasta_en_ads: bool
    fecha_creacion: datetime
    fecha_actualizacion: datetime

    model_config = ConfigDict(from_attributes=True)


class LeadDetail(LeadResponse):
    descripcion: Optional[str] = None
    competidores: Optional[List[str]] = None
    palabras_clave_resenas: Optional[List[str]] = None
    enlace_maps: Optional[str] = None
    rango_precio: Optional[str] = None
    es_reclamado: bool
    datos_crudos: Optional[Dict[str, Any]] = None


class PluginBase(BaseModel):
    nombre: str
    activo: bool = True
    tipo_cobro: str = "compra_unica"
    precio_creditos: int = Field(default=50, ge=0)


class PluginCreate(PluginBase):
    configuracion: Optional[Dict[str, Any]] = None


class PluginResponse(PluginBase):
    id: int
    configuracion: Optional[Dict[str, Any]] = None
    tiene_licencia: Optional[bool] = None
    licencia_expira: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class PluginPurchase(BaseModel):
    plugin_id: int


class TransactionBase(BaseModel):
    monto: int
    tipo: str
    detalle: Optional[str] = None


class TransactionResponse(TransactionBase):
    id: int
    usuario_id: int
    fecha: datetime

    model_config = ConfigDict(from_attributes=True)


class NotificationBase(BaseModel):
    titulo: str
    mensaje: str
    tipo: str = "info"


class NotificationResponse(NotificationBase):
    id: int
    usuario_id: int
    leida: bool
    fecha_creacion: datetime

    model_config = ConfigDict(from_attributes=True)


class ActivityResponse(BaseModel):
    id: int
    tipo: str
    descripcion: Optional[str] = None
    fecha: datetime

    model_config = ConfigDict(from_attributes=True)


class LeadPurchase(BaseModel):
    lead_id: int


class FilterParams(BaseModel):
    search: Optional[str] = None
    min_score: Optional[int] = Field(default=0, ge=0, le=100)
    min_rating: Optional[float] = Field(default=0.0, ge=0, le=5)
    min_reviews: Optional[int] = Field(default=0, ge=0)
    category: Optional[str] = None
    city: Optional[str] = None
    estado_crm: Optional[str] = None
    has_web: Optional[bool] = None
    has_phone: Optional[bool] = None
    page: int = Field(default=1, ge=1)
    per_page: int = Field(default=20, ge=1, le=100)


class PaginatedResponse(BaseModel):
    items: List[Any]
    total: int
    page: int
    per_page: int
    total_pages: int


class AIAuditRequest(BaseModel):
    lead_id: int
    agente: Optional[str] = None


class AIAuditResponse(BaseModel):
    lead_id: int
    agente: str
    resultado: Dict[str, Any]
    fecha_generacion: datetime


class DashboardStats(BaseModel):
    total_leads: int
    contactados: int
    ganados: int
    calientes: int
    tibios: int
    frios: int


class GlobalConfigUpdate(BaseModel):
    nombre_sistema: Optional[str] = None
    creditos_iniciales_nuevo_usuario: Optional[int] = None
    precio_base_100: Optional[int] = None
    valor_punto_dinero: Optional[float] = None
    compra_minima_puntos: Optional[int] = None
    compra_maxima_mensual_puntos: Optional[int] = None
    moneda_simbolo: Optional[str] = None
    leads_por_pagina: Optional[int] = None


class AIConfigUpdate(BaseModel):
    provider: Optional[str] = None
    model_name: Optional[str] = None
    api_key: Optional[str] = None


class ImportDataRequest(BaseModel):
    factory_key: str
    data: List[Dict[str, Any]]
    source: Optional[str] = None


class ImportStatsResponse(BaseModel):
    total_registros: int
    exitosos: int
    fallidos: int
    errores: List[str] = []
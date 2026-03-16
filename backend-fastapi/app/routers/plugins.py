from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func
from app.database import get_db
from app.models import Plugin, LicenciaPlugin, Usuario, Notificacion, Transaccion, Interaccion
from app.schemas import (
    PluginResponse, PluginCreate, PluginPurchase,
    NotificationResponse, TransactionResponse, ActivityResponse
)
from app.utils.auth import get_current_user
from slowapi import Limiter
from slowapi.util import get_remote_address
from app.config import settings

router = APIRouter(prefix="/plugins", tags=["Plugins"])
limiter = Limiter(key_func=get_remote_address)


@router.get("", response_model=list[PluginResponse])
@limiter.limit(f"{settings.RATE_LIMIT_PER_MINUTE}/minute")
async def get_plugins(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    user_id = int(current_user["user_id"])
    
    result = await db.execute(select(Plugin).where(Plugin.activo == True))
    plugins = result.scalars().all()
    
    plugin_responses = []
    for plugin in plugins:
        licencia_result = await db.execute(
            select(LicenciaPlugin).where(
                and_(
                    LicenciaPlugin.usuario_id == user_id,
                    LicenciaPlugin.plugin_id == plugin.id,
                    LicenciaPlugin.activa == True
                )
            )
        )
        licencia = licencia_result.scalar_one_or_none()
        
        plugin_data = PluginResponse.model_validate(plugin)
        plugin_data.tiene_licencia = licencia is not None
        plugin_data.licencia_expira = licencia.fecha_expiracion if licencia else None
        
        plugin_responses.append(plugin_data)
    
    return plugin_responses


@router.post("/adquirir/{plugin_id}", status_code=status.HTTP_201_CREATED)
async def purchase_plugin(
    plugin_id: int,
    purchase: PluginPurchase,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    user_id = int(current_user["user_id"])
    
    user_result = await db.execute(select(Usuario).where(Usuario.id == user_id))
    user = user_result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    plugin_result = await db.execute(select(Plugin).where(Plugin.id == plugin_id))
    plugin = plugin_result.scalar_one_or_none()
    
    if not plugin:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Plugin not found"
        )
    
    existing_licencia = await db.execute(
        select(LicenciaPlugin).where(
            and_(
                LicenciaPlugin.usuario_id == user_id,
                LicenciaPlugin.plugin_id == plugin_id
            )
        )
    )
    if existing_licencia.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Plugin already acquired"
        )
    
    if user.creditos < plugin.precio_creditos:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=f"Insufficient credits. Required: {plugin.precio_creditos}"
        )
    
    user.creditos -= plugin.precio_creditos
    
    licencia = LicenciaPlugin(
        usuario_id=user_id,
        plugin_id=plugin_id,
        activa=True
    )
    
    if plugin.tipo_cobro == "renta_mensual":
        from datetime import timedelta
        licencia.fecha_expiracion = datetime.utcnow() + timedelta(days=30)
    
    db.add(licencia)
    
    transaccion = Transaccion(
        usuario_id=user_id,
        monto=-plugin.precio_creditos,
        tipo="Compra Plugin",
        detalle=f"Compra del plugin: {plugin.nombre}"
    )
    db.add(transaccion)
    
    notificacion = Notificacion(
        usuario_id=user_id,
        titulo="¡Plugin Adquirido!",
        mensaje=f"Has adquirido el plugin {plugin.nombre} exitosamente.",
        tipo="success"
    )
    db.add(notificacion)
    
    actividad = Actividad(
        usuario_id=user_id,
        tipo="COMPRA",
        descripcion=f"Adquirió plugin: {plugin.nombre}"
    )
    db.add(actividad)
    
    await db.commit()
    
    return {"message": "Plugin acquired successfully"}


@router.get("/menus")
async def get_plugin_menus(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    user_id = int(current_user["user_id"])
    
    licencias_result = await db.execute(
        select(LicenciaPlugin).where(
            and_(
                LicenciaPlugin.usuario_id == user_id,
                LicenciaPlugin.activa == True
            )
        ).select_from(LicenciaPlugin).join(Plugin).where(Plugin.activo == True)
    )
    licencias = licencias_result.scalars().all()
    
    menus = []
    for licencia in licencias:
        if licencia.plugin.configuracion and "menu_item" in licencia.plugin.configuracion:
            menus.append(licencia.plugin.configuracion["menu_item"])
    
    return menus


@router.get("/notificaciones", response_model=list[NotificationResponse])
async def get_notifications(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    user_id = int(current_user["user_id"])
    
    result = await db.execute(
        select(Notificacion).where(Notificacion.usuario_id == user_id)
        .order_by(Notificacion.fecha_creacion.desc()).limit(50)
    )
    notifications = result.scalars().all()
    
    return [NotificationResponse.model_validate(n) for n in notifications]


@router.patch("/notificaciones/{notification_id}/leer")
async def mark_notification_read(
    notification_id: int,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    user_id = int(current_user["user_id"])
    
    result = await db.execute(
        select(Notificacion).where(
            and_(Notificacion.id == notification_id, Notificacion.usuario_id == user_id)
        )
    )
    notification = result.scalar_one_or_none()
    
    if not notification:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found"
        )
    
    notification.leida = True
    await db.commit()
    
    return {"message": "Notification marked as read"}


@router.get("/billetera/historial", response_model=list[TransactionResponse])
async def get_transaction_history(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    user_id = int(current_user["user_id"])
    
    result = await db.execute(
        select(Transaccion).where(Transaccion.usuario_id == user_id)
        .order_by(Transaccion.fecha.desc()).limit(100)
    )
    transactions = result.scalars().all()
    
    return [TransactionResponse.model_validate(t) for t in transactions]


@router.get("/actividad", response_model=list[ActivityResponse])
async def get_activity_feed(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    user_id = int(current_user["user_id"])
    
    result = await db.execute(
        select(Actividad).where(Actividad.usuario_id == user_id)
        .order_by(Actividad.fecha.desc()).limit(50)
    )
    activities = result.scalars().all()
    
    return [ActivityResponse.model_validate(a) for a in activities]


@router.post("/crm/interacciones", status_code=status.HTTP_201_CREATED)
async def create_interaction(
    prospecto_id: int,
    contenido: str,
    tipo: str = "Nota",
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    user_id = int(current_user["user_id"])
    
    interaccion = Interaccion(
        prospecto_id=prospecto_id,
        usuario_id=user_id,
        tipo=tipo,
        contenido=contenido
    )
    db.add(interaccion)
    
    actividad = Actividad(
        usuario_id=user_id,
        tipo="NOTA",
        descripcion=f"Nota añadida al prospecto {prospecto_id}"
    )
    db.add(actividad)
    
    await db.commit()
    
    return {"message": "Interaction created successfully"}


@router.get("/crm/interacciones/{prospecto_id}")
async def get_lead_interactions(
    prospecto_id: int,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Interaccion).where(Interaccion.prospecto_id == prospecto_id)
        .order_by(Interaccion.fecha.desc())
    )
    interactions = result.scalars().all()
    
    return [
        {
            "id": i.id,
            "tipo": i.tipo,
            "contenido": i.contenido,
            "fecha": i.fecha.isoformat()
        }
        for i in interactions
    ]
from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional
from app.database import get_db
from app.models import ConfiguracionGlobal, AIConfig
from app.schemas import GlobalConfigUpdate, AIConfigUpdate, ConfiguracionGlobal as ConfigModel
from app.utils.auth import get_current_user
from slowapi import Limiter
from slowapi.util import get_remote_address
from app.config import settings

router = APIRouter(prefix="/settings", tags=["Settings"])
limiter = Limiter(key_func=get_remote_address)


@router.get("/public")
async def get_public_settings(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(ConfiguracionGlobal).where(ConfiguracionGlobal.id == 1))
    config = result.scalar_one_or_none()
    
    if not config:
        config = ConfiguracionGlobal()
        db.add(config)
        await db.commit()
        await db.refresh(config)
    
    return {
        "nombre_sistema": config.nombre_sistema,
        "creditos_iniciales": config.creditos_iniciales_nuevo_usuario,
        "moneda_simbolo": config.moneda_simbolo,
        "leads_por_pagina": config.leads_por_pagina
    }


@router.get("/global")
async def get_global_settings(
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
    
    if user.rol != "administrador":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can access global settings"
        )
    
    result = await db.execute(select(ConfiguracionGlobal).where(ConfiguracionGlobal.id == 1))
    config = result.scalar_one_or_none()
    
    if not config:
        config = ConfiguracionGlobal()
        db.add(config)
        await db.commit()
        await db.refresh(config)
    
    return ConfigModel.model_validate(config)


@router.post("/global")
async def update_global_settings(
    settings_update: GlobalConfigUpdate,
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
    
    if user.rol != "administrador":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can update global settings"
        )
    
    result = await db.execute(select(ConfiguracionGlobal).where(ConfiguracionGlobal.id == 1))
    config = result.scalar_one_or_none()
    
    if not config:
        config = ConfiguracionGlobal()
        db.add(config)
    
    update_data = settings_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(config, field, value)
    
    await db.commit()
    await db.refresh(config)
    
    return ConfigModel.model_validate(config)


@router.get("/ai")
async def get_ai_settings(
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
    
    if user.rol != "administrador":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can access AI settings"
        )
    
    result = await db.execute(select(AIConfig).order_by(AIConfig.id).limit(1))
    ai_config = result.scalar_one_or_none()
    
    if not ai_config:
        ai_config = AIConfig()
        db.add(ai_config)
        await db.commit()
        await db.refresh(ai_config)
    
    return {
        "provider": ai_config.provider,
        "model_name": ai_config.model_name,
        "api_key": "***" if ai_config.api_key else None
    }


@router.post("/ai")
async def update_ai_settings(
    ai_update: AIConfigUpdate,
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
    
    if user.rol != "administrador":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can update AI settings"
        )
    
    result = await db.execute(select(AIConfig).order_by(AIConfig.id).limit(1))
    ai_config = result.scalar_one_or_none()
    
    if not ai_config:
        ai_config = AIConfig()
        db.add(ai_config)
    
    update_data = ai_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(ai_config, field, value)
    
    await db.commit()
    await db.refresh(ai_config)
    
    return {
        "provider": ai_config.provider,
        "model_name": ai_config.model_name,
        "api_key": "***" if ai_config.api_key else None
    }


@router.post("/import")
async def import_data(
    factory_key: str = Header(..., alias="X-Factory-Key"),
    db: AsyncSession = Depends(get_db)
):
    if factory_key != settings.FACTORY_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid factory key"
        )
    
    return {"message": "Import endpoint ready"}
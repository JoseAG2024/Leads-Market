from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_, and_
from typing import Optional
from app.database import get_db
from app.models import Prospecto, CompraLead, Usuario, Transaccion
from app.schemas import (
    LeadResponse, LeadDetail, LeadCreate, LeadUpdate, FilterParams,
    PaginatedResponse, LeadPurchase, DashboardStats
)
from app.utils.auth import get_current_user
from app.utils.encryption import aes
from slowapi import Limiter
from slowapi.util import get_remote_address
from app.config import settings

router = APIRouter(prefix="/leads", tags=["Leads"])
limiter = Limiter(key_func=get_remote_address)


@router.get("", response_model=PaginatedResponse)
@limiter.limit(f"{settings.RATE_LIMIT_PER_MINUTE}/minute")
async def get_leads(
    search: Optional[str] = None,
    min_score: int = 0,
    min_rating: float = 0.0,
    min_reviews: int = 0,
    category: Optional[str] = None,
    city: Optional[str] = None,
    estado_crm: Optional[str] = None,
    has_web: Optional[bool] = None,
    has_phone: Optional[bool] = None,
    page: int = Query(default=1, ge=1),
    per_page: int = Query(default=20, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    query = select(Prospecto)
    
    conditions = []
    
    if search:
        conditions.append(or_(
            Prospecto.nombre.ilike(f"%{search}%"),
            Prospecto.ciudad.ilike(f"%{search}%"),
            Prospecto.categoria_principal.ilike(f"%{search}%")
        ))
    
    if min_score > 0:
        conditions.append(Prospecto.score_ia >= min_score)
    
    if min_rating > 0.0:
        conditions.append(Prospecto.calificacion >= min_rating)
    
    if min_reviews > 0:
        conditions.append(Prospecto.total_resenas >= min_reviews)
    
    if category:
        conditions.append(Prospecto.categoria_principal == category)
    
    if city:
        conditions.append(Prospecto.ciudad.ilike(f"%{city}%"))
    
    if estado_crm:
        conditions.append(Prospecto.estado_crm == estado_crm)
    
    if has_web is not None:
        conditions.append(
            Prospecto.sitio_web.isnot(None) if has_web else Prospecto.sitio_web.is_(None)
        )
    
    if has_phone is not None:
        conditions.append(
            Prospecto.telefono.isnot(None) if has_phone else Prospecto.telefono.is_(None)
        )
    
    if conditions:
        query = query.where(and_(*conditions))
    
    total_result = await db.execute(select(func.count()).select_from(query.subquery()))
    total = total_result.scalar()
    
    query = query.order_by(Prospecto.score_ia.desc()).offset((page - 1) * per_page).limit(per_page)
    result = await db.execute(query)
    leads = result.scalars().all()
    
    total_pages = (total + per_page - 1) // per_page
    
    return PaginatedResponse(
        items=[LeadResponse.model_validate(lead) for lead in leads],
        total=total,
        page=page,
        per_page=per_page,
        total_pages=total_pages
    )


@router.get("/{lead_id}", response_model=LeadDetail)
async def get_lead(
    lead_id: int,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Prospecto).where(Prospecto.id == lead_id))
    lead = result.scalar_one_or_none()
    
    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found"
        )
    
    lead_data = LeadDetail.model_validate(lead)
    
    encrypted_data = {
        "telefono": lead.telefono,
        "sitio_web": lead.sitio_web,
        "direccion": lead.direccion
    }
    
    try:
        lead_data.telefono = aes.encrypt(encrypted_data).get("payload")
        lead_data.sitio_web = aes.encrypt(encrypted_data).get("payload")
        lead_data.direccion = aes.encrypt(encrypted_data).get("payload")
    except Exception as e:
        pass
    
    return lead_data


@router.post("", response_model=LeadResponse, status_code=status.HTTP_201_CREATED)
async def create_lead(
    lead_data: LeadCreate,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    existing = await db.execute(
        select(Prospecto).where(Prospecto.id_externo == lead_data.id_externo)
    )
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Lead with external ID already exists"
        )
    
    new_lead = Prospecto(**lead_data.model_dump())
    db.add(new_lead)
    await db.commit()
    await db.refresh(new_lead)
    
    return LeadResponse.model_validate(new_lead)


@router.put("/{lead_id}", response_model=LeadResponse)
async def update_lead(
    lead_id: int,
    lead_update: LeadUpdate,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Prospecto).where(Prospecto.id == lead_id))
    lead = result.scalar_one_or_none()
    
    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found"
        )
    
    update_data = lead_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(lead, field, value)
    
    await db.commit()
    await db.refresh(lead)
    
    return LeadResponse.model_validate(lead)


@router.delete("/{lead_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_lead(
    lead_id: int,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Prospecto).where(Prospecto.id == lead_id))
    lead = result.scalar_one_or_none()
    
    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found"
        )
    
    await db.delete(lead)
    await db.commit()


@router.post("/{lead_id}/comprar", response_model=LeadResponse)
async def purchase_lead(
    lead_id: int,
    purchase: LeadPurchase,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    user_id = int(current_user["user_id"])
    
    result = await db.execute(select(Usuario).where(Usuario.id == user_id))
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    result = await db.execute(select(Prospecto).where(Prospecto.id == lead_id))
    lead = result.scalar_one_or_none()
    
    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found"
        )
    
    existing_purchase = await db.execute(
        select(CompraLead).where(
            and_(CompraLead.usuario_id == user_id, CompraLead.prospecto_id == lead_id)
        )
    )
    if existing_purchase.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Lead already purchased"
        )
    
    price = 1 + (lead.score_ia // 10)
    
    if user.creditos < price:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=f"Insufficient credits. Required: {price}, Available: {user.creditos}"
        )
    
    user.creditos -= price
    
    compra = CompraLead(
        usuario_id=user_id,
        prospecto_id=lead_id,
        precio_creditos=price
    )
    db.add(compra)
    
    transaccion = Transaccion(
        usuario_id=user_id,
        monto=-price,
        tipo="Compra Lead",
        detalle=f"Compra del lead: {lead.nombre}"
    )
    db.add(transaccion)
    
    await db.commit()
    
    return LeadResponse.model_validate(lead)


@router.get("/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_stats(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    total_result = await db.execute(select(func.count(Prospecto.id)))
    total_leads = total_result.scalar()
    
    contactados_result = await db.execute(
        select(func.count(Prospecto.id)).where(Prospecto.estado_crm.in_(["Contactado", "Reunión"]))
    )
    contactados = contactados_result.scalar()
    
    ganados_result = await db.execute(
        select(func.count(Prospecto.id)).where(Prospecto.estado_crm == "Ganado")
    )
    ganados = ganados_result.scalar()
    
    calientes_result = await db.execute(
        select(func.count(Prospecto.id)).where(Prospecto.score_ia >= 70)
    )
    calientes = calientes_result.scalar()
    
    tibios_result = await db.execute(
        select(func.count(Prospecto.id)).where(and_(Prospecto.score_ia >= 40, Prospecto.score_ia < 70))
    )
    tibios = tibios_result.scalar()
    
    frios_result = await db.execute(
        select(func.count(Prospecto.id)).where(Prospecto.score_ia < 40)
    )
    frios = frios_result.scalar()
    
    return DashboardStats(
        total_leads=total_leads,
        contactados=contactados,
        ganados=ganados,
        calientes=calientes,
        tibios=tibios,
        frios=frios
    )
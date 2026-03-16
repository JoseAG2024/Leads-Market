from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import timedelta
from app.database import get_db
from app.models import Usuario, Transaccion, Notificacion, ConfiguracionGlobal
from app.schemas import UserCreate, UserLogin, TokenResponse, UserResponse, TokenRefreshRequest, TokenRefreshResponse
from app.utils.auth import verify_password, get_password_hash, create_access_token, get_current_user, create_token_pair, verify_refresh_token, revoke_refresh_token, revoke_all_user_tokens
from app.config import settings

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/registro", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Usuario).where(Usuario.nombre_usuario == user_data.nombre_usuario))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered"
        )

    result = await db.execute(select(Usuario).where(Usuario.correo == user_data.correo))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    config_result = await db.execute(select(ConfiguracionGlobal).where(ConfiguracionGlobal.id == 1))
    config = config_result.scalar_one_or_none()
    creditos_iniciales = config.creditos_iniciales_nuevo_usuario if config else settings.CREDITOS_INICIALES_NUEVO_USUARIO

    new_user = Usuario(
        nombre_usuario=user_data.nombre_usuario,
        correo=user_data.correo,
        contrasena_hash=get_password_hash(user_data.contrasena),
        rol="cliente",
        creditos=creditos_iniciales
    )
    db.add(new_user)
    await db.flush()

    transaccion = Transaccion(
        usuario_id=new_user.id,
        monto=creditos_iniciales,
        tipo="Bono Bienvenida",
        detalle=f"Bono de {creditos_iniciales} créditos por registro"
    )
    db.add(transaccion)

    notificacion = Notificacion(
        usuario_id=new_user.id,
        titulo="¡Bienvenido!",
        mensaje=f"Te has registrado exitosamente con {creditos_iniciales} créditos gratis.",
        tipo="success"
    )
    db.add(notificacion)

    tokens = create_token_pair(new_user.id, db)

    await db.commit()
    await db.refresh(new_user)

    return TokenResponse(
        access_token=tokens["access_token"],
        refresh_token=tokens["refresh_token"],
        user=UserResponse.model_validate(new_user)
    )

    result = await db.execute(select(Usuario).where(Usuario.correo == user_data.correo))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    config_result = await db.execute(select(ConfiguracionGlobal).where(ConfiguracionGlobal.id == 1))
    config = config_result.scalar_one_or_none()
    creditos_iniciales = config.creditos_iniciales_nuevo_usuario if config else settings.CREDITOS_INICIALES_NUEVO_USUARIO

    new_user = Usuario(
        nombre_usuario=user_data.nombre_usuario,
        correo=user_data.correo,
        contrasena_hash=get_password_hash(user_data.contrasena),
        rol="cliente",
        creditos=creditos_iniciales
    )
    db.add(new_user)
    await db.flush()

    transaccion = Transaccion(
        usuario_id=new_user.id,
        monto=creditos_iniciales,
        tipo="Bono Bienvenida",
        detalle=f"Bono de {creditos_iniciales} créditos por registro"
    )
    db.add(transaccion)

    notificacion = Notificacion(
        usuario_id=new_user.id,
        titulo="¡Bienvenido!",
        mensaje=f"Te has registrado exitosamente con {creditos_iniciales} créditos gratis.",
        tipo="success"
    )
    db.add(notificacion)

    await db.commit()
    await db.refresh(new_user)

    access_token = create_access_token(data={"sub": str(new_user.id)})

    return TokenResponse(
        access_token=access_token,
        user=UserResponse.model_validate(new_user)
    )


@router.post("/login", response_model=TokenResponse)
async def login(credentials: UserLogin, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Usuario).where(Usuario.nombre_usuario == credentials.nombre_usuario)
    )
    user = result.scalar_one_or_none()

    if not user or not verify_password(credentials.contrasena, user.contrasena_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password"
        )

    await revoke_all_user_tokens(user.id, db)
    tokens = create_token_pair(user.id, db)

    await db.commit()

    return TokenResponse(
        access_token=tokens["access_token"],
        refresh_token=tokens["refresh_token"],
        user=UserResponse.model_validate(user)
    )


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Usuario).where(Usuario.id == int(current_user["user_id"])))
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    return UserResponse.model_validate(user)


@router.post("/refresh", response_model=TokenRefreshResponse)
async def refresh_token(request: TokenRefreshRequest, db: AsyncSession = Depends(get_db)):
    refresh_token_obj = await verify_refresh_token(request.refresh_token, db)
    
    await revoke_refresh_token(request.refresh_token, db)
    
    new_access_token = create_access_token(data={"sub": str(refresh_token_obj.usuario_id)})
    
    return TokenRefreshResponse(
        access_token=new_access_token
    )


@router.post("/logout")
async def logout(request: TokenRefreshRequest, db: AsyncSession = Depends(get_db)):
    await revoke_refresh_token(request.refresh_token, db)
    return {"message": "Logged out successfully"}
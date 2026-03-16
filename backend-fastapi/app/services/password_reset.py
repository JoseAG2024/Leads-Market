import secrets
from datetime import datetime, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from app.models import Usuario, PasswordResetToken
from app.config import settings
from app.utils.auth import get_password_hash


class PasswordResetService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def generate_reset_token(self, correo: str) -> str:
        result = await self.db.execute(
            select(Usuario).where(Usuario.correo == correo)
        )
        user = result.scalar_one_or_none()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No user found with this email"
            )
        
        token = secrets.token_urlsafe(64)
        
        password_reset_token = PasswordResetToken(
            token=token,
            usuario_id=user.id,
            fecha_expiracion=datetime.utcnow() + timedelta(hours=1)
        )
        
        self.db.add(password_reset_token)
        await self.db.commit()
        
        return token

    async def verify_reset_token(self, token: str) -> Usuario:
        result = await self.db.execute(
            select(PasswordResetToken).where(PasswordResetToken.token == token)
        )
        password_reset_token = result.scalar_one_or_none()
        
        if not password_reset_token:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired reset token"
            )
        
        if password_reset_token.usado:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Reset token has already been used"
            )
        
        if password_reset_token.fecha_expiracion < datetime.utcnow():
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Reset token has expired"
            )
        
        result = await self.db.execute(
            select(Usuario).where(Usuario.id == password_reset_token.usuario_id)
        )
        user = result.scalar_one_or_none()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        return user

    async def reset_password(self, token: str, nueva_contrasena: str) -> Usuario:
        user = await self.verify_reset_token(token)
        
        result = await self.db.execute(
            select(PasswordResetToken).where(PasswordResetToken.token == token)
        )
        password_reset_token = result.scalar_one_or_none()
        
        user.contrasena_hash = get_password_hash(nueva_contrasena)
        
        password_reset_token.usado = True
        password_reset_token.fecha_uso = datetime.utcnow()
        
        await self.db.commit()
        await self.db.refresh(user)
        
        return user

    async def revoke_all_user_tokens(self, usuario_id: int) -> None:
        result = await self.db.execute(
            select(PasswordResetToken).where(
                PasswordResetToken.usuario_id == usuario_id,
                PasswordResetToken.usado == False
            )
        )
        tokens = result.scalars().all()
        
        for token in tokens:
            token.usado = True
            token.fecha_uso = datetime.utcnow()
        
        await self.db.commit()


async def get_password_reset_service(db: AsyncSession) -> PasswordResetService:
    return PasswordResetService(db)
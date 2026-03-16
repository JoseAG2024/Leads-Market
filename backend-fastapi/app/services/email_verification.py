import secrets
from datetime import datetime, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from app.models import Usuario, EmailVerificationToken
from app.config import settings


class EmailVerificationService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def generate_verification_token(self, correo: str) -> str:
        result = await self.db.execute(
            select(Usuario).where(Usuario.correo == correo)
        )
        user = result.scalar_one_or_none()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No user found with this email"
            )
        
        if user.email_verificado:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email is already verified"
            )
        
        token = secrets.token_urlsafe(64)
        
        verification_token = EmailVerificationToken(
            token=token,
            usuario_id=user.id,
            fecha_expiracion=datetime.utcnow() + timedelta(hours=24)
        )
        
        self.db.add(verification_token)
        await self.db.commit()
        
        return token

    async def verify_email(self, token: str) -> Usuario:
        result = await self.db.execute(
            select(EmailVerificationToken).where(EmailVerificationToken.token == token)
        )
        verification_token = result.scalar_one_or_none()
        
        if not verification_token:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired verification token"
            )
        
        if verification_token.usado:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Verification token has already been used"
            )
        
        if verification_token.fecha_expiracion < datetime.utcnow():
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Verification token has expired"
            )
        
        result = await self.db.execute(
            select(Usuario).where(Usuario.id == verification_token.usuario_id)
        )
        user = result.scalar_one_or_none()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        user.email_verificado = True
        user.fecha_verificacion = datetime.utcnow()
        
        verification_token.usado = True
        verification_token.fecha_uso = datetime.utcnow()
        
        await self.db.commit()
        await self.db.refresh(user)
        
        return user

    async def revoke_all_user_tokens(self, usuario_id: int) -> None:
        result = await self.db.execute(
            select(EmailVerificationToken).where(
                EmailVerificationToken.usuario_id == usuario_id,
                EmailVerificationToken.usado == False
            )
        )
        tokens = result.scalars().all()
        
        for token in tokens:
            token.usado = True
            token.fecha_uso = datetime.utcnow()
        
        await self.db.commit()

    async def resend_verification_token(self, correo: str) -> str:
        await self.revoke_all_user_tokens_by_email(correo)
        return await self.generate_verification_token(correo)

    async def revoke_all_user_tokens_by_email(self, correo: str) -> None:
        result = await self.db.execute(
            select(Usuario).where(Usuario.correo == correo)
        )
        user = result.scalar_one_or_none()
        
        if user:
            await self.revoke_all_user_tokens(user.id)


async def get_email_verification_service(db: AsyncSession) -> EmailVerificationService:
    return EmailVerificationService(db)
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel, EmailStr, Field
from app.database import get_db
from app.schemas import UserResponse
from app.services.password_reset import get_password_reset_service

router = APIRouter(prefix="/password-reset", tags=["Password Reset"])


class PasswordResetRequest(BaseModel):
    correo: EmailStr


class PasswordResetConfirm(BaseModel):
    token: str
    nueva_contrasena: str = Field(..., min_length=8)


@router.post("/request")
async def request_password_reset(
    request: PasswordResetRequest,
    db: AsyncSession = Depends(get_db)
):
    service = await get_password_reset_service(db)
    
    try:
        token = await service.generate_reset_token(request.correo)
        
        return {
            "message": "Password reset token generated",
            "token": token,
            "note": "In production, this token should be sent via email"
        }
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate reset token"
        )


@router.post("/confirm", response_model=UserResponse)
async def confirm_password_reset(
    confirmation: PasswordResetConfirm,
    db: AsyncSession = Depends(get_db)
):
    service = await get_password_reset_service(db)
    
    try:
        user = await service.reset_password(
            confirmation.token,
            confirmation.nueva_contrasena
        )
        
        return UserResponse.model_validate(user)
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to reset password"
        )


@router.get("/verify/{token}")
async def verify_reset_token(
    token: str,
    db: AsyncSession = Depends(get_db)
):
    service = await get_password_reset_service(db)
    
    try:
        user = await service.verify_reset_token(token)
        
        return {
            "valid": True,
            "user_id": user.id,
            "correo": user.correo
        }
    except HTTPException as e:
        if e.status_code == 401:
            return {
                "valid": False,
                "message": e.detail
            }
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to verify reset token"
        )
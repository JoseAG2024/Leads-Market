from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel, EmailStr, Field
from app.database import get_db
from app.schemas import UserResponse
from app.services.email_verification import get_email_verification_service

router = APIRouter(prefix="/email-verification", tags=["Email Verification"])


class EmailVerificationRequest(BaseModel):
    correo: EmailStr


class EmailVerificationConfirm(BaseModel):
    token: str


@router.post("/request")
async def request_email_verification(
    request: EmailVerificationRequest,
    db: AsyncSession = Depends(get_db)
):
    service = await get_email_verification_service(db)
    
    try:
        token = await service.generate_verification_token(request.correo)
        
        return {
            "message": "Email verification token generated",
            "token": token,
            "note": "In production, this token should be sent via email"
        }
    except HTTPException as e:
        if e.status_code == 400 and "already verified" in e.detail.lower():
            return {
                "message": "Email is already verified",
                "verified": True
            }
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate verification token"
        )


@router.post("/resend")
async def resend_email_verification(
    request: EmailVerificationRequest,
    db: AsyncSession = Depends(get_db)
):
    service = await get_email_verification_service(db)
    
    try:
        token = await service.resend_verification_token(request.correo)
        
        return {
            "message": "Email verification token resent",
            "token": token,
            "note": "In production, this token should be sent via email"
        }
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to resend verification token"
        )


@router.post("/confirm", response_model=UserResponse)
async def confirm_email_verification(
    confirmation: EmailVerificationConfirm,
    db: AsyncSession = Depends(get_db)
):
    service = await get_email_verification_service(db)
    
    try:
        user = await service.verify_email(confirmation.token)
        
        return UserResponse.model_validate(user)
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to verify email"
        )


@router.get("/verify/{token}")
async def verify_email_token(
    token: str,
    db: AsyncSession = Depends(get_db)
):
    service = await get_email_verification_service(db)
    
    try:
        user = await service.verify_email(token)
        
        return {
            "valid": True,
            "verified": True,
            "user_id": user.id,
            "correo": user.correo
        }
    except HTTPException as e:
        if e.status_code == 401:
            return {
                "valid": False,
                "verified": False,
                "message": e.detail
            }
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to verify email token"
        )
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from prometheus_client import make_asgi_app
from app.config import settings
from app.database import engine, Base
from app.routers import auth, leads, plugins, settings as settings_router, password_reset, email_verification, tasks
from app.utils.security import setup_csp

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url="/redoc" if settings.DEBUG else None,
)

app.mount("/metrics", make_asgi_app())


@app.on_event("startup")
async def startup_event():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(
    setup_csp,
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "message": str(exc) if settings.DEBUG else "An error occurred"}
    )


app.include_router(auth.router, prefix=settings.API_V1_PREFIX, tags=["Authentication"])
app.include_router(leads.router, prefix=settings.API_V1_PREFIX, tags=["Leads"])
app.include_router(plugins.router, prefix=settings.API_V1_PREFIX, tags=["Plugins"])
app.include_router(settings_router.router, prefix=settings.API_V1_PREFIX, tags=["Settings"])
app.include_router(password_reset.router, prefix=settings.API_V1_PREFIX, tags=["Password Reset"])
app.include_router(email_verification.router, prefix=settings.API_V1_PREFIX, tags=["Email Verification"])
app.include_router(tasks.router, prefix=settings.API_V1_PREFIX, tags=["Tasks"])


@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": settings.APP_VERSION}


@app.get("/ready")
async def readiness_check():
    return {"status": "ready"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=5000,
        reload=settings.DEBUG,
        access_log=settings.DEBUG,
    )
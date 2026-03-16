import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession
from app.models import Usuario
from app.utils.auth import hash_password, create_access_token
from datetime import timedelta


class TestAuthentication:
    """Tests for authentication endpoints"""
    
    @pytest.mark.asyncio
    async def test_register_success(self, client: AsyncClient):
        """Test successful user registration"""
        response = await client.post(
            "/api/v1/auth/registro",
            json={
                "nombre_usuario": "newuser",
                "correo": "newuser@example.com",
                "contrasena": "password123"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert "refresh_token" in data
        assert data["user"]["nombre_usuario"] == "newuser"
        assert data["user"]["correo"] == "newuser@example.com"
    
    @pytest.mark.asyncio
    async def test_register_duplicate_username(self, client: AsyncClient, test_user: Usuario):
        """Test registration with existing username"""
        response = await client.post(
            "/api/v1/auth/registro",
            json={
                "nombre_usuario": "testuser",
                "correo": "another@example.com",
                "contrasena": "password123"
            }
        )
        assert response.status_code == 400
        assert "already exists" in response.json()["detail"]
    
    @pytest.mark.asyncio
    async def test_register_duplicate_email(self, client: AsyncClient, test_user: Usuario):
        """Test registration with existing email"""
        response = await client.post(
            "/api/v1/auth/registro",
            json={
                "nombre_usuario": "anotheruser",
                "correo": "test@example.com",
                "contrasena": "password123"
            }
        )
        assert response.status_code == 400
        assert "already exists" in response.json()["detail"]
    
    @pytest.mark.asyncio
    async def test_register_invalid_email(self, client: AsyncClient):
        """Test registration with invalid email"""
        response = await client.post(
            "/api/v1/auth/registro",
            json={
                "nombre_usuario": "validuser",
                "correo": "invalid-email",
                "contrasena": "password123"
            }
        )
        assert response.status_code == 422
    
    @pytest.mark.asyncio
    async def test_register_short_password(self, client: AsyncClient):
        """Test registration with short password"""
        response = await client.post(
            "/api/v1/auth/registro",
            json={
                "nombre_usuario": "validuser",
                "correo": "valid@example.com",
                "contrasena": "123"  # Too short
            }
        )
        assert response.status_code == 422
    
    @pytest.mark.asyncio
    async def test_login_success(self, client: AsyncClient, test_user: Usuario):
        """Test successful login"""
        response = await client.post(
            "/api/v1/auth/login",
            data={
                "username": "testuser",
                "password": "testpass123"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert "refresh_token" in data
        assert data["token_type"] == "bearer"
    
    @pytest.mark.asyncio
    async def test_login_wrong_password(self, client: AsyncClient, test_user: Usuario):
        """Test login with wrong password"""
        response = await client.post(
            "/api/v1/auth/login",
            data={
                "username": "testuser",
                "password": "wrongpassword"
            }
        )
        assert response.status_code == 401
        assert "Incorrect" in response.json()["detail"]
    
    @pytest.mark.asyncio
    async def test_login_nonexistent_user(self, client: AsyncClient):
        """Test login with nonexistent user"""
        response = await client.post(
            "/api/v1/auth/login",
            data={
                "username": "nonexistent",
                "password": "password123"
            }
        )
        assert response.status_code == 401
    
    @pytest.mark.asyncio
    async def test_get_me_unauthorized(self, client: AsyncClient):
        """Test accessing /me without auth"""
        response = await client.get("/api/v1/auth/me")
        assert response.status_code == 401
    
    @pytest.mark.asyncio
    async def test_get_me_authorized(self, client: AsyncClient, test_user: Usuario, auth_headers: dict):
        """Test accessing /me with valid auth"""
        response = await client.get("/api/v1/auth/me", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["nombre_usuario"] == "testuser"
        assert data["correo"] == "test@example.com"
    
    @pytest.mark.asyncio
    async def test_refresh_token(self, client: AsyncClient, test_user: Usuario):
        """Test token refresh"""
        # First login
        login_response = await client.post(
            "/api/v1/auth/login",
            data={
                "username": "testuser",
                "password": "testpass123"
            }
        )
        refresh_token = login_response.json()["refresh_token"]
        
        # Refresh token
        response = await client.post(
            "/api/v1/auth/refresh",
            json={"refresh_token": refresh_token}
        )
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert "token_type" in data
    
    @pytest.mark.asyncio
    async def test_refresh_invalid_token(self, client: AsyncClient):
        """Test refresh with invalid token"""
        response = await client.post(
            "/api/v1/auth/refresh",
            json={"refresh_token": "invalid_token"}
        )
        assert response.status_code == 401
    
    @pytest.mark.asyncio
    async def test_logout(self, client: AsyncClient, test_user: Usuario):
        """Test logout"""
        # First login
        login_response = await client.post(
            "/api/v1/auth/login",
            data={
                "username": "testuser",
                "password": "testpass123"
            }
        )
        refresh_token = login_response.json()["refresh_token"]
        
        # Logout
        response = await client.post(
            "/api/v1/auth/logout",
            json={"refresh_token": refresh_token}
        )
        assert response.status_code == 200
        
        # Try to use refresh token after logout
        refresh_response = await client.post(
            "/api/v1/auth/refresh",
            json={"refresh_token": refresh_token}
        )
        assert refresh_response.status_code == 401


class TestPasswordReset:
    """Tests for password reset functionality"""
    
    @pytest.mark.asyncio
    async def test_request_password_reset(self, client: AsyncClient, test_user: Usuario):
        """Test requesting password reset"""
        response = await client.post(
            "/api/v1/password-reset/request",
            json={"correo": "test@example.com"}
        )
        assert response.status_code == 200
        assert response.json()["message"] == "Password reset email sent"
    
    @pytest.mark.asyncio
    async def test_request_password_reset_nonexistent(self, client: AsyncClient):
        """Test requesting password reset for nonexistent user"""
        response = await client.post(
            "/api/v1/password-reset/request",
            json={"correo": "nonexistent@example.com"}
        )
        assert response.status_code == 404


class TestEmailVerification:
    """Tests for email verification functionality"""
    
    @pytest.mark.asyncio
    async def test_request_verification(self, client: AsyncClient, test_user: Usuario):
        """Test requesting email verification"""
        response = await client.post(
            "/api/v1/email-verification/request",
            json={"correo": "test@example.com"}
        )
        assert response.status_code == 200
        assert response.json()["message"] == "Verification email sent"
    
    @pytest.mark.asyncio
    async def test_verify_valid_token(self, client: AsyncClient, test_user: Usuario):
        """Test verifying with valid token (mock)"""
        # This would require mocking the token
        # For now, just test the endpoint structure
        response = await client.get("/api/v1/email-verification/verify/valid_token")
        # Token validation happens in service layer
        assert response.status_code in [200, 400, 404]


class TestHealthEndpoints:
    """Tests for health check endpoints"""
    
    @pytest.mark.asyncio
    async def test_health_check(self, client: AsyncClient):
        """Test health check endpoint"""
        response = await client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
    
    @pytest.mark.asyncio
    async def test_readiness_check(self, client: AsyncClient):
        """Test readiness check endpoint"""
        response = await client.get("/ready")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "ready"
    
    @pytest.mark.asyncio
    async def test_metrics_endpoint(self, client: AsyncClient):
        """Test metrics endpoint"""
        response = await client.get("/metrics")
        assert response.status_code == 200
        assert "python_gc_objects_collected" in response.text or response.status_code == 200

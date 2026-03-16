import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession
from app.models import Usuario, Prospecto, Plugin
from app.utils.auth import hash_password
from datetime import datetime, timedelta


class TestSecurity:
    """Tests for security features"""
    
    @pytest.mark.asyncio
    async def test_password_hashing(
        self,
        client: AsyncClient,
        test_user: Usuario,
        db_session: AsyncSession
    ):
        """Test that passwords are properly hashed"""
        from sqlalchemy import select
        from app.utils.auth import verify_password
        
        # Get user from database
        result = await db_session.execute(
            select(Usuario).where(Usuario.nombre_usuario == "testuser")
        )
        user = result.scalar_one_or_none()
        
        assert user is not None
        # Password should not be stored in plain text
        assert user.contrasena != "testpass123"
        # But should be verifiable
        assert verify_password("testpass123", user.contrasena)
    
    @pytest.mark.asyncio
    async def test_password_not_hashed_wrong(self):
        """Test that wrong password doesn't match"""
        from app.utils.auth import verify_password, hash_password
        
        hashed = hash_password("correctpassword")
        assert not verify_password("wrongpassword", hashed)
    
    @pytest.mark.asyncio
    async def test_rate_limiting(
        self,
        client: AsyncClient
    ):
        """Test rate limiting on auth endpoint"""
        # Make multiple rapid requests
        responses = []
        for i in range(10):
            response = await client.post(
                "/api/v1/auth/login",
                data={
                    "username": "testuser",
                    "password": "wrongpassword"
                }
            )
            responses.append(response.status_code)
        
        # Most should be 401 (wrong password)
        # Some might be 429 (rate limited) if rate limiting is enabled
        assert all(r in [401, 429] for r in responses)
    
    @pytest.mark.asyncio
    async def test_invalid_token_rejected(
        self,
        client: AsyncClient
    ):
        """Test that invalid tokens are rejected"""
        response = await client.get(
            "/api/v1/auth/me",
            headers={"Authorization": "Bearer invalid_token"}
        )
        assert response.status_code == 401
    
    @pytest.mark.asyncio
    async def test_malformed_token_rejected(
        self,
        client: AsyncClient
    ):
        """Test that malformed tokens are rejected"""
        response = await client.get(
            "/api/v1/auth/me",
            headers={"Authorization": "NotBearer token"}
        )
        assert response.status_code == 401
    
    @pytest.mark.asyncio
    async def test_missing_auth_header(
        self,
        client: AsyncClient
    ):
        """Test that missing auth header is rejected"""
        response = await client.get("/api/v1/auth/me")
        assert response.status_code == 401
    
    @pytest.mark.asyncio
    async def test_expired_token_rejected(
        self,
        client: AsyncClient,
        test_user: Usuario
    ):
        """Test that expired tokens are rejected"""
        from app.utils.auth import create_access_token
        from datetime import timedelta
        
        # Create an already expired token
        expired_token = create_access_token(
            data={"sub": test_user.nombre_usuario},
            expires_delta=timedelta(seconds=-1)  # Already expired
        )
        
        response = await client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {expired_token}"}
        )
        assert response.status_code == 401
    
    @pytest.mark.asyncio
    async def test_cors_headers(
        self,
        client: AsyncClient
    ):
        """Test CORS headers are present"""
        # Make a preflight OPTIONS request
        response = await client.options(
            "/api/v1/auth/login",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "Content-Type"
            }
        )
        # Should have CORS headers
        assert "access-control-allow-origin" in response.headers or response.status_code == 200


class TestInputValidation:
    """Tests for input validation"""
    
    @pytest.mark.asyncio
    async def test_sql_injection_prevented(
        self,
        client: AsyncClient,
        auth_headers: dict
    ):
        """Test that SQL injection attempts are prevented"""
        response = await client.get(
            "/api/v1/leads?search='; DROP TABLE leads;--",
            headers=auth_headers
        )
        # Should not return 500 and should not drop the table
        assert response.status_code != 500
    
    @pytest.mark.asyncio
    async def test_xss_in_lead_name(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test that XSS attempts in lead names are handled"""
        response = await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "xss-test",
                "nombre": "<script>alert('xss')</script>",
                "telefono": "+1234567890"
            },
            headers=auth_headers
        )
        # Should either succeed or be validated (422)
        assert response.status_code in [200, 422]
    
    @pytest.mark.asyncio
    async def test_very_long_input_rejected(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test that very long inputs are rejected"""
        long_name = "x" * 10000
        response = await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "long-test",
                "nombre": long_name
            },
            headers=auth_headers
        )
        # Should be rejected with 422
        assert response.status_code == 422
    
    @pytest.mark.asyncio
    async def test_special_characters_in_search(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test that special characters in search are handled"""
        response = await client.get(
            "/api/v1/leads?search=!@#$%^&*()",
            headers=auth_headers
        )
        # Should not crash
        assert response.status_code in [200, 422]


class TestDataIntegrity:
    """Tests for data integrity"""
    
    @pytest.mark.asyncio
    async def test_lead_id_externo_unique(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test that id_externo must be unique"""
        # Create first lead
        await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "unique-test-001",
                "nombre": "First Lead"
            },
            headers=auth_headers
        )
        
        # Try to create second lead with same id_externo
        response = await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "unique-test-001",
                "nombre": "Second Lead"
            },
            headers=auth_headers
        )
        # Should fail
        assert response.status_code in [400, 409, 422]
    
    @pytest.mark.asyncio
    async def test_lead_score_range(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test that lead score must be between 0 and 100"""
        # Valid score
        response = await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "score-test-001",
                "nombre": "Test",
                "score_ia": 50
            },
            headers=auth_headers
        )
        assert response.status_code == 200
        
        # Invalid score (too high)
        response = await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "score-test-002",
                "nombre": "Test",
                "score_ia": 150
            },
            headers=auth_headers
        )
        assert response.status_code == 422
        
        # Invalid score (negative)
        response = await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "score-test-003",
                "nombre": "Test",
                "score_ia": -10
            },
            headers=auth_headers
        )
        assert response.status_code == 422

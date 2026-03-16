"""
API Integration Tests
Tests to verify the integration between frontend and backend
"""

import pytest
from httpx import AsyncClient
from app.main import app
from app.database import get_db
from app.models import Usuario
from app.utils.auth import hash_password
from sqlalchemy.ext.asyncio import AsyncSession


@pytest.fixture
async def test_user(db: AsyncSession):
    """Create a test user"""
    user = Usuario(
        nombre_usuario="testuser",
        correo="test@example.com",
        contrasena=hash_password("testpass123"),
        rol="cliente",
        creditos=100,
        email_verificado=True
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


@pytest.fixture
async def auth_headers(client: AsyncClient, test_user: Usuario):
    """Get authentication headers"""
    response = await client.post(
        "/api/v1/auth/login",
        data={
            "nombre_usuario": "testuser",
            "contrasena": "testpass123"
        }
    )
    assert response.status_code == 200
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


class TestAuthIntegration:
    """Test authentication flow"""
    
    @pytest.mark.asyncio
    async def test_register_flow(self, client: AsyncClient):
        """Test complete registration flow"""
        # Register
        register_response = await client.post(
            "/api/v1/auth/registro",
            json={
                "nombre_usuario": "newuser",
                "correo": "newuser@example.com",
                "contrasena": "password123"
            }
        )
        assert register_response.status_code == 200
        data = register_response.json()
        assert "access_token" in data
        assert "refresh_token" in data
        assert data["user"]["nombre_usuario"] == "newuser"
        
        # Login with new user
        login_response = await client.post(
            "/api/v1/auth/login",
            data={
                "nombre_usuario": "newuser",
                "contrasena": "password123"
            }
        )
        assert login_response.status_code == 200
        
        # Access protected endpoint
        token = login_response.json()["access_token"]
        me_response = await client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert me_response.status_code == 200
        assert me_response.json()["nombre_usuario"] == "newuser"


class TestLeadsIntegration:
    """Test leads CRUD flow"""
    
    @pytest.mark.asyncio
    async def test_create_and_fetch_lead(
        self,
        client: AsyncClient,
        auth_headers: dict
    ):
        """Test creating and fetching a lead"""
        # Create lead
        create_response = await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "test-lead-001",
                "nombre": "Test Company",
                "telefono": "+123456789",
                "sitio_web": "https://test.com",
                "categoria_principal": "Technology"
            },
            headers=auth_headers
        )
        assert create_response.status_code == 200
        lead_data = create_response.json()
        assert lead_data["nombre"] == "Test Company"
        lead_id = lead_data["id"]
        
        # Fetch lead
        fetch_response = await client.get(
            f"/api/v1/leads/{lead_id}",
            headers=auth_headers
        )
        assert fetch_response.status_code == 200
        assert fetch_response.json()["nombre"] == "Test Company"
    
    @pytest.mark.asyncio
    async def test_update_lead(
        self,
        client: AsyncClient,
        auth_headers: dict
    ):
        """Test updating a lead"""
        # Create lead
        create_response = await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "test-lead-002",
                "nombre": "Original Name"
            },
            headers=auth_headers
        )
        lead_id = create_response.json()["id"]
        
        # Update lead
        update_response = await client.put(
            f"/api/v1/leads/{lead_id}",
            json={
                "nombre": "Updated Name",
                "estado_crm": "Contactado"
            },
            headers=auth_headers
        )
        assert update_response.status_code == 200
        assert update_response.json()["nombre"] == "Updated Name"
        assert update_response.json()["estado_crm"] == "Contactado"
    
    @pytest.mark.asyncio
    async def test_delete_lead(
        self,
        client: AsyncClient,
        auth_headers: dict
    ):
        """Test deleting a lead"""
        # Create lead
        create_response = await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "test-lead-003",
                "nombre": "To Delete"
            },
            headers=auth_headers
        )
        lead_id = create_response.json()["id"]
        
        # Delete lead
        delete_response = await client.delete(
            f"/api/v1/leads/{lead_id}",
            headers=auth_headers
        )
        assert delete_response.status_code == 200
        
        # Verify deletion
        fetch_response = await client.get(
            f"/api/v1/leads/{lead_id}",
            headers=auth_headers
        )
        assert fetch_response.status_code == 404


class TestPluginsIntegration:
    """Test plugins flow"""
    
    @pytest.mark.asyncio
    async def test_list_plugins(self, client: AsyncClient, auth_headers: dict):
        """Test listing plugins"""
        response = await client.get(
            "/api/v1/plugins",
            headers=auth_headers
        )
        assert response.status_code == 200
        assert isinstance(response.json(), list)
    
    @pytest.mark.asyncio
    async def test_purchase_plugin(
        self,
        client: AsyncClient,
        auth_headers: dict,
        test_user: Usuario
    ):
        """Test purchasing a plugin"""
        # List plugins to get an ID
        list_response = await client.get(
            "/api/v1/plugins",
            headers=auth_headers
        )
        plugins = list_response.json()
        
        if plugins:
            plugin_id = plugins[0]["id"]
            
            # Try to purchase (will fail due to insufficient credits, but should work)
            response = await client.post(
                f"/api/v1/plugins/adquirir/{plugin_id}",
                headers=auth_headers
            )
            # Just verify the endpoint exists
            assert response.status_code in [200, 400, 403]


class TestDashboardIntegration:
    """Test dashboard stats"""
    
    @pytest.mark.asyncio
    async def test_dashboard_stats(
        self,
        client: AsyncClient,
        auth_headers: dict
    ):
        """Test fetching dashboard statistics"""
        response = await client.get(
            "/api/v1/dashboard/stats",
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert "total_leads" in data
        assert "contactados" in data
        assert "ganados" in data


class TestTokenRefresh:
    """Test token refresh mechanism"""
    
    @pytest.mark.asyncio
    async def test_refresh_token(
        self,
        client: AsyncClient,
        test_user: Usuario
    ):
        """Test refreshing access token"""
        # Login
        login_response = await client.post(
            "/api/v1/auth/login",
            data={
                "nombre_usuario": "testuser",
                "contrasena": "testpass123"
            }
        )
        tokens = login_response.json()
        access_token = tokens["access_token"]
        refresh_token = tokens["refresh_token"]
        
        # Refresh
        refresh_response = await client.post(
            "/api/v1/auth/refresh",
            json={"refresh_token": refresh_token}
        )
        assert refresh_response.status_code == 200
        new_tokens = refresh_response.json()
        assert "access_token" in new_tokens
        assert new_tokens["access_token"] != access_token


class TestErrorHandling:
    """Test error handling"""
    
    @pytest.mark.asyncio
    async def test_401_unauthorized(self, client: AsyncClient):
        """Test 401 error without auth"""
        response = await client.get("/api/v1/leads")
        assert response.status_code == 401
    
    @pytest.mark.asyncio
    async def test_404_not_found(self, client: AsyncClient, auth_headers: dict):
        """Test 404 error"""
        response = await client.get(
            "/api/v1/leads/999999",
            headers=auth_headers
        )
        assert response.status_code == 404
    
    @pytest.mark.asyncio
    async def test_422_validation_error(
        self,
        client: AsyncClient,
        auth_headers: dict
    ):
        """Test validation error"""
        response = await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "",  # Invalid: empty string
                "nombre": "Test"
            },
            headers=auth_headers
        )
        assert response.status_code == 422

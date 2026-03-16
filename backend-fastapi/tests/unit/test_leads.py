import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession
from app.models import Prospecto, Usuario


class TestLeadsCRUD:
    """Tests for Leads CRUD operations"""
    
    @pytest.mark.asyncio
    async def test_create_lead(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test creating a new lead"""
        response = await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "test-lead-001",
                "nombre": "Test Company",
                "telefono": "+123456789",
                "sitio_web": "https://test.com",
                "categoria_principal": "Technology",
                "ciudad": "Mexico City",
                "pais": "Mexico",
                "calificacion": 4.5,
                "total_resenas": 100,
                "score_ia": 75,
                "estado_enriquecimiento": "Crudo",
                "estado_crm": "Nuevo",
                "gasta_en_ads": True
            },
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert data["nombre"] == "Test Company"
        assert data["telefono"] == "+123456789"
        assert data["score_ia"] == 75
        assert data["estado_crm"] == "Nuevo"
    
    @pytest.mark.asyncio
    async def test_get_leads_list(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test getting leads list"""
        response = await client.get("/api/v1/leads", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert "items" in data
        assert "total" in data
        assert "page" in data
        assert "total_pages" in data
    
    @pytest.mark.asyncio
    async def test_get_leads_with_pagination(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test leads pagination"""
        response = await client.get(
            "/api/v1/leads?page=1&per_page=10",
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert len(data["items"]) <= 10
    
    @pytest.mark.asyncio
    async def test_get_leads_with_filters(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test leads filtering"""
        response = await client.get(
            "/api/v1/leads?search=Test&min_score=50&estado_crm=Nuevo",
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert "items" in data
    
    @pytest.mark.asyncio
    async def test_get_single_lead(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test getting a single lead"""
        # First create a lead
        create_response = await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "test-lead-002",
                "nombre": "Single Test Company"
            },
            headers=auth_headers
        )
        lead_id = create_response.json()["id"]
        
        # Get the lead
        response = await client.get(
            f"/api/v1/leads/{lead_id}",
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == lead_id
        assert data["nombre"] == "Single Test Company"
    
    @pytest.mark.asyncio
    async def test_get_nonexistent_lead(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test getting nonexistent lead"""
        response = await client.get(
            "/api/v1/leads/999999",
            headers=auth_headers
        )
        assert response.status_code == 404
    
    @pytest.mark.asyncio
    async def test_update_lead(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test updating a lead"""
        # First create a lead
        create_response = await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "test-lead-003",
                "nombre": "Original Name"
            },
            headers=auth_headers
        )
        lead_id = create_response.json()["id"]
        
        # Update the lead
        response = await client.put(
            f"/api/v1/leads/{lead_id}",
            json={
                "nombre": "Updated Name",
                "estado_crm": "Contactado",
                "score_ia": 85
            },
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert data["nombre"] == "Updated Name"
        assert data["estado_crm"] == "Contactado"
        assert data["score_ia"] == 85
    
    @pytest.mark.asyncio
    async def test_delete_lead(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test deleting a lead"""
        # First create a lead
        create_response = await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "test-lead-004",
                "nombre": "To Delete"
            },
            headers=auth_headers
        )
        lead_id = create_response.json()["id"]
        
        # Delete the lead
        response = await client.delete(
            f"/api/v1/leads/{lead_id}",
            headers=auth_headers
        )
        assert response.status_code == 200
        
        # Verify deletion
        get_response = await client.get(
            f"/api/v1/leads/{lead_id}",
            headers=auth_headers
        )
        assert get_response.status_code == 404
    
    @pytest.mark.asyncio
    async def test_create_lead_unauthorized(self, client: AsyncClient):
        """Test creating lead without auth"""
        response = await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "test-lead-005",
                "nombre": "Unauthorized Lead"
            }
        )
        assert response.status_code == 401
    
    @pytest.mark.asyncio
    async def test_leads_list_unauthorized(self, client: AsyncClient):
        """Test getting leads list without auth"""
        response = await client.get("/api/v1/leads")
        assert response.status_code == 401


class TestDashboardStats:
    """Tests for dashboard statistics"""
    
    @pytest.mark.asyncio
    async def test_get_dashboard_stats(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test getting dashboard statistics"""
        response = await client.get(
            "/api/v1/dashboard/stats",
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert "total_leads" in data
        assert "contactados" in data
        assert "ganados" in data
        assert "calientes" in data
        assert "tibios" in data
        assert "frios" in data


class TestLeadsValidation:
    """Tests for leads input validation"""
    
    @pytest.mark.asyncio
    async def test_create_lead_invalid_score(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test creating lead with invalid score"""
        response = await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "test-lead-006",
                "nombre": "Test",
                "score_ia": 150  # Invalid: > 100
            },
            headers=auth_headers
        )
        assert response.status_code == 422
    
    @pytest.mark.asyncio
    async def test_create_lead_missing_required(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test creating lead without required fields"""
        response = await client.post(
            "/api/v1/leads",
            json={
                "nombre": "Test Company"
                # Missing id_externo
            },
            headers=auth_headers
        )
        assert response.status_code == 422
    
    @pytest.mark.asyncio
    async def test_create_lead_invalid_phone(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test creating lead with invalid phone format"""
        response = await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "test-lead-007",
                "nombre": "Test",
                "telefono": "not-a-phone"  # Invalid format
            },
            headers=auth_headers
        )
        assert response.status_code == 422

import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession
from app.models import Plugin, Usuario
from app.utils.auth import hash_password


class TestPlugins:
    """Tests for Plugins endpoints"""
    
    @pytest.mark.asyncio
    async def test_get_plugins_list(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test getting plugins list"""
        response = await client.get("/api/v1/plugins", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
    
    @pytest.mark.asyncio
    async def test_get_plugin_menus(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test getting plugin menus"""
        response = await client.get(
            "/api/v1/plugins/menus",
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
    
    @pytest.mark.asyncio
    async def test_get_notifications(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test getting notifications"""
        response = await client.get(
            "/api/v1/plugins/notificaciones",
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
    
    @pytest.mark.asyncio
    async def test_mark_notification_read(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test marking notification as read"""
        response = await client.patch(
            "/api/v1/plugins/notificaciones/1/leer",
            headers=auth_headers
        )
        # May return 200 or 404 if notification doesn't exist
        assert response.status_code in [200, 404]
    
    @pytest.mark.asyncio
    async def test_get_transactions(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test getting transaction history"""
        response = await client.get(
            "/api/v1/plugins/billetera/historial",
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
    
    @pytest.mark.asyncio
    async def test_get_activity(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test getting activity log"""
        response = await client.get(
            "/api/v1/plugins/actividad",
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
    
    @pytest.mark.asyncio
    async def test_create_interaction(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test creating interaction"""
        response = await client.post(
            "/api/v1/plugins/crm/interacciones",
            json={
                "prospecto_id": 1,
                "contenido": "Test note",
                "tipo": "Nota"
            },
            headers=auth_headers
        )
        # May return 200 or 404 if prospect doesn't exist
        assert response.status_code in [200, 404, 422]
    
    @pytest.mark.asyncio
    async def test_get_lead_interactions(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test getting lead interactions"""
        response = await client.get(
            "/api/v1/plugins/crm/interacciones/1",
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)


class TestSettings:
    """Tests for Settings endpoints"""
    
    @pytest.mark.asyncio
    async def test_get_public_settings(
        self,
        client: AsyncClient
    ):
        """Test getting public settings"""
        response = await client.get("/api/v1/settings/public")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, dict)
    
    @pytest.mark.asyncio
    async def test_get_global_settings(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test getting global settings (admin only)"""
        response = await client.get(
            "/api/v1/settings/global",
            headers=auth_headers
        )
        # May return 403 if not admin
        assert response.status_code in [200, 403]
    
    @pytest.mark.asyncio
    async def test_get_ai_config(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test getting AI configuration"""
        response = await client.get(
            "/api/v1/settings/ai",
            headers=auth_headers
        )
        # May return 403 if not admin
        assert response.status_code in [200, 403]

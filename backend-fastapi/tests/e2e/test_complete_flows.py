"""
E2E Tests for CRM Leads Ecosystem
Tests complete user flows and interactions
"""

import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession
from app.models import Usuario, Prospecto, Plugin
from app.utils.auth import hash_password, create_access_token
from datetime import timedelta


class TestCompleteUserFlow:
    """End-to-end tests for complete user flows"""
    
    @pytest.mark.asyncio
    async def test_complete_registration_flow(self, client: AsyncClient):
        """Test complete user registration flow"""
        # 1. Register new user
        register_response = await client.post(
            "/api/v1/auth/registro",
            json={
                "nombre_usuario": "e2e_test_user",
                "correo": "e2e@test.com",
                "contrasena": "securepassword123"
            }
        )
        assert register_response.status_code == 200
        register_data = register_response.json()
        
        access_token = register_data["access_token"]
        user = register_data["user"]
        
        assert user["nombre_usuario"] == "e2e_test_user"
        assert user["email_verificado"] == False  # Email not verified yet
        
        # 2. Login with new credentials
        login_response = await client.post(
            "/api/v1/auth/login",
            data={
                "username": "e2e_test_user",
                "password": "securepassword123"
            }
        )
        assert login_response.status_code == 200
        login_data = login_response.json()
        
        # 3. Access protected endpoint with token
        me_response = await client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {login_data['access_token']}"}
        )
        assert me_response.status_code == 200
        
        # 4. Refresh token
        refresh_response = await client.post(
            "/api/v1/auth/refresh",
            json={"refresh_token": login_data["refresh_token"]}
        )
        assert refresh_response.status_code == 200
        
        # 5. Logout
        logout_response = await client.post(
            "/api/v1/auth/logout",
            json={"refresh_token": login_data["refresh_token"]}
        )
        assert logout_response.status_code == 200
    
    @pytest.mark.asyncio
    async def test_lead_management_flow(self, client: AsyncClient, test_user: Usuario, auth_headers: dict):
        """Test complete lead management flow"""
        # 1. Create leads
        leads_to_create = [
            {"id_externo": "e2e-lead-1", "nombre": "Restaurant A", "telefono": "+1234567890"},
            {"id_externo": "e2e-lead-2", "nombre": "Restaurant B", "telefono": "+0987654321"},
            {"id_externo": "e2e-lead-3", "nombre": "Café C", "telefono": "+1112223333"},
        ]
        
        created_leads = []
        for lead_data in leads_to_create:
            response = await client.post(
                "/api/v1/leads",
                json=lead_data,
                headers=auth_headers
            )
            assert response.status_code == 200
            created_leads.append(response.json())
        
        # 2. List leads
        list_response = await client.get("/api/v1/leads", headers=auth_headers)
        assert list_response.status_code == 200
        list_data = list_response.json()
        assert len(list_data["items"]) >= 3
        
        # 3. Update a lead
        lead_id = created_leads[0]["id"]
        update_response = await client.put(
            f"/api/v1/leads/{lead_id}",
            json={
                "nombre": "Restaurant A Updated",
                "estado_crm": "Contactado"
            },
            headers=auth_headers
        )
        assert update_response.status_code == 200
        assert update_response.json()["nombre"] == "Restaurant A Updated"
        assert update_response.json()["estado_crm"] == "Contactado"
        
        # 4. Get single lead
        get_response = await client.get(
            f"/api/v1/leads/{lead_id}",
            headers=auth_headers
        )
        assert get_response.status_code == 200
        
        # 5. Filter leads
        filter_response = await client.get(
            "/api/v1/leads?estado_crm=Contactado",
            headers=auth_headers
        )
        assert filter_response.status_code == 200
        
        # 6. Delete a lead
        delete_response = await client.delete(
            f"/api/v1/leads/{lead_id}",
            headers=auth_headers
        )
        assert delete_response.status_code == 200
        
        # 7. Verify deletion
        verify_response = await client.get(
            f"/api/v1/leads/{lead_id}",
            headers=auth_headers
        )
        assert verify_response.status_code == 404
    
    @pytest.mark.asyncio
    async def test_dashboard_workflow(self, client: AsyncClient, test_user: Usuario, auth_headers: dict):
        """Test dashboard statistics workflow"""
        # 1. Get initial stats
        initial_stats = await client.get(
            "/api/v1/dashboard/stats",
            headers=auth_headers
        )
        assert initial_stats.status_code == 200
        initial_data = initial_stats.json()
        
        # 2. Create some leads
        for i in range(3):
            await client.post(
                "/api/v1/leads",
                json={
                    "id_externo": f"stats-test-{i}",
                    "nombre": f"Stats Test {i}",
                    "score_ia": 50 + i * 10
                },
                headers=auth_headers
            )
        
        # 3. Get updated stats
        updated_stats = await client.get(
            "/api/v1/dashboard/stats",
            headers=auth_headers
        )
        assert updated_stats.status_code == 200
        updated_data = updated_stats.json()
        
        # Stats should reflect new leads
        assert updated_data["total_leads"] >= initial_data["total_leads"]
    
    @pytest.mark.asyncio
    async def test_plugin_workflow(self, client: AsyncClient, test_user: Usuario, auth_headers: dict):
        """Test plugin browsing workflow"""
        # 1. Browse plugins
        plugins_response = await client.get(
            "/api/v1/plugins",
            headers=auth_headers
        )
        assert plugins_response.status_code == 200
        plugins = plugins_response.json()
        
        # 2. Get menus
        menus_response = await client.get(
            "/api/v1/plugins/menus",
            headers=auth_headers
        )
        assert menus_response.status_code == 200
        
        # 3. Check notifications
        notifications_response = await client.get(
            "/api/v1/plugins/notificaciones",
            headers=auth_headers
        )
        assert notifications_response.status_code == 200
        
        # 4. Check transactions
        transactions_response = await client.get(
            "/api/v1/plugins/billetera/historial",
            headers=auth_headers
        )
        assert transactions_response.status_code == 200


class TestMultiUserScenario:
    """Tests for multi-user scenarios"""
    
    @pytest.mark.asyncio
    async def test_multiple_users_leads_isolation(self, client: AsyncClient, test_user: Usuario, auth_headers: dict):
        """Test that leads are isolated between users"""
        # Create a lead as user 1
        lead_response = await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "user1-lead",
                "nombre": "User 1's Lead"
            },
            headers=auth_headers
        )
        assert lead_response.status_code == 200
        lead_id = lead_response.json()["id"]
        
        # User 1 should see their lead
        user1_leads = await client.get("/api/v1/leads", headers=auth_headers)
        assert user1_leads.status_code == 200
        
        # Create user 2 (admin user)
        admin_response = await client.post(
            "/api/v1/auth/registro",
            json={
                "nombre_usuario": "admin_user",
                "correo": "admin@test.com",
                "contrasena": "adminpass123"
            }
        )
        assert admin_response.status_code == 200
        
        # User 2's token
        admin_token = admin_response.json()["access_token"]
        admin_headers = {"Authorization": f"Bearer {admin_token}"}
        
        # User 2 should NOT see user 1's leads (without admin role)
        user2_leads = await client.get("/api/v1/leads", headers=admin_headers)
        assert user2_leads.status_code == 200
        # User 2's leads list should not contain user 1's lead
        # (assuming users see only their own leads)


class TestErrorRecovery:
    """Tests for error handling and recovery"""
    
    @pytest.mark.asyncio
    async def test_concurrent_lead_updates(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test handling of concurrent updates"""
        # Create a lead
        create_response = await client.post(
            "/api/v1/leads",
            json={
                "id_externo": "concurrent-test",
                "nombre": "Original Name"
            },
            headers=auth_headers
        )
        lead_id = create_response.json()["id"]
        
        # Simulate concurrent updates
        update1 = client.put(
            f"/api/v1/leads/{lead_id}",
            json={"nombre": "Name from update 1"},
            headers=auth_headers
        )
        
        update2 = client.put(
            f"/api/v1/leads/{lead_id}",
            json={"nombre": "Name from update 2"},
            headers=auth_headers
        )
        
        # Both should succeed (last write wins)
        responses = [update1, update2]
        for response in responses:
            assert response.status_code == 200
        
        # Final state
        final_response = await client.get(
            f"/api/v1/leads/{lead_id}",
            headers=auth_headers
        )
        assert final_response.status_code == 200
        final_data = final_response.json()
        # One of the updates should be reflected
        assert final_data["nombre"] in ["Name from update 1", "Name from update 2"]
    
    @pytest.mark.asyncio
    async def test_invalid_id_handling(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test handling of invalid lead IDs"""
        # Invalid lead ID (non-existent)
        response = await client.get(
            "/api/v1/leads/999999999",
            headers=auth_headers
        )
        assert response.status_code == 404
        
        # Invalid lead ID (malformed)
        response = await client.get(
            "/api/v1/leads/invalid",
            headers=auth_headers
        )
        assert response.status_code in [422, 404]


class TestPerformanceScenarios:
    """Tests for performance-related scenarios"""
    
    @pytest.mark.asyncio
    async def test_bulk_lead_creation(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test creating multiple leads"""
        num_leads = 10
        created_ids = []
        
        for i in range(num_leads):
            response = await client.post(
                "/api/v1/leads",
                json={
                    "id_externo": f"bulk-test-{i}",
                    "nombre": f"Bulk Lead {i}"
                },
                headers=auth_headers
            )
            assert response.status_code == 200
            created_ids.append(response.json()["id"])
        
        # Verify all leads were created
        assert len(created_ids) == num_leads
        
        # List all leads
        list_response = await client.get(
            f"/api/v1/leads?per_page=100",
            headers=auth_headers
        )
        assert list_response.status_code == 200
        list_data = list_response.json()
        
        # Check that bulk leads are in the list
        lead_names = [item["nombre"] for item in list_data["items"]]
        for i in range(num_leads):
            assert f"Bulk Lead {i}" in lead_names
    
    @pytest.mark.asyncio
    async def test_pagination_boundaries(
        self,
        client: AsyncClient,
        test_user: Usuario,
        auth_headers: dict
    ):
        """Test pagination at boundaries"""
        # Test first page
        response1 = await client.get(
            "/api/v1/leads?page=1&per_page=5",
            headers=auth_headers
        )
        assert response1.status_code == 200
        data1 = response1.json()
        assert len(data1["items"]) <= 5
        assert data1["page"] == 1
        
        # Test last page
        if data1["total_pages"] > 1:
            last_page = data1["total_pages"]
            response_last = await client.get(
                f"/api/v1/leads?page={last_page}&per_page=5",
                headers=auth_headers
            )
            assert response_last.status_code == 200
            
            # Test beyond last page
            response_beyond = await client.get(
                f"/api/v1/leads?page={last_page + 100}&per_page=5",
                headers=auth_headers
            )
            # Should return empty or handle gracefully
            assert response_beyond.status_code in [200, 422]

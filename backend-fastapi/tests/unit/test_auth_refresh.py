import pytest
from fastapi.testclient import TestClient
from datetime import timedelta


def test_register_user_with_refresh_token(client):
    response = client.post(
        "/api/v1/auth/registro",
        json={
            "nombre_usuario": "newuser_with_refresh",
            "correo": "newuser_with_refresh@example.com",
            "contrasena": "Password123!"
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert len(data["refresh_token"]) > 30
    assert data["user"]["nombre_usuario"] == "newuser_with_refresh"


def test_login_with_refresh_token(client):
    client.post(
        "/api/v1/auth/registro",
        json={
            "nombre_usuario": "login_refresh_user",
            "correo": "login_refresh@example.com",
            "contrasena": "Password123!"
        }
    )
    
    response = client.post(
        "/api/v1/auth/login",
        json={
            "nombre_usuario": "login_refresh_user",
            "contrasena": "Password123!"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert len(data["refresh_token"]) > 30


def test_refresh_access_token(client, auth_headers):
    response = client.post(
        "/api/v1/auth/registro",
        json={
            "nombre_usuario": "refresh_test_user",
            "correo": "refresh_test@example.com",
            "contrasena": "Password123!"
        }
    )
    
    register_data = response.json()
    refresh_token = register_data["refresh_token"]
    
    refresh_response = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": refresh_token}
    )
    assert refresh_response.status_code == 200
    new_access_token = refresh_response.json()["access_token"]
    assert new_access_token is not None
    assert new_access_token != register_data["access_token"]


def test_refresh_with_invalid_token(client):
    response = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": "invalid_token_here"}
    )
    assert response.status_code == 401


def test_logout(client):
    response = client.post(
        "/api/v1/auth/registro",
        json={
            "nombre_usuario": "logout_test_user",
            "correo": "logout_test@example.com",
            "contrasena": "Password123!"
        }
    )
    
    register_data = response.json()
    refresh_token = register_data["refresh_token"]
    
    logout_response = client.post(
        "/api/v1/auth/logout",
        json={"refresh_token": refresh_token}
    )
    assert logout_response.status_code == 200
    
    second_refresh_response = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": refresh_token}
    )
    assert second_refresh_response.status_code == 401


def test_login_revokes_old_tokens(client):
    client.post(
        "/api/v1/auth/registro",
        json={
            "nombre_usuario": "revoke_test_user",
            "correo": "revoke_test@example.com",
            "contrasena": "Password123!"
        }
    )
    
    login_response1 = client.post(
        "/api/v1/auth/login",
        json={
            "nombre_usuario": "revoke_test_user",
            "contrasena": "Password123!"
        }
    )
    
    old_refresh_token = login_response1.json()["refresh_token"]
    
    login_response2 = client.post(
        "/api/v1/auth/login",
        json={
            "nombre_usuario": "revoke_test_user",
            "contrasena": "Password123!"
        }
    )
    
    new_refresh_token = login_response2.json()["refresh_token"]
    
    assert new_refresh_token != old_refresh_token
    
    refresh_old = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": old_refresh_token}
    )
    assert refresh_old.status_code == 401
    
    refresh_new = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": new_refresh_token}
    )
    assert refresh_new.status_code == 200
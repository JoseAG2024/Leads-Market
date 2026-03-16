# API Integration Layer
# This module provides a typed and validated API client for the CRM Leads Ecosystem

from typing import Optional, List, Any
from dataclasses import dataclass
from enum import Enum
import httpx
from pydantic import BaseModel, Field

# API Configuration
API_BASE_URL = "http://localhost:5000/api/v1"
API_TIMEOUT = 30.0

class HTTPMethod(str, Enum):
    GET = "GET"
    POST = "POST"
    PUT = "PUT"
    PATCH = "PATCH"
    DELETE = "DELETE"

class APIError(Exception):
    """Custom exception for API errors"""
    def __init__(self, message: str, status_code: Optional[int] = None, data: Optional[dict] = None):
        self.message = message
        self.status_code = status_code
        self.data = data
        super().__init__(self.message)

@dataclass
class APIResponse:
    """Standard API response wrapper"""
    success: bool
    data: Optional[Any] = None
    error: Optional[str] = None
    status_code: Optional[int] = None

class APIClient:
    """Async HTTP client with authentication and error handling"""
    
    def __init__(
        self,
        base_url: str = API_BASE_URL,
        timeout: float = API_TIMEOUT,
        access_token: Optional[str] = None
    ):
        self.base_url = base_url.rstrip('/')
        self.timeout = timeout
        self.access_token = access_token
        self._client: Optional[httpx.AsyncClient] = None
    
    async def __aenter__(self):
        self._client = httpx.AsyncClient(timeout=self.timeout)
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self._client:
            await self._client.aclose()
    
    def _get_headers(self) -> dict:
        headers = {"Content-Type": "application/json"}
        if self.access_token:
            headers["Authorization"] = f"Bearer {self.access_token}"
        return headers
    
    def _get_url(self, endpoint: str) -> str:
        return f"{self.base_url}/{endpoint.lstrip('/')}"
    
    async def _request(
        self,
        method: HTTPMethod,
        endpoint: str,
        data: Optional[dict] = None,
        params: Optional[dict] = None,
        headers: Optional[dict] = None
    ) -> APIResponse:
        """Execute HTTP request with error handling"""
        try:
            request_headers = {**self._get_headers(), **(headers or {})}
            url = self._get_url(endpoint)
            
            response = await self._client.request(
                method=method.value,
                url=url,
                json=data,
                params=params,
                headers=request_headers
            )
            
            # Handle successful responses
            if response.status_code < 400:
                try:
                    data = response.json()
                    return APIResponse(success=True, data=data, status_code=response.status_code)
                except:
                    return APIResponse(success=True, data=response.text, status_code=response.status_code)
            
            # Handle error responses
            try:
                error_data = response.json()
                error_message = error_data.get("detail", "Unknown error")
                return APIResponse(
                    success=False,
                    error=error_message,
                    data=error_data,
                    status_code=response.status_code
                )
            except:
                return APIResponse(
                    success=False,
                    error=response.text,
                    status_code=response.status_code
                )
        
        except httpx.TimeoutException:
            return APIResponse(success=False, error="Request timeout")
        except httpx.HTTPStatusError as e:
            return APIResponse(
                success=False,
                error=f"HTTP error: {e.response.status_code}",
                status_code=e.response.status_code
            )
        except Exception as e:
            return APIResponse(success=False, error=f"Request failed: {str(e)}")

# Typed API Methods
class APIMethods:
    """Typed API methods for different resources"""
    
    def __init__(self, client: APIClient):
        self.client = client
    
    async def get(self, endpoint: str, params: Optional[dict] = None) -> APIResponse:
        return await self.client._request(HTTPMethod.GET, endpoint, params=params)
    
    async def post(self, endpoint: str, data: dict) -> APIResponse:
        return await self.client._request(HTTPMethod.POST, endpoint, data=data)
    
    async def put(self, endpoint: str, data: dict) -> APIResponse:
        return await self.client._request(HTTPMethod.PUT, endpoint, data=data)
    
    async def patch(self, endpoint: str, data: dict) -> APIResponse:
        return await self.client._request(HTTPMethod.PATCH, endpoint, data=data)
    
    async def delete(self, endpoint: str) -> APIResponse:
        return await self.client._request(HTTPMethod.DELETE, endpoint)

# Convenience functions
async def api_call(
    endpoint: str,
    method: HTTPMethod = HTTPMethod.GET,
    data: Optional[dict] = None,
    params: Optional[dict] = None,
    access_token: Optional[str] = None
) -> APIResponse:
    """Convenience function for making API calls"""
    async with APIClient(access_token=access_token) as client:
        methods = APIMethods(client)
        
        if method == HTTPMethod.GET:
            return await methods.get(endpoint, params)
        elif method == HTTPMethod.POST:
            return await methods.post(endpoint, data)
        elif method == HTTPMethod.PUT:
            return await methods.put(endpoint, data)
        elif method == HTTPMethod.PATCH:
            return await methods.patch(endpoint, data)
        elif method == HTTPMethod.DELETE:
            return await methods.delete(endpoint)
        else:
            return APIResponse(success=False, error="Invalid HTTP method")

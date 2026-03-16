import httpx
import asyncio

class VitrinaExportador:
    def __init__(self, core_url: str, api_key: str):
        self.core_url = core_url
        self.api_key = api_key

    async def repartir_lote(self, leads: list):
        """Envía el lote de leads horneados a la vitrina."""
        url = f"{self.core_url}/api/factory/receive"
        headers = {
            "X-Factory-Key": self.api_key,
            "Content-Type": "application/json"
        }
        
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(url, json=leads, headers=headers, timeout=30.0)
                return response.status_code == 200, response.json()
            except Exception as e:
                return False, str(e)

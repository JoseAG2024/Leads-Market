import subprocess
import json
import requests
from app.models import AIConfig

class AIService:
    @staticmethod
    def call_ai(prompt, context_data=None):
        # Obtener configuración actual
        config = AIConfig.query.first()
        if not config:
            # Configuración por defecto si no existe en BD
            provider = "Google Gemini"
            model = "gemini-3-flash-preview"
        else:
            provider = config.provider
            model = config.model_name

        if provider == "Google Gemini" and "gemini" in model:
            return AIService._call_gemini_cli(prompt, model)
        else:
            # Simulación de llamada a API externa (OpenAI u otros)
            return AIService._call_external_api(prompt, model, config.api_key if config else None)

    @staticmethod
    def _call_gemini_cli(prompt, model):
        try:
            # Comando: gemini --model gemini-3-flash-preview "prompt"
            result = subprocess.run(
                ['gemini', '--model', model, prompt],
                capture_output=True,
                text=True,
                check=True
            )
            return result.stdout.strip()
        except subprocess.CalledProcessError as e:
            return f"Error ejecutando Gemini CLI: {e.stderr}"
        except Exception as e:
            return f"Error inesperado: {str(e)}"

    @staticmethod
    def _call_external_api(prompt, model, api_key):
        # Aquí se implementaría la lógica para OpenAI, Anthropic, etc.
        # Por ahora devolvemos un placeholder
        return f"Respuesta simulada de {model} via API (Requiere implementación de endpoint)"

    @staticmethod
    def generate_technical_audit(business_data):
        prompt = f"Realiza una auditoría técnica para el negocio {business_data['name']}. " \
                 f"Categoría: {business_data['category']}. Rating: {business_data['rating']}. " \
                 f"Ads: {business_data['spends_on_ads']}. Web: {business_data['website']}. " \
                 "Genera una lista de tareas en formato JSON: [{\"tarea\": \"...\", \"razon\": \"...\"}]"
        return AIService.call_ai(prompt)

    @staticmethod
    def generate_email(business_data):
        prompt = f"Escribe un email de outreach para {business_data['name']}. " \
                 f"Enfócate en estos problemas: {', '.join(business_data['score_reasons'])}. " \
                 "El tono debe ser profesional y persuasivo."
        return AIService.call_ai(prompt)

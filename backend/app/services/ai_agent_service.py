import json
import asyncio
from app.models import db, Prospecto, SEOPrompt, SEOAudit
from app.ai_service import AIService # Usaremos el servicio base existente

class AIAgentService:
    @staticmethod
    async def analizar_con_agente(prospecto_id, agente_name, contexto_extra=None):
        prospecto = Prospecto.query.get(prospecto_id)
        prompt_config = SEOPrompt.query.filter_by(agente=agente_name, activo=True).first()
        
        if not prospecto or not prompt_config:
            return {"error": "Prospecto o Agente no encontrado"}

        # Preparar el contexto base
        contexto = {
            "nombre": prospecto.nombre,
            "categoria": prospecto.categoria_principal,
            "rating": prospecto.calificacion,
            "reviews": prospecto.total_resenas,
            "sitio_web": prospecto.sitio_web,
            "direccion": prospecto.direccion,
            "datos_crudos": prospecto.datos_crudos
        }

        # Fusionar contexto extra si existe
        if contexto_extra:
            contexto.update(contexto_extra)

        full_prompt = prompt_config.prompt_text.replace("{{CONTEXT}}", json.dumps(contexto, default=str))
        full_prompt = full_prompt.replace("{{NAME}}", prospecto.nombre)

        # Llamar a la IA (Usando el AIService que ya tiene el blindaje)
        ai = AIService()
        respuesta = ai.analizar_prospecto(prospecto.datos_crudos, custom_prompt=full_prompt)
        
        # Guardar en el histórico de auditorías
        nueva_auditoria = SEOAudit(
            prospecto_id=prospecto_id,
            agente=agente_name,
            resultado_json=respuesta
        )
        db.session.add(nueva_auditoria)
        db.session.commit()

        return respuesta

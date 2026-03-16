import asyncio
import aiohttp
from bs4 import BeautifulSoup
from app.utils.logger import tecnico_log
from app.services.ai_agent_service import AIAgentService
from app.models import db, Prospecto, SEOAudit
from datetime import datetime

class SEOAuditorService:
    """
    Motor de auditoría técnica y semántica para SEO Pro.
    Soporta ejecución asíncrona y procesamiento masivo.
    """

    @staticmethod
    async def fetch_page(url):
        """Descarga el HTML de una página de forma asíncrona."""
        if not url.startswith('http'):
            url = 'https://' + url
            
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(url, timeout=10) as response:
                    return await response.text(), response.status
        except Exception as e:
            tecnico_log.error(f"Error fetching {url}: {str(e)}")
            return None, 0

    @staticmethod
    async def analyze_technical(html, status_code):
        """Realiza un análisis técnico básico sobre el HTML crudo."""
        if not html:
            return {"error": "No se pudo acceder al sitio", "score": 0}

        soup = BeautifulSoup(html, 'html.parser')
        
        report = {
            "status_code": status_code,
            "title": soup.title.string if soup.title else None,
            "meta_description": None,
            "h1_count": len(soup.find_all('h1')),
            "images_without_alt": 0,
            "https": True,
            "score": 100
        }

        # Meta description
        meta = soup.find('meta', attrs={'name': 'description'})
        if meta:
            report["meta_description"] = meta.get('content')

        # Alt tags
        imgs = soup.find_all('img')
        for img in imgs:
            if not img.get('alt'):
                report["images_without_alt"] += 1

        # Scoring simple
        deductions = 0
        if not report["title"]: deductions += 20
        if not report["meta_description"]: deductions += 20
        if report["h1_count"] != 1: deductions += 10
        if report["images_without_alt"] > 0: deductions += 5 * min(report["images_without_alt"], 5)
        
        report["score"] = max(0, 100 - deductions)
        
        return report

    @staticmethod
    async def audit_lead(lead_id, user_api_key=None):
        """
        Orquesta la auditoría completa de un lead.
        """
        lead = Prospecto.query.get(lead_id)
        if not lead:
            return None

        tecnico_log.info(f"Iniciando auditoría SEO Pro para: {lead.nombre}")

        resultados = {
            "technical": {},
            "content_analysis": {},
            "generated_at": datetime.utcnow().isoformat()
        }

        # 1. Análisis Técnico (Web Scraping / PageSpeed Insights placeholder)
        if lead.sitio_web:
            html, status = await SEOAuditorService.fetch_page(lead.sitio_web)
            resultados["technical"] = await SEOAuditorService.analyze_technical(html, status)
        else:
            resultados["technical"] = {"error": "Sin sitio web", "score": 0}

        # 2. Análisis Semántico (IA) enriquecido con datos técnicos
        contexto_extra = {
            "seo_technical_score": resultados["technical"].get("score", 0),
            "seo_technical_details": resultados["technical"]
        }
        
        # El AIAgentService ya guarda su propia auditoría parcial, 
        # pero aquí obtenemos la respuesta para el reporte unificado.
        analisis_ia = await AIAgentService.analizar_con_agente(
            lead_id, 
            'tecnico', 
            contexto_extra=contexto_extra
        )
        
        resultados["content_analysis"] = analisis_ia
        
        # 3. Persistencia y Actualización de Score
        try:
            score_tecnico = resultados["technical"].get("score", 0)
            lead.score_ia = score_tecnico # Actualizamos el score del lead en el CRM
            
            nueva_auditoria = SEOAudit(
                prospecto_id=lead_id,
                agente='seo_pro_full',
                resultado_json=resultados,
                fecha_generacion=datetime.utcnow()
            )
            db.session.add(nueva_auditoria)
            db.session.commit()
            
            resultados["audit_id"] = nueva_auditoria.id
        except Exception as e:
            db.session.rollback()
            tecnico_log.error(f"Error guardando auditoría: {str(e)}")

        return resultados
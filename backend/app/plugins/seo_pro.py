"""
Plugin SEO Pro - Advanced Agency Tool
Implementación de auditorías técnicas y locales con reportes PDF.
"""

from app.utils.logger import tecnico_log

def on_lead_imported(prospecto):
    """
    Hook ejecutado cuando un lead entra al sistema.
    Inicia un análisis SEO básico de cortesía.
    """
    tecnico_log.info(f"[SEO Pro] Lead detectado para análisis inicial: {prospecto.nombre}")
    # Por ahora solo registramos el evento
    return {"status": "detected", "message": "Lead listo para auditoría profunda"}

def get_lead_topping(prospecto):
    """
    Inyecta el score SEO en los listados del CRM.
    """
    # Valor por defecto si no ha sido auditado
    return {
        "name": "SEO Pro",
        "label": "Sin Auditar",
        "status": "warning"
    }

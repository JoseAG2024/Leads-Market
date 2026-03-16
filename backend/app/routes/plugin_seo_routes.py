from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.services.ai_agent_service import AIAgentService
from app.utils.seguridad import cifrar_datos
from app.models import db, Prospecto, CompraLead, SEOAudit, SEOPrompt
from app.services.seo_auditor_service import SEOAuditorService
import asyncio

seo_bp = Blueprint('seo_plugin', __name__, url_prefix='/api/plugins/seo')

@seo_bp.route('/audit-deep/<int:prospecto_id>', methods=['POST'])
@jwt_required()
def audit_deep(prospecto_id):
    """
    Dispara una auditoría profunda (Técnica + IA).
    """
    # Verificación de propiedad (Opcional: ¿solo si lo ha comprado?)
    current_user_id = get_jwt_identity()
    compra = CompraLead.query.filter_by(usuario_id=current_user_id, prospecto_id=prospecto_id).first()
    
    # Permitir si es admin o si lo ha comprado
    if not compra:
        from app.models import Usuario
        user = Usuario.query.get(current_user_id)
        if user.rol != 'administrador':
            return jsonify({"error": "Debes adquirir este lead antes de auditarlo"}), 403

    # Ejecutar asíncronamente
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    try:
        # TODO: Obtener API Key del usuario si existe (BYOK)
        resultado = loop.run_until_complete(SEOAuditorService.audit_lead(prospecto_id))
        return jsonify(cifrar_datos(resultado)), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        loop.close()

@seo_bp.route('/my-leads', methods=['GET'])
@jwt_required()
def get_my_leads():
    """
    Obtiene los leads comprados por el usuario para su gestión en SEO Pro.
    """
    current_user_id = get_jwt_identity()
    
    # Obtener leads comprados
    mis_leads = db.session.query(Prospecto).join(
        CompraLead, CompraLead.prospecto_id == Prospecto.id
    ).filter(
        CompraLead.usuario_id == current_user_id
    ).all()
    
    # Serializar básico
    leads_data = []
    for lead in mis_leads:
        leads_data.append({
            'id': lead.id,
            'nombre': lead.nombre,
            'ciudad': lead.ciudad,
            'telefono': lead.telefono,
            'sitio_web': lead.sitio_web,
            'categoria': lead.categoria_principal,
            'score': lead.score_ia or 0,
            # Indicador visual para saber si ya tiene auditoría reciente (placeholder)
            'ultima_auditoria': None 
        })
        
    return jsonify(cifrar_datos(leads_data))

@seo_bp.route('/analizar/<int:prospecto_id>/<string:agente>', methods=['POST'])
@jwt_required()
def disparar_analisis(prospecto_id, agente):
    # Como Flask es sincrónico por defecto, usamos un helper para el async
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    resultado = loop.run_until_complete(AIAgentService.analizar_con_agente(prospecto_id, agente))
    loop.close()
    
    return jsonify(cifrar_datos(resultado))

@seo_bp.route('/auditorias/<int:prospecto_id>', methods=['GET'])
@jwt_required()
def get_auditorias(prospecto_id):
    auditorias = SEOAudit.query.filter_by(prospecto_id=prospecto_id).order_by(SEOAudit.fecha_generacion.desc()).all()
    res = []
    for a in auditorias:
        res.append({
            'id': a.id,
            'agente': a.agente,
            'fecha': a.fecha_generacion.isoformat(),
            'resultado': a.resultado_json
        })
    return jsonify(cifrar_datos(res))

@seo_bp.route('/prompts', methods=['GET'])
@jwt_required()
def get_prompts():
    prompts = SEOPrompt.query.all()
    res = {p.agente: p.prompt_text for p in prompts}
    return jsonify(cifrar_datos(res))

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, Prospecto, AIConfig, ConfiguracionGlobal, Usuario
from app.ai_service import AIService

ai_bp = Blueprint('settings', __name__)

@ai_bp.route('/settings/public', methods=['GET'])
def public_settings():
    config = ConfiguracionGlobal.query.first()
    if not config:
        config = ConfiguracionGlobal()
        db.session.add(config)
        db.session.commit()
    return jsonify({
        'nombre_sistema': config.nombre_sistema,
        'moneda_simbolo': config.moneda_simbolo
    })

@ai_bp.route('/settings/global', methods=['GET', 'POST'])
@jwt_required()
def global_settings():
    usuario_id = get_jwt_identity()
    usuario = Usuario.query.get(usuario_id)
    if usuario.rol != 'administrador':
        return jsonify({'error': 'No autorizado'}), 403

    config = ConfiguracionGlobal.query.first()
    if not config:
        config = ConfiguracionGlobal()
        db.session.add(config)
        db.session.commit()

    if request.method == 'POST':
        data = request.json
        config.nombre_sistema = data.get('nombre_sistema', config.nombre_sistema)
        config.creditos_iniciales_nuevo_usuario = data.get('creditos_iniciales_nuevo_usuario', config.creditos_iniciales_nuevo_usuario)
        config.precio_base_100 = data.get('precio_base_100', config.precio_base_100)
        config.valor_punto_dinero = data.get('valor_punto_dinero', config.valor_punto_dinero)
        config.compra_minima_puntos = data.get('compra_minima_puntos', config.compra_minima_puntos)
        config.compra_maxima_mensual_puntos = data.get('compra_maxima_mensual_puntos', config.compra_maxima_mensual_puntos)
        config.moneda_simbolo = data.get('moneda_simbolo', config.moneda_simbolo)
        db.session.commit()
        return jsonify({'status': 'saved'})
    
    return jsonify({
        'nombre_sistema': config.nombre_sistema,
        'creditos_iniciales_nuevo_usuario': config.creditos_iniciales_nuevo_usuario,
        'precio_base_100': config.precio_base_100,
        'valor_punto_dinero': config.valor_punto_dinero,
        'compra_minima_puntos': config.compra_minima_puntos,
        'compra_maxima_mensual_puntos': config.compra_maxima_mensual_puntos,
        'moneda_simbolo': config.moneda_simbolo
    })

@ai_bp.route('/settings/ai', methods=['GET', 'POST'])
@jwt_required()
def ai_settings():
    usuario_id = get_jwt_identity()
    usuario = Usuario.query.get(usuario_id)
    if usuario.rol != 'administrador':
        return jsonify({'error': 'No autorizado'}), 403

    config = AIConfig.query.first()
    if not config:
        config = AIConfig()
        db.session.add(config)
        db.session.commit()

    if request.method == 'POST':
        data = request.json
        config.provider = data.get('provider', config.provider)
        config.model_name = data.get('model_name', config.model_name)
        config.api_key = data.get('api_key', config.api_key)
        db.session.commit()
        return jsonify({'status': 'saved'})
    
    return jsonify({
        'provider': config.provider,
        'model_name': config.model_name,
        'api_key': '********' if config.api_key else ''
    })

@ai_bp.route('/ai/audit/<int:id>', methods=['POST'])
@jwt_required()
def run_audit(id):
    p = Prospecto.query.get_or_404(id)
    datos_negocio = {
        'name': p.nombre,
        'category': p.categoria_principal,
        'rating': p.calificacion,
        'website': p.sitio_web,
        'spends_on_ads': p.gasta_en_ads
    }
    audit = AIService.generate_technical_audit(datos_negocio)
    return jsonify({'result': audit})

import json
import io
import pandas as pd
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, Prospecto, Usuario, Transaccion, CompraLead
from app.utils.logger import tecnico_log
from app.utils.seguridad import cifrar_datos

business_bp = Blueprint('business', __name__)

@business_bp.route('/dashboard/insights', methods=['GET'])
@jwt_required()
def get_insights():
    user_id = get_jwt_identity()
    user = Usuario.query.get(user_id)
    
    insights = []
    
    if not user:
        return jsonify({"error": "Usuario no encontrado"}), 404
    
    # Check credits
    if user.creditos < 10:
        insights.append({
            "tipo": "warning",
            "mensaje": f"Tu saldo es bajo ({user.creditos} créditos). Considera recargar pronto.",
            "accion": "recargar"
        })
    
    # Check raw leads
    raw_count = Prospecto.query.filter_by(estado_enriquecimiento='Crudo').count()
    if raw_count > 0:
        insights.append({
            "tipo": "info",
            "mensaje": f"Tienes {raw_count} nuevos leads crudos esperando ser procesados.",
            "accion": "revisar_leads"
        })
        
    # Sugerencia genérica si no hay nada urgente
    if not insights:
        insights.append({
            "tipo": "success",
            "mensaje": "¡Todo al día! Sigue explorando nuevos negocios.",
            "accion": "explorar"
        })
        
    return jsonify(insights), 200

@business_bp.route('/leads', methods=['GET'])
@jwt_required()
def get_businesses():
    usuario_id = get_jwt_identity()
    usuario = Usuario.query.get(usuario_id)
    
    # Parámetros de Paginación
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    
    # Parámetros de Filtro
    search = request.args.get('search', '')
    min_score = request.args.get('minScore', 0, type=int)
    min_rating = request.args.get('minRating', 0, type=float)
    min_reviews = request.args.get('minReviews', 0, type=int)
    has_web = request.args.get('hasWeb', 'false') == 'true'
    has_phone = request.args.get('hasPhone', 'false') == 'true'
    city = request.args.get('city', '')
    category = request.args.get('category', '')
    view_vault = request.args.get('view', 'list') == 'vault'

    query = Prospecto.query
    
    # Aplicar Filtros en SQL (Máxima velocidad)
    if search:
        query = query.filter(Prospecto.nombre.ilike(f'%{search}%'))
    if min_score > 0:
        query = query.filter(Prospecto.score_ia >= min_score)
    if min_rating > 0:
        query = query.filter(Prospecto.calificacion >= min_rating)
    if min_reviews > 0:
        query = query.filter(Prospecto.total_resenas >= min_reviews)
    if has_web:
        query = query.filter(Prospecto.sitio_web != None, Prospecto.sitio_web != '')
    if has_phone:
        query = query.filter(Prospecto.telefono != None, Prospecto.telefono != '')
    if city:
        query = query.filter(Prospecto.ciudad.ilike(f'%{city}%'))
    if category:
        query = query.filter(Prospecto.categoria_principal.ilike(f'%{category}%'))
    
    # Filtro de Bóveda (Leads comprados)
    if view_vault and usuario.rol != 'administrador':
        comprados_subquery = db.session.query(CompraLead.prospecto_id).filter_by(usuario_id=usuario_id).subquery()
        query = query.filter(Prospecto.id.in_(comprados_subquery))

    # Ejecutar Paginación en DB
    pagination = query.order_by(Prospecto.score_ia.desc()).paginate(page=page, per_page=per_page, error_out=False)
    prospectos = pagination.items
    
    # Obtener IDs de leads comprados para marcarlos
    comprados = [c.prospecto_id for c in CompraLead.query.filter_by(usuario_id=usuario_id).all()]

    resultado = []
    for p in prospectos:
        es_admin = usuario.rol == 'administrador'
        ya_comprado = p.id in comprados
        score = p.score_ia or 0
        
        item = {
            'id': p.id,
            'name': p.nombre,
            'rating': p.calificacion,
            'reviews_count': p.total_resenas,
            'category': p.categoria_principal,
            'ciudad': p.ciudad,
            'provincia': p.provincia_estado,
            'pais': p.pais,
            'ya_comprado': bool(ya_comprado),
            'analysis': {
                'score': score,
                'label': 'Calidad Premium' if score > 80 else 'Calidad Excelente' if score > 60 else 'Calidad Buena' if score > 30 else 'Calidad Básica'
            }
        }
        
        if es_admin or ya_comprado:
            item.update({'phone': p.telefono, 'website': p.sitio_web, 'address': p.direccion})
        else:
            item.update({'phone': '********', 'website': 'BLOQUEADO', 'address': f'{p.barrio or ""}, {p.ciudad or ""}'.strip(', ')})
            
        resultado.append(item)

    return jsonify({
        'payload': cifrar_datos(resultado)['payload'],
        'total_pages': pagination.pages,
        'total_count': pagination.total,
        'current_page': page
    })

@business_bp.route('/leads/<int:id>', methods=['GET'])
@jwt_required()
def get_business(id):
    usuario_id = get_jwt_identity()
    usuario = Usuario.query.get(usuario_id)
    p = Prospecto.query.get_or_404(id)
    
    ya_comprado = CompraLead.query.filter_by(usuario_id=usuario_id, prospecto_id=p.id).first() is not None
    es_admin = usuario.rol == 'administrador'

    # Función para convertir modelo a dict dinámicamente
    def to_dict(obj, sensitive=False):
        data = {}
        for column in obj.__table__.columns:
            val = getattr(obj, column.name)
            
            # Si el lead NO está comprado y no es admin, ocultar datos sensibles
            if not sensitive and column.name in ['telefono', 'phone', 'sitio_web', 'website', 'direccion', 'address', 'latitud', 'longitud', 'email']:
                data[column.name] = 'BLOQUEADO / COMPRAR'
            else:
                data[column.name] = val
        return data

    item = to_dict(p, sensitive=(es_admin or ya_comprado))
    
    # Añadir flags de control
    item['ya_comprado'] = ya_comprado
    item['es_admin'] = es_admin
    
    return jsonify(cifrar_datos(item))

@business_bp.route('/leads/comprar/<int:id>', methods=['POST'])
@jwt_required()
def comprar_lead(id):
    usuario_id = get_jwt_identity()
    usuario = Usuario.query.get(usuario_id)
    p = Prospecto.query.get_or_404(id)
    
    # Verificar si ya lo tiene
    existente = CompraLead.query.filter_by(usuario_id=usuario_id, prospecto_id=p.id).first()
    if existente:
        return jsonify({'mensaje': 'Ya posees este lead'}), 200
    
    # Calcular precio dinámico
    from app.models import ConfiguracionGlobal
    config = ConfiguracionGlobal.query.first()
    precio_base = config.precio_base_100 if config else 10
    score = int(p.calificacion * 20) if p.calificacion else 0
    precio_final = round((score * precio_base) / 100)
    if precio_final < 1: precio_final = 1 # Precio mínimo 1 crédito

    # Verificar créditos
    if usuario.creditos < precio_final and usuario.rol != 'administrador':
        return jsonify({'error': f'Créditos insuficientes ({precio_final} requeridos)'}), 402
    
    # Transacción
    if usuario.rol != 'administrador':
        usuario.creditos -= precio_final
        # Registrar en el libro contable
        from app.models import Transaccion
        nueva_tx = Transaccion(
            usuario_id=usuario_id,
            monto=-precio_final,
            tipo='Compra Lead',
            detalle=f'Desbloqueo de lead ({score}% calidad): {p.nombre}'
        )
        db.session.add(nueva_tx)
    
    nueva_compra = CompraLead(usuario_id=usuario_id, prospecto_id=p.id, precio_creditos=precio_final)
    db.session.add(nueva_compra)
    
    # Notificación de Engagement
    from app.models import Notificacion
    notif = Notificacion(
        usuario_id=usuario_id,
        titulo='¡Nuevo Lead Desbloqueado!',
        mensaje=f'Has adquirido a {p.nombre}. Ya puedes ver todos sus detalles en tu Bóveda.',
        tipo='success'
    )
    db.session.add(notif)
    
    db.session.commit()
    
    return jsonify({'mensaje': 'Compra exitosa', 'creditos_restantes': usuario.creditos})

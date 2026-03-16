import os
from flask import Blueprint, request, jsonify
from app.models import db, Prospecto, Plugin
from app.utils.logger import tecnico_log

factory_bp = Blueprint('factory', __name__)

def check_factory_key():
    expected_key = os.getenv("FACTORY_API_KEY")
    provided_key = request.headers.get('X-Factory-Key')
    if not expected_key or provided_key != expected_key:
        return False
    return True

@factory_bp.route('/factory/stats', methods=['GET'])
def get_factory_stats():
    total = Prospecto.query.count()
    premium = Prospecto.query.filter_by(estado_enriquecimiento='Premium').count()
    crudos = Prospecto.query.filter_by(estado_enriquecimiento='Crudo').count()
    plugins_activos = Plugin.query.filter_by(activo=True).count()
    
    return jsonify({
        'total_leads': total,
        'premium_leads': premium,
        'crudos_leads': crudos,
        'plugins_activos': plugins_activos
    }), 200

@factory_bp.route('/factory/receive', methods=['POST'])
def receive_leads():
    if not check_factory_key():
        return jsonify({'error': 'No autorizado'}), 401
    
    data = request.get_json()
    if not isinstance(data, list):
        return jsonify({'error': 'Formato inválido, se espera una lista'}), 400
    
    count_new = 0
    count_updated = 0
    
    # Obtener todas las columnas del modelo Prospecto para mapeo dinámico
    prospecto_columns = [column.name for column in Prospecto.__table__.columns]
    
    for lead_data in data:
        id_ext = lead_data.get('id_externo')
        if not id_ext:
            continue
            
        prospecto = Prospecto.query.filter_by(id_externo=id_ext).first()
        
        if not prospecto:
            prospecto = Prospecto(id_externo=id_ext)
            db.session.add(prospecto)
            count_new += 1
        else:
            count_updated += 1

        # Mapeo DINÁMICO de campos: Si el lead_data tiene una llave que coincide con una columna de Prospecto, se guarda.
        for field in prospecto_columns:
            if field in ['id', 'id_externo', 'fecha_creacion']: # No sobreescribir IDs ni fechas de creación
                continue
            
            if field in lead_data:
                setattr(prospecto, field, lead_data[field])
        
        # Lógica especial para estados
        if not prospecto.estado_enriquecimiento or prospecto.estado_enriquecimiento == 'Crudo':
            if lead_data.get('score_ia', 0) > 0 or lead_data.get('calificacion', 0) > 0:
                prospecto.estado_enriquecimiento = 'Premium'
            else:
                prospecto.estado_enriquecimiento = 'Crudo'
        
        # Siempre guardamos el respaldo original
        prospecto.datos_crudos = lead_data
    
    try:
        db.session.commit()
        tecnico_log.info(f"Fábrica: Importación dinámica exitosa. Nuevos: {count_new}, Actualizados: {count_updated}")
        return jsonify({'new': count_new, 'updated': count_updated, 'status': 'success'}), 200
    except Exception as e:
        db.session.rollback()
        tecnico_log.error(f"Error en importación de fábrica: {str(e)}")
        return jsonify({'error': str(e)}), 500

@factory_bp.route('/factory/schema', methods=['GET'])
def get_prospecto_schema():
    """Devuelve la lista de campos mapeables de la Vitrina para el Baker Tool."""
    # Columnas técnicas que no deben mapearse manualmente
    exclude = ['id', 'fecha_creacion', 'ultima_actualizacion', 'vendedor_id']
    
    columns = []
    for column in Prospecto.__table__.columns:
        if column.name not in exclude:
            columns.append({
                'name': column.name,
                'type': str(column.type),
                'required': not column.nullable
            })
            
    return jsonify(columns), 200

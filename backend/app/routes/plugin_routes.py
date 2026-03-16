from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, Plugin, MetadatosProspecto, Usuario, Interaccion, Transaccion, Notificacion, Actividad, CompraLead

plugin_bp = Blueprint('plugins', __name__, url_prefix='/api/plugins')

from app.services.plugin_service import PluginRegistry

@plugin_bp.route('/leads/toppings/<int:prospecto_id>', methods=['GET'])
@jwt_required()
def get_lead_toppings(prospecto_id):
    """
    Gather 'toppings' (specialized data) from all plugins for a specific lead.
    """
    prospecto = Prospecto.query.get_or_404(prospecto_id)
    results = PluginRegistry.execute_hook('get_lead_topping', prospecto)
    
    # Format results for the frontend: [{name: 'Audit', label: 'SEO OK', status: 'success'}]
    toppings = []
    for res in results:
        if res['result']:
            toppings.append(res['result'])
            
    return jsonify(toppings)

@plugin_bp.route('', methods=['GET'])
@jwt_required()
def get_plugins():
    usuario_id = get_jwt_identity()
    plugins = Plugin.query.all()
    from app.models import LicenciaPlugin
    from datetime import datetime
    
    licencias = LicenciaPlugin.query.filter_by(usuario_id=usuario_id, activa=True).all()
    licencias_map = {l.plugin_id: l for l in licencias}
    
    resultado = []
    for p in plugins:
        licencia = licencias_map.get(p.id)
        # Verificar expiración si es renta
        expirado = False
        if licencia and licencia.fecha_expiracion and licencia.fecha_expiracion < datetime.utcnow():
            licencia.activa = False
            db.session.commit()
            expirado = True

        resultado.append({
            'id': p.id,
            'nombre': p.nombre,
            'activo': p.activo,
            'configuracion': p.configuracion,
            'tipo_cobro': p.tipo_cobro,
            'precio': p.precio_creditos,
            'adquirido': (licencia is not None) and not expirado,
            'fecha_expiracion': licencia.fecha_expiracion.isoformat() if licencia and licencia.fecha_expiracion else None
        })
    return jsonify(resultado)

@plugin_bp.route('/adquirir/<int:id>', methods=['POST'])
@jwt_required()
def adquirir_plugin(id):
    usuario_id = get_jwt_identity()
    usuario = Usuario.query.get(usuario_id)
    plugin = Plugin.query.get_or_404(id)
    from app.models import LicenciaPlugin
    from datetime import datetime, timedelta
    
    # Verificar si ya tiene licencia activa
    existente = LicenciaPlugin.query.filter_by(usuario_id=usuario_id, plugin_id=id, activa=True).first()
    if existente and (not existente.fecha_expiracion or existente.fecha_expiracion > datetime.utcnow()):
        return jsonify({'error': 'Ya tienes este plugin activo'}), 400
        
    if usuario.creditos < plugin.precio_creditos and usuario.rol != 'administrador':
        return jsonify({'error': f'Créditos insuficientes ({plugin.precio_creditos} requeridos)'}), 402
        
    # Cobrar
    if usuario.rol != 'administrador':
        usuario.creditos -= plugin.precio_creditos
        # Ledger
        nueva_tx = Transaccion(
            usuario_id=usuario_id,
            monto=-plugin.precio_creditos,
            tipo='Renta Plugin' if plugin.tipo_cobro == 'renta_mensual' else 'Compra Plugin',
            detalle=f'Adquisición de plugin: {plugin.nombre}'
        )
        db.session.add(nueva_tx)
        
    # Crear/Actualizar licencia
    expiracion = None
    if plugin.tipo_cobro == 'renta_mensual':
        expiracion = datetime.utcnow() + timedelta(days=30)
        
    nueva_licencia = LicenciaPlugin(
        usuario_id=usuario_id,
        plugin_id=id,
        fecha_expiracion=expiracion,
        activa=True
    )
    db.session.add(nueva_licencia)
    db.session.commit()
    
    return jsonify({'mensaje': 'Plugin adquirido con éxito', 'expiracion': expiracion.isoformat() if expiracion else None})

@plugin_bp.route('/toggle/<int:id>', methods=['POST'])
@jwt_required()
def toggle_plugin(id):
    usuario_id = get_jwt_identity()
    usuario = Usuario.query.get(usuario_id)
    if usuario.rol != 'administrador':
        return jsonify({'error': 'No autorizado'}), 403
    
    plugin = Plugin.query.get_or_404(id)
    plugin.activo = not plugin.activo
    db.session.commit()
    return jsonify({'id': plugin.id, 'activo': plugin.activo})

@plugin_bp.route('/settings/<int:id>', methods=['POST'])
@jwt_required()
def update_plugin_settings(id):
    usuario_id = get_jwt_identity()
    usuario = Usuario.query.get(usuario_id)
    if usuario.rol != 'administrador':
        return jsonify({'error': 'No autorizado'}), 403
    
    plugin = Plugin.query.get_or_404(id)
    datos = request.json
    config = plugin.configuracion or {}
    if 'settings' not in config:
        config['settings'] = {}
    config['settings'].update(datos.get('settings', {}))
    plugin.configuracion = config
    db.session.commit()
    return jsonify({'mensaje': 'Configuración de plugin actualizada'})

@plugin_bp.route('/crm/interacciones/<int:prospecto_id>', methods=['GET', 'POST'])
@jwt_required()
def handle_interacciones(prospecto_id):
    usuario_id = get_jwt_identity()
    if request.method == 'POST':
        datos = request.json
        nueva = Interaccion(
            prospecto_id=prospecto_id,
            usuario_id=usuario_id,
            tipo=datos.get('tipo', 'Nota'),
            contenido=datos.get('contenido')
        )
        db.session.add(nueva)
        # Registrar actividad
        act = Actividad(usuario_id=usuario_id, tipo='NOTA', descripcion=f'Añadió una nota de seguimiento.')
        db.session.add(act)
        db.session.commit()
        return jsonify({'mensaje': 'Interacción guardada', 'id': nueva.id}), 201
    
    interacciones = Interaccion.query.filter_by(prospecto_id=prospecto_id, usuario_id=usuario_id).order_by(Interaccion.fecha.desc()).all()
    return jsonify([{ 'id': i.id, 'tipo': i.tipo, 'contenido': i.contenido, 'fecha': i.fecha.isoformat() } for i in interacciones])

@plugin_bp.route('/billetera/historial', methods=['GET'])
@jwt_required()
def get_billetera_historial():
    usuario_id = get_jwt_identity()
    txs = Transaccion.query.filter_by(usuario_id=usuario_id).order_by(Transaccion.fecha.desc()).all()
    return jsonify([{ 'id': t.id, 'monto': t.monto, 'tipo': t.tipo, 'detalle': t.detalle, 'fecha': t.fecha.isoformat() } for t in txs])

@plugin_bp.route('/notificaciones', methods=['GET'])
@jwt_required()
def get_notificaciones():
    usuario_id = get_jwt_identity()
    notes = Notificacion.query.filter_by(usuario_id=usuario_id).order_by(Notificacion.fecha_creacion.desc()).limit(20).all()
    return jsonify([{ 'id': n.id, 'titulo': n.titulo, 'mensaje': n.mensaje, 'leida': n.leida, 'tipo': n.tipo, 'fecha': n.fecha_creacion.isoformat() } for n in notes])

@plugin_bp.route('/notificaciones/leer/<int:id>', methods=['POST'])
@jwt_required()
def leer_notificacion(id):
    usuario_id = get_jwt_identity()
    n = Notificacion.query.filter_by(id=id, usuario_id=usuario_id).first_or_404()
    n.leida = True
    db.session.commit()
    return jsonify({'status': 'ok'})

@plugin_bp.route('/actividad', methods=['GET'])
@jwt_required()
def get_actividad():
    usuario_id = get_jwt_identity()
    feed = Actividad.query.filter_by(usuario_id=usuario_id).order_by(Actividad.fecha.desc()).limit(30).all()
    return jsonify([{ 'id': a.id, 'tipo': a.tipo, 'descripcion': a.descripcion, 'fecha': a.fecha.isoformat() } for a in feed])

@plugin_bp.route('/stats/me', methods=['GET'])
@jwt_required()
def get_user_stats():
    usuario_id = get_jwt_identity()
    usuario = Usuario.query.get(usuario_id)
    
    leads_comprados = CompraLead.query.filter_by(usuario_id=usuario_id).count()
    
    # Calcular créditos gastados (transacciones negativas)
    gastado = db.session.query(db.func.sum(Transaccion.monto)).filter(
        Transaccion.usuario_id == usuario_id,
        Transaccion.monto < 0
    ).scalar() or 0
    
    # Calcular créditos recargados (transacciones positivas)
    recargado = db.session.query(db.func.sum(Transaccion.monto)).filter(
        Transaccion.usuario_id == usuario_id,
        Transaccion.monto > 0
    ).scalar() or 0
    
    return jsonify({
        'leads_comprados': leads_comprados,
        'creditos_gastados': abs(gastado),
        'creditos_recargados': recargado,
        'saldo_actual': usuario.creditos
    })

@plugin_bp.route('/insights', methods=['GET'])
@jwt_required()
def get_insights():
    usuario_id = get_jwt_identity()
    usuario = Usuario.query.get(usuario_id)
    
    # 1. Calcular tasa de contacto
    comprados = CompraLead.query.filter_by(usuario_id=usuario_id).count()
    contactados = db.session.query(Interaccion.prospecto_id).filter_by(usuario_id=usuario_id).distinct().count()
    
    porcentaje = int((contactados / comprados * 100)) if comprados > 0 else 0
    
    # 2. Generar alertas basadas en datos
    insights = []
    
    if usuario.creditos < 2:
        insights.append({
            'titulo': 'Batería de Créditos Baja',
            'mensaje': 'Te quedan pocos créditos. Recarga ahora para no perder oportunidades.',
            'accion': 'Recargar'
        })
    
    if comprados > 0 and porcentaje < 20:
        insights.append({
            'titulo': 'Potencial Dormido',
            'mensaje': f'Solo has contactado al {porcentaje}% de tus leads. ¡Activa el plugin IA para acelerar el proceso!',
            'accion': 'Ver Plugins'
        })
    elif comprados == 0:
        insights.append({
            'titulo': 'Mercado Activo',
            'mensaje': 'Hay cientos de negocios esperando. Compra tu primer lead para empezar.',
            'accion': 'Ver Mercado'
        })
    else:
        insights.append({
            'titulo': 'Buen Ritmo',
            'mensaje': f'Llevas un {porcentaje}% de leads contactados. Sigue así.',
            'accion': 'Ver Estadísticas'
        })

    return jsonify(insights)

@plugin_bp.route('/menus', methods=['GET'])
@jwt_required()
def get_plugin_menus():
    """
    Devuelve la estructura de menús y submenús de todos los plugins activos.
    """
    try:
        menus = PluginRegistry.get_active_menus()
        return jsonify(menus), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
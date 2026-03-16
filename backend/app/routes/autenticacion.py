"""Rutas de autenticación para el sistema MapsCRM Core.

Este módulo gestiona el registro de nuevos usuarios y el inicio de sesión
utilizando JWT para el manejo de sesiones.
"""



from datetime import timedelta
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from app.models import db, Usuario
from app.utils.logger import log_evento

bp = Blueprint('autenticacion', __name__, url_prefix='/api/auth')


@bp.route('/registro', methods=['POST'])
def registro():
    """Registra un nuevo usuario en el sistema.

    Returns:
        JSON con mensaje de éxito o error y código de estado HTTP.
    """
    datos = request.get_json()

    if not datos or not datos.get('nombre_usuario') or \
       not datos.get('correo') or not datos.get('contrasena'):
        return jsonify({"error": "Faltan datos obligatorios"}), 400

    if Usuario.query.filter_by(nombre_usuario=datos['nombre_usuario']).first():
        return jsonify({"error": "El nombre de usuario ya existe"}), 400

    if Usuario.query.filter_by(correo=datos['correo']).first():
        return jsonify({"error": "El correo ya está registrado"}), 400

    nuevo_usuario = Usuario(
        nombre_usuario=datos['nombre_usuario'],
        correo=datos['correo']
    )
    nuevo_usuario.definir_contrasena(datos['contrasena'])

    db.session.add(nuevo_usuario)
    db.session.commit()

    # Bono de Bienvenida (Libro Contable)
    from app.models import Transaccion, ConfiguracionGlobal
    config = ConfiguracionGlobal.query.first()
    monto_bono = config.creditos_iniciales_nuevo_usuario if config else 5
    
    nuevo_usuario.creditos = monto_bono
    nueva_tx = Transaccion(
        usuario_id=nuevo_usuario.id,
        monto=monto_bono,
        tipo='Bono Bienvenida',
        detalle='Saldo inicial por registro'
    )
    db.session.add(nueva_tx)
    
    # Notificación de Bienvenida
    from app.models import Notificacion
    welcome_notif = Notificacion(
        usuario_id=nuevo_usuario.id,
        titulo='¡Bienvenido al Ecosistema Core!',
        mensaje=f'Te hemos regalado {monto_bono} créditos para que empieces a explorar el mercado.',
        tipo='info'
    )
    db.session.add(welcome_notif)
    
    db.session.commit()

    log_evento(f"Nuevo usuario registrado: {nuevo_usuario.nombre_usuario}")

    return jsonify({"mensaje": "Usuario registrado con éxito"}), 201


@bp.route('/login', methods=['POST'])
def login():
    """Inicia sesión para un usuario existente.

    Returns:
        JSON con el token JWT y datos del usuario, o error de credenciales.
    """
    datos = request.get_json()

    if not datos or not datos.get('correo') or not datos.get('contrasena'):
        return jsonify({"error": "Faltan credenciales"}), 400

    usuario = Usuario.query.filter_by(correo=datos['correo']).first()

    if usuario and usuario.verificar_contrasena(datos['contrasena']):
        # Creamos el token con el ID del usuario como identidad
        token = create_access_token(
            identity=str(usuario.id),
            expires_delta=timedelta(hours=24)
        )

        log_evento(f"Inicio de sesión exitoso: {usuario.nombre_usuario}")

        return jsonify({
            "token_acceso": token,
            "usuario": {
                "id": usuario.id,
                "nombre_usuario": usuario.nombre_usuario,
                "rol": usuario.rol
            }
        }), 200

    log_evento(
        f"Intento de inicio de sesión fallido para: {datos.get('correo')}",
        nivel='warning'
    )

    return jsonify({"error": "Credenciales inválidas"}), 401


@bp.route('/me', methods=['GET'])
@jwt_required()
def get_me():
    usuario_id = get_jwt_identity()
    usuario = Usuario.query.get(usuario_id)
    if not usuario:
        return jsonify({"error": "Usuario no encontrado"}), 404
    
    return jsonify({
        "id": usuario.id,
        "nombre_usuario": usuario.nombre_usuario,
        "correo": usuario.correo,
        "rol": usuario.rol,
        "creditos": usuario.creditos
    }), 200
from functools import wraps
from flask import jsonify
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from app.models import db, Usuario

def rol_requerido(rol_permitido):
    """Decorador para restringir el acceso a rutas basado en el rol del usuario."""
    def decorador(f):
        @wraps(f)
        def funcion_decorada(*args, **kwargs):
            verify_jwt_in_request()
            id_usuario = get_jwt_identity()
            usuario = db.session.get(Usuario, int(id_usuario))
            
            if not usuario:
                return jsonify({"error": "Usuario no encontrado"}), 404
            
            # El administrador tiene acceso a todo. 
            # Si el rol es el requerido, o el usuario es administrador, permitir.
            if usuario.rol != 'administrador' and usuario.rol != rol_permitido:
                return jsonify({"error": "No tienes permisos para realizar esta acción"}), 403
            
            return f(*args, **kwargs)
        return funcion_decorada
    return decorador
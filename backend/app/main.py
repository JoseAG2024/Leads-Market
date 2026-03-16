print("🔍 INICIANDO PROCESO BACKEND...")
from flask import Flask, jsonify
print("🔍 FLASK CARGADO")
from flask_cors import CORS
from flask_jwt_extended import JWTManager
print("🔍 EXTENSIONES CARGADAS")
from app.models import db
print("🔍 MODELOS CARGADOS")
import os

def crear_app(configuracion=None):
    app = Flask(__name__)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Configuración por defecto (Usa SQLite si no hay DATABASE_URL)
    sqlite_path = os.path.join(os.getcwd(), 'crm_maps.db')
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv(
        'DATABASE_URL', 
        f'sqlite:///{sqlite_path}'
    )
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'super-secreto-latino-123')

    if configuracion:
        app.config.update(configuracion)

    db.init_app(app)
    JWTManager(app)

    # Inicializar plugins que requieren tablas propias
    with app.app_context():
        db.create_all()
        # Inicializar prompts de SEO si no existen
        from app.models import SEOPrompt
        prompts_base = {
            'tecnico': 'ACTÚA COMO: Ingeniero Técnico SEO. {{CONTEXT}} TAREA: Genera una checklist JSON estricta de 5 pasos para validación técnica MANUAL. FORMATO JSON: [{"task": "Título", "reason": "Explicación"}]',
            'visual': 'ACTÚA COMO: Director de Arte Digital. {{CONTEXT}} TAREA: Genera una checklist JSON de 5 pasos para optimización visual y de conversión. FORMATO JSON: [{"task": "Título", "reason": "Impacto en CTR"}]',
            'gbp': 'ACTÚA COMO: Especialista en Google Business Profile. {{CONTEXT}} TAREA: Optimización de ficha y geolocalización.',
            'contenido': 'ACTÚA COMO: Estratega de Contenidos. {{CONTEXT}} TAREA: Genera una checklist JSON de 5 acciones de contenido para los próximos 30 días.',
            'territorio': 'ACTÚA COMO: Analista de Mercado. {{CONTEXT}} Genera diagnóstico breve de oportunidad en el territorio.',
            'reporte': 'ACTÚA COMO: Oficial de Cumplimiento GBP. Negocio: {{NAME}}. FORMATO SALIDA: 4 Bloques de texto plano separados por "|||".',
            'web_brief': 'ACTÚA COMO: Project Manager Web. Cliente: {{NAME}}. TAREA: Genera una checklist de Requisitos y Documentación para un proyecto de desarrollo web.',
            'cold_email': 'ACTÚA COMO: Especialista en Outreach. Objetivo: iniciar conversación, no vender. Menciona el problema de forma abstracta.'
        }
        for agente, texto in prompts_base.items():
            if not SEOPrompt.query.filter_by(agente=agente).first():
                nuevo = SEOPrompt(agente=agente, prompt_text=texto)
                db.session.add(nuevo)
        db.session.commit()

    # Registro de rutas (blueprints)
    from app.routes.autenticacion import bp as auth_bp
    app.register_blueprint(auth_bp)

    from app.routes.business_routes import business_bp
    app.register_blueprint(business_bp, url_prefix='/api')

    from app.routes.ai_routes import ai_bp
    app.register_blueprint(ai_bp, url_prefix='/api')

    from app.routes.plugin_routes import plugin_bp
    app.register_blueprint(plugin_bp)

    from app.routes.factory_routes import factory_bp
    app.register_blueprint(factory_bp, url_prefix='/api')

    from app.routes.plugin_seo_routes import seo_bp
    app.register_blueprint(seo_bp)

    from app.utils.decoradores import rol_requerido

    @app.route('/api/prueba-admin', methods=['GET'])
    @rol_requerido('administrador')
    def prueba_admin():
        return jsonify({"mensaje": "Acceso concedido"}), 200

    @app.route('/salud', methods=['GET'])
    def verificar_salud():
        return jsonify({"estado": "en linea", "mensaje": "Servidor CRM Maps funcionando"})

    return app

if __name__ == '__main__':
    app = crear_app()
    with app.app_context():
        db.create_all()
    print("🚀 ARRANCANDO SERVIDOR CORE EN PUERTO 5000...")
    app.run(host='0.0.0.0', port=5000, debug=False)


import sys
import os

# Asegurar que el directorio 'backend' está en el path para que 'app' sea reconocible
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from app.main import crear_app
from app.models import db, Plugin

app = crear_app()

def verify_and_setup_seopro():
    with app.app_context():
        print("🔍 Verificando plugin 'SEO Pro'...")
        plugin = Plugin.query.filter_by(nombre="SEO Pro").first()

        config_data = {
            "menu_item": {
                "label": "SEO Pro",
                "icon": "Zap",
                "view": "plugin_seo_pro_dashboard",
                "sub_menu": [
                    {"label": "Dashboard", "view": "plugin_seo_pro_dashboard"},
                    {"label": "Mis Auditorías", "view": "plugin_seo_pro_audits"},
                    {"label": "Ajustes", "view": "plugin_seo_pro_settings"}
                ]
            },
            "hooks": ["on_lead_imported", "get_lead_topping"],
            "ruta_base": "seo_pro"
        }

        if not plugin:
            print("⚠️ Plugin 'SEO Pro' no encontrado. Creando...")
            plugin = Plugin(
                nombre="SEO Pro",
                activo=True,
                tipo_cobro="renta_mensual",
                precio_creditos=100,
                configuracion=config_data
            )
            db.session.add(plugin)
            db.session.commit()
            print("✅ Plugin 'SEO Pro' creado exitosamente.")
        else:
            print("✅ Plugin 'SEO Pro' existe.")
            # Actualizar config por si acaso cambió
            plugin.configuracion = config_data
            plugin.activo = True # Asegurar que esté activo
            db.session.commit()
            print("✅ Configuración de 'SEO Pro' actualizada/verificada.")

        # Verificación final
        print(f"📋 Config actual: {plugin.configuracion}")

if __name__ == "__main__":
    verify_and_setup_seopro()

import pytest
import json
from app.models import db, Plugin
from app.services.plugin_service import PluginRegistry

def test_get_active_menus_with_submenus(app):
    with app.app_context():
        # Crear un plugin con submenús
        seo_config = {
            "menu_item": {
                "label": "SEO Pro",
                "icon": "Zap",
                "view": "plugin_seo_dashboard",
                "sub_menu": [
                    { "label": "Auditoría Masiva", "view": "plugin_seo_bulk" },
                    { "label": "Ajustes de IA", "view": "plugin_seo_settings" }
                ]
            }
        }
        plugin = Plugin(nombre="SEO Pro", activo=True, configuracion=seo_config)
        db.session.add(plugin)
        db.session.commit()

        # Llamar al método que vamos a implementar
        menus = PluginRegistry.get_active_menus()

        assert len(menus) == 1
        assert menus[0]['label'] == "SEO Pro"
        assert len(menus[0]['sub_menu']) == 2
        assert menus[0]['sub_menu'][0]['label'] == "Auditoría Masiva"

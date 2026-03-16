import importlib
import os
from app.models import Plugin, db
from app.utils.logger import tecnico_log

class PluginRegistry:
    @staticmethod
    def execute_hook(hook_name, *args, **kwargs):
        """
        Executes a hook for all active plugins that subscribe to it.
        """
        active_plugins = Plugin.query.filter_by(activo=True).all()
        results = []

        for plugin in active_plugins:
            # Check if plugin has the hook in its configuration
            # Assuming configuration is a JSON like: {"hooks": ["on_lead_import"]}
            config = plugin.configuracion or {}
            hooks = config.get('hooks', [])
            
            if hook_name in hooks:
                tecnico_log.info(f"Ejecutando hook '{hook_name}' para plugin '{plugin.nombre}'")
                try:
                    # Dynamically load the plugin module
                    # Assumes plugin code is in app.plugins.<plugin_name_slug>
                    # You might need a more robust way to map plugin name to module
                    module_name = f"app.plugins.{plugin.nombre.lower().replace(' ', '_')}"
                    module = importlib.import_module(module_name)
                    
                    if hasattr(module, hook_name):
                        func = getattr(module, hook_name)
                        result = func(*args, **kwargs)
                        results.append({'plugin': plugin.nombre, 'result': result})
                    else:
                        tecnico_log.warning(f"Plugin '{plugin.nombre}' tiene el hook registrado pero no implementado en el módulo.")
                except ImportError:
                    tecnico_log.error(f"No se pudo importar el módulo para el plugin '{plugin.nombre}' ({module_name})")
                except Exception as e:
                    tecnico_log.error(f"Error ejecutando hook '{hook_name}' en plugin '{plugin.nombre}': {str(e)}")
        
        return results

    @staticmethod
    def get_active_menus():
        """
        Extrae la estructura de menús y submenús de todos los plugins activos.
        """
        active_plugins = Plugin.query.filter_by(activo=True).all()
        menus = []

        for plugin in active_plugins:
            menu_item = plugin.get_menu()
            
            if menu_item:
                menu_item['plugin_id'] = plugin.id
                menu_item['plugin_nombre'] = plugin.nombre
                # Estándar: siempre inyectamos sub_menus (plural)
                config = plugin.configuracion or {}
                menu_item['sub_menus'] = config.get('sub_menus', [])
                menus.append(menu_item)
        
        return menus

import pandas as pd
import json
from app.utils.logger import tecnico_log

class BotasaurusMapper:
    @staticmethod
    def map_row(row):
        """
        Transforma una fila del XLSX de Botasaurus al esquema extendido del CRM Maps.
        Realiza un 'flattening' agresivo de datos anidados.
        """
        
        # Limpiar NaNs de pandas que rompen el JSON y la DB
        # Limpiar NaNs de pandas de forma segura
        def is_nan(x):
            if isinstance(x, (list, dict)): return False
            return pd.isna(x)
        
        row = {k: (None if is_nan(v) else v) for k, v in row.items()}
        
        def safe_json(val):
            """Convierte strings JSON en objetos de forma segura."""
            if not val: return None
            if isinstance(val, (dict, list)): return val
            if isinstance(val, str) and (val.strip().startswith('{') or val.strip().startswith('[')):
                try: 
                    return json.loads(val)
                except: 
                    return None
            return val

        # 1. PRE-PROCESAMIENTO DE CAMPOS COMPLEJOS
        about = safe_json(row.get('about'))
        det_addr = safe_json(row.get('detailed_address'))
        hours = safe_json(row.get('hours'))
        reviews_dist = safe_json(row.get('reviews_per_rating'))
        feat_reviews = safe_json(row.get('featured_reviews'))
        rev_keywords = safe_json(row.get('review_keywords'))

        # 2. GENERACIÓN DE ID ÚNICO (PRIORIDAD: Place ID)
        place_id = row.get('place_id') or row.get('data_id')
        id_ext = place_id
        if not id_ext:
            nombre_slug = str(row.get('name') or 'unknown').lower().replace(" ", "")[:15]
            tel_slug = str(row.get('phone') or '').replace(" ", "").replace("+", "")
            id_ext = f"fct_{nombre_slug}_{tel_slug}"

        # 3. CONSTRUCCIÓN DEL OBJETO MAPEADO (Flattening)
        mapped = {
            # --- Identidad Core ---
            "id_externo": id_ext,
            "place_id": place_id,
            "nombre": row.get('name'),
            "categoria_principal": row.get('main_category'),
            "descripcion": row.get('description'),
            "description_full": row.get('description'), # Sincronizado
            
            # --- Contacto ---
            "telefono": row.get('phone'),
            "sitio_web": row.get('website'),
            "enlace_maps": row.get('link'),
            "menu_link": row.get('menu_link'),
            
            # --- Ubicación ---
            "direccion": row.get('address'),
            "ciudad": row.get('city') or (det_addr.get('city') if det_addr else None),
            "pais": row.get('country') or (det_addr.get('country') if det_addr else None),
            "provincia_estado": row.get('state') or (det_addr.get('state') if det_addr else None),
            "barrio": row.get('neighborhood') or (det_addr.get('neighborhood') if det_addr else None),
            "codigo_postal": row.get('postal_code') or (det_addr.get('postal_code') if det_addr else None),
            "calle": det_addr.get('street') if det_addr else None,
            "numero": det_addr.get('house_number') if det_addr else None,
            "latitud": float(row.get('latitude')) if row.get('latitude') else None,
            "longitud": float(row.get('longitude')) if row.get('longitude') else None,
            "plus_code": row.get('plus_code'),
            "time_zone": row.get('time_zone'),
            
            # --- Reputación y Análisis ---
            "calificacion": float(row.get('rating') or 0),
            "rating_val": float(row.get('rating') or 0),
            "total_resenas": int(row.get('reviews') or 0),
            "reviews_count": int(row.get('reviews') or 0),
            "palabras_clave_resenas": rev_keywords or [],
            "review_keywords_list": rev_keywords or [],
            "reviews_per_rating": reviews_dist,
            "featured_reviews": feat_reviews,
            "featured_question": row.get('featured_question'),
            
            # --- Operaciones y Mercado ---
            "horarios": hours,
            "hours_json": hours,
            "workday_timing": safe_json(row.get('workday_timing')),
            "rango_precio": row.get('price_range'),
            "price_range_val": row.get('price_range'),
            "es_reclamado": row.get('is_verified') == True or row.get('can_claim') == False,
            "gasta_en_ads": row.get('is_spending_on_ads') == True,
            "competidores": safe_json(row.get('competitors')),
            "competitors_list": safe_json(row.get('competitors')),
            "is_temporarily_closed": row.get('is_temporarily_closed') == True,
            "is_permanently_closed": row.get('is_permanently_closed') == True,
            
            # --- Objetos Complejos ---
            "about_json": about,
            "detailed_address_json": det_addr,
            "categories_list": safe_json(row.get('categories')),
            "images_list": safe_json(row.get('images')),
            "order_online_links": safe_json(row.get('order_online_links')),
            "reservations_info": safe_json(row.get('reservations')),
            
            # --- Metadatos Técnicos ---
            "cid": row.get('cid'),
            "data_id": row.get('data_id'),
            "query_origin": row.get('query'),
            "datos_crudos": row # Siempre guardamos el original por seguridad
        }

        # Lógica Extra: Si no hay descripción pero hay 'about', intentar extraer algo útil
        if not mapped['descripcion'] and about:
            # Intentar sacar la primera frase de alguna categoría de 'about'
            all_highlights = []
            for cat, items in about.items():
                if isinstance(items, list): all_highlights.extend([str(i) for i in items])
            if all_highlights:
                mapped['descripcion'] = f"Servicios: {', '.join(all_highlights[:5])}..."

        return mapped

class GenericMapper:
    @staticmethod
    def map_row(row, mapping_dict):
        """Mapea dinámicamente basado en un diccionario y soporta notación de puntos."""
        # Limpiar NaNs de pandas de forma segura
        def is_nan(x):
            if isinstance(x, (list, dict)): return False
            return pd.isna(x)
        
        row = {k: (None if is_nan(v) else v) for k, v in row.items()}
        
        def get_nested_val(data, key_path):
            keys = key_path.split('.')
            val = data
            for k in keys:
                if isinstance(val, dict): val = val.get(k)
                else: return None
            return val

        mapped = {}
        for src_key, dest_field in mapping_dict.items():
            val = get_nested_val(row, src_key)
            mapped[dest_field] = val
        
        if not mapped.get('id_externo'):
            nombre = str(mapped.get('nombre') or 'unknown')
            tel = str(mapped.get('telefono') or '')
            mapped['id_externo'] = f"uni_{nombre[:10]}_{tel[-8:]}"

        mapped['datos_crudos'] = row
        return mapped
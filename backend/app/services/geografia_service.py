import math
from app.models import db, Prospecto, ProspectoCompetencia

class GeografiaService:
    @staticmethod
    def calcular_distancia_haversine(lat1, lon1, lat2, lon2):
        """Calcula la distancia en KM entre dos puntos GPS."""
        if not all([lat1, lon1, lat2, lon2]): return 9999
        
        R = 6371  # Radio de la Tierra en KM
        dlat = math.radians(lat2 - lat1)
        dlon = math.radians(lon2 - lon1)
        a = (math.sin(dlat / 2) * math.sin(dlat / 2) +
             math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
             math.sin(dlon / 2) * math.sin(dlon / 2))
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        return R * c

    @staticmethod
    def vincular_competidores_cercanos(prospecto_id, radio_km=5.0):
        """Busca y vincula leads de la misma categoría en un radio dado."""
        p_objetivo = Prospecto.query.get(prospecto_id)
        if not p_objetivo or not p_objetivo.latitud: return
        
        # 1. Buscar potenciales competidores (misma categoría)
        potenciales = Prospecto.query.filter(
            Prospecto.id != prospecto_id,
            Prospecto.categoria_principal == p_objetivo.categoria_principal
        ).all()
        
        for pot in potenciales:
            if not pot.latitud: continue
            
            distancia = GeografiaService.calcular_distancia_haversine(
                p_objetivo.latitud, p_objetivo.longitud,
                pot.latitud, pot.longitud
            )
            
            if distancia <= radio_km:
                # Crear relación bidireccional si no existe
                existente = ProspectoCompetencia.query.filter_by(
                    prospecto_id=prospecto_id, competidor_id=pot.id
                ).first()
                
                if not existente:
                    nueva_rel = ProspectoCompetencia(
                        prospecto_id=prospecto_id,
                        competidor_id=pot.id,
                        distancia_km=round(distancia, 2)
                    )
                    db.session.add(nueva_rel)
        
        db.session.commit()

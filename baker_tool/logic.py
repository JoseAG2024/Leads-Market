import json

class LeadScorer:
    """Algoritmo determinista para clasificar leads."""
    
    def __init__(self, weights=None):
        # Pesos por defecto
        self.weights = weights or {
            "has_website": 20,
            "has_phone": 10,
            "high_rating": 20, # > 4.5
            "high_reviews": 15, # > 100
            "has_description": 10,
            "has_address": 10,
            "is_verified": 15
        }

    def calculate_score(self, lead_data: dict) -> int:
        score = 0
        
        # 1. Web
        if lead_data.get('sitio_web'): score += self.weights['has_website']
        
        # 2. Teléfono
        if lead_data.get('telefono'): score += self.weights['has_phone']
        
        # 3. Rating
        rating = lead_data.get('puntuacion') or lead_data.get('rating', 0)
        try:
            if float(rating) >= 4.5: score += self.weights['high_rating']
        except: pass
        
        # 4. Reseñas
        reviews = lead_data.get('numero_resenas') or lead_data.get('reviews_count', 0)
        try:
            if int(reviews) >= 100: score += self.weights['high_reviews']
        except: pass
        
        # 5. Descripción
        if lead_data.get('descripcion') or lead_data.get('about'): 
            score += self.weights['has_description']
            
        # 6. Dirección
        if lead_data.get('direccion') or lead_data.get('address'):
            score += self.weights['has_address']
            
        # 7. Verificado (si existe el campo)
        if lead_data.get('verificado') or lead_data.get('is_verified'):
            score += self.weights['is_verified']
            
        return min(max(score, 0), 100) # Asegurar rango 0-100

import base64
import json
import os
from Crypto.Cipher import AES
from Crypto.Util.Padding import pad, unpad
from Crypto.Random import get_random_bytes

# Clave hexadecimal de 32 bytes (64 caracteres hex) para AES-256
# Representa: 'super-secret-key-32-chars-length'
HEX_KEY = '73757065722d7365637265742d6b65792d33322d63686172732d6c656e677468'
SECRET_KEY = bytes.fromhex(HEX_KEY)

if len(SECRET_KEY) != 32:
    # Intento de corrección si por alguna razón la longitud es incorrecta
    SECRET_KEY = SECRET_KEY[:32].ljust(32, b'\0')

def cifrar_datos(data):
    """Cifra un objeto (dict o lista) usando AES-256-CBC."""
    from app.utils.logger import tecnico_log
    from datetime import datetime, date
    
    def json_serial(obj):
        """JSON serializer for objects not serializable by default json code"""
        if isinstance(obj, (datetime, date)):
            return obj.isoformat()
        raise TypeError ("Type %s not serializable" % type(obj))

    tecnico_log.info(f"Cifrando datos: {len(data) if isinstance(data, list) else '1 objeto'}")
    json_data = json.dumps(data, default=json_serial).encode('utf-8')
    iv = get_random_bytes(16)
    cipher = AES.new(SECRET_KEY, AES.MODE_CBC, iv)
    ct_bytes = cipher.encrypt(pad(json_data, AES.block_size))
    
    # Concatenar IV + Texto Cifrado y codificar en base64
    result = base64.b64encode(iv + ct_bytes).decode('utf-8')
    return {"payload": result}

def descifrar_datos(encrypted_payload):
    """Descifra un payload base64 usando AES-256-CBC."""
    raw_data = base64.b64decode(encrypted_payload)
    iv = raw_data[:16]
    ct = raw_data[16:]
    cipher = AES.new(SECRET_KEY, AES.MODE_CBC, iv)
    pt = unpad(cipher.decrypt(ct), AES.block_size)
    return json.loads(pt.decode('utf-8'))

import os
import json
import hashlib
from Crypto.Cipher import AES
from Crypto.Util.Padding import pad, unpad
from Crypto.Random import get_random_bytes
import base64
from app.config import settings


class AESEncryption:
    def __init__(self, key: str = None):
        self.key_bytes = bytes.fromhex(key or settings.ENCRYPTION_KEY)
        if len(self.key_bytes) != 32:
            raise ValueError("Encryption key must be 32 bytes (64 hex chars)")

    def encrypt(self, data: dict | str) -> dict:
        if isinstance(data, str):
            data = {"payload": data}
        
        plaintext = json.dumps(data).encode("utf-8")
        
        nonce = get_random_bytes(12)
        cipher = AES.new(self.key_bytes, AES.MODE_GCM, nonce=nonce)
        ciphertext, tag = cipher.encrypt_and_digest(plaintext)
        
        hmac = hashlib.sha256(nonce + ciphertext + tag).digest()
        
        payload = base64.b64encode(nonce + tag + ciphertext + hmac).decode("utf-8")
        
        return {"encrypted": True, "payload": payload}

    def decrypt(self, encrypted_payload: dict) -> dict | str:
        if not encrypted_payload.get("encrypted"):
            raise ValueError("Invalid encrypted payload")
        
        raw = base64.b64decode(encrypted_payload["payload"])
        
        nonce = raw[:12]
        tag = raw[12:28]
        ciphertext = raw[28:-32]
        received_hmac = raw[-32:]
        
        calculated_hmac = hashlib.sha256(nonce + ciphertext + tag).digest()
        
        if not hashlib.compare_digest(calculated_hmac, received_hmac):
            raise ValueError("HMAC verification failed")
        
        cipher = AES.new(self.key_bytes, AES.MODE_GCM, nonce=nonce)
        plaintext = cipher.decrypt_and_verify(ciphertext, tag)
        
        decrypted = json.loads(unpad(plaintext).decode("utf-8"))
        
        if "payload" in decrypted and len(decrypted) == 1:
            return decrypted["payload"]
        return decrypted


aes = AESEncryption()
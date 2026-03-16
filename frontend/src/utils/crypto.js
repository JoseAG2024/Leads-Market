import CryptoJS from 'crypto-js';

// Clave de cifrado idéntica a la del backend para el PMV
const SECRET_KEY_HEX = '73757065722d7365637265742d6b65792d33322d63686172732d6c656e677468';
const key = CryptoJS.enc.Hex.parse(SECRET_KEY_HEX);

/**
 * Descifra un payload Base64 que contiene IV + Datos Cifrados.
 */
export const decryptPayload = (base64Payload) => {
  try {
    if (!base64Payload || typeof base64Payload !== 'string') return [];
    
    // 1. Decodificar Base64 a WordArray
    const rawData = CryptoJS.enc.Base64.parse(base64Payload);
    
    // 2. Extraer IV (primeros 16 bytes)
    const iv = CryptoJS.lib.WordArray.create(rawData.words.slice(0, 4), 16);
    
    // 3. Extraer Texto Cifrado (el resto)
    const ciphertext = CryptoJS.lib.WordArray.create(rawData.words.slice(4), rawData.sigBytes - 16);
    
    // 4. Descifrar
    const decrypted = CryptoJS.AES.decrypt(
      { ciphertext: ciphertext },
      key,
      { 
        iv: iv, 
        mode: CryptoJS.mode.CBC, 
        padding: CryptoJS.pad.Pkcs7 
      }
    );
    
    // 5. Convertir a string UTF-8
    const jsonStr = decrypted.toString(CryptoJS.enc.Utf8);
    
    if (!jsonStr) {
      console.error("Error: El descifrado no produjo texto (clave incorrecta o datos corruptos)");
      return [];
    }
    
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('Error crítico al descifrar datos:', error);
    return [];
  }
};

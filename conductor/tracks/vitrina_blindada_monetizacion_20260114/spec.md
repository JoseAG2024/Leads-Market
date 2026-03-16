# Spec: Vitrina Blindada y Monetización (Core CRM)

## 1. Visión General
El Core CRM se transforma en un mostrador blindado. Los datos sensibles (teléfonos, emails específicos, detalles profundos) se guardan en la base de datos pero se ofuscan en el frontend hasta que se completa la transacción.

## 2. Especificaciones de Seguridad
### A. Cifrado AES
- **Algoritmo:** AES-256-CBC.
- **Flujo:** El backend cifra el objeto `lead` antes de enviarlo. El frontend lo descifra usando una clave derivada de la sesión del usuario.
- **Objetivo:** Impedir que un usuario use las DevTools de Chrome para extraer datos sin pagar.

### B. Sistema Teaser (Exhibición)
- Un lead no comprado enviará un payload "Teaser":
    - Nombre del negocio (Parcial o completo).
    - Ciudad/País.
    - **Score (Calidad IA).**
    - **Precio (Calculado en tiempo real).**
- El resto de campos vendrán nulos o con texto "Protegido".

## 3. Especificaciones de Negocio
### A. Motor de Precios
- El precio no es fijo. Se calcula dinámicamente:
    - `Precio_Lead = (Score_IA * Precio_Base_100) / 100`
    - Donde `Precio_Base_100` es un ajuste global de Admin.

### B. Wallet y Recarga (PMV)
- Pantalla de "Comprar Créditos":
    - Input de cantidad de créditos.
    - Muestra en tiempo real: `Cantidad * Valor_Punto = Total $$$`.
    - Al confirmar, muestra una vista con instrucciones de pago manual (ej: "Realice transferencia a la cuenta X y envíe comprobante").

### C. Libro Contable (Ledger)
- Cada movimiento genera una entrada en `Transaccion`.
- Los plugins de pago único se activan permanentemente; los de renta mensual tienen una `fecha_expiracion`.

## 4. Almacén de Datos (Botasaurus)
- El modelo `Prospecto` debe ser capaz de almacenar el 100% de las columnas de Botasaurus para análisis futuros, incluso si no se muestran todas al cliente final.

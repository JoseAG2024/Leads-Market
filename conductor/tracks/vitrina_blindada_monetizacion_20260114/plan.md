# Plan: Vitrina Blindada y Monetización (Core CRM)

## Fase 1: Seguridad y Ofuscación de Datos (El Blindaje) [COMPLETADA]
- [x] Task: Implementar cifrado AES en el transporte de datos (Backend/Frontend) (143928d)
- [x] Task: Teaser de Leads (Exhibir solo score y datos públicos para leads no comprados) (a86c293)
- [x] Task: Auditoría del Libro Contable (Asegurar que toda transacción se registre en 'transacciones') (dc15cd5)

## Fase 2: Motor de Precios Dinámico y Marketplace
- [x] Task: Configuración Global (Precio Base 100, Valor del Punto, Límites Mensuales) (be9579c)
- [x] Task: Cálculo de Precio según Score (Precio = Round((Score * Base100) / 100)) (d17d35a)
- [x] Task: Marketplace de Plugins (Modelos Compra Única vs Renta Mensual) (2be71ff)
- [x] Task: MenuRegistry & TabRegistry para Plugins (Extensibilidad de Interfaz) (2be71ff)

## Fase 3: Pantalla de Recarga y Wallet PMV [COMPLETADA]
- [x] Task: Interfaz de Compra de Puntos (Calculadora en tiempo real Dinero <-> Puntos) (4d74f02)
- [x] Task: Pantalla de Instrucciones de Pago (PMV - No pasarela) (4d74f02)
- [x] Task: Vista de Historial de Transacciones Detallado (4d74f02)

## Fase 4: Preparación del Almacén para Botasaurus [COMPLETADA]
- [x] Task: Expandir modelo Prospecto para contener TODOS los campos del XLSX (BD completa) (2a61704)
- [x] Task: Endpoint Seguro de Recepción (Validación de integridad del payload) (2a61704)

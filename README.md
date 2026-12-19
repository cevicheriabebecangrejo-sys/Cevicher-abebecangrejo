# 🦀 Cevichería Bebé Cangrejo — Web App PWA + POS + Club VIP

Aplicación web progresiva (PWA) desarrollada en **Next.js 14 (App Router)** y **Neon Serverless PostgreSQL**, optimizada para carga rápida en móvil (60 FPS) y pedidos directos a WhatsApp.

## Horario configurado (Hora Perú)
- **Martes a Viernes:** 9:00 a. m. – 9:00 p. m.
- **Sábados y Domingos:** 9:00 a. m. – 6:00 p. m.
- **Lunes:** Descanso (reservas abiertas para el martes)

## Funcionalidades principales
- **Carta digital y pedidos por WhatsApp:** Variantes, niveles de picante, notas, ubicación GPS, nota de pedido descargable y confirmación con voz automática.
- **Cupos de ahorro por pedido único (tipo Alibaba):** 4 niveles no acumulables (`AUTO-S50` -S/ 4, `AUTO-S100` -S/ 10, `AUTO-S200` -S/ 20, `AUTO-S500` -S/ 50) con 100 cupos en vivo por nivel y recarga en 1 toque.
- **Seguimiento en vivo (`/pedido/`):** Hasta 6 pedidos simultáneos con actualización automática cada 10 s y alertas de voz.
- **Club VIP de Sellos y Ruleta (`/club/`):** Tarjeta digital sincronizada en Neon, referidos (+2 sellos), Ruleta VIP ponderada y cláusulas obligatorias antes de activar o pedir.
- **Panel de Control Total (`/caja-bc-2026/`):** Gestión de pedidos en vivo cada 4 s con voz en cocina, stock y agotados, cierre manual de emergencia, recarga de cupos, cierre diario por WhatsApp y doble seguridad (**PIN + Clave Maestra**) para borrar pruebas.

## Despliegue rápido en Vercel (3 pasos)
1. Sube este repositorio a GitHub.
2. Impórtalo en **Vercel**.
3. Configura estas variables de entorno en tu proyecto:
   - `DATABASE_URL` = tu connection string de Neon (`postgresql://...`)
   - `OWNER_PIN` = tu PIN privado de caja (opcional, por defecto `7667`)
   - `MASTER_PASSWORD` = tu clave maestra para borrar pedidos/pruebas (opcional)

¡Listo! Las tablas (`club_members`, `orders`, `store_settings`, `coupons`) y los 4 cupos iniciales de 100 usos se crean automáticamente en Neon en la primera consulta.

## Rutas principales
- **Inicio y Carta:** `/` y `/carta/`
- **Promociones:** `/promociones/`
- **Club VIP y Ruleta:** `/club/`
- **Seguimiento de pedidos:** `/pedido/`
- **Privacidad y Términos de Promos:** `/privacidad/#terminos`
- **Panel privado del dueño:** `/caja-bc-2026/`
- 

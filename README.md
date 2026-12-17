# Cevichería Bebé Cangrejo — Web App PWA + Club de Sellos (Next.js + Neon Postgres)

## Despliegue rápido en Vercel o Netlify (3 pasos)
1. Sube esta carpeta a un repositorio en **GitHub**.
2. Importa el repositorio en **Vercel** (o **Netlify**).
3. Agrega la variable de entorno en tu proyecto:
   - `DATABASE_URL` = tu connection string de **Neon** (`postgresql://...`)
   - *(Opcional)* `OWNER_PIN` = tu clave privada de caja (por defecto es `7667`).

¡Listo! La tabla `club_members` se crea automáticamente en Neon en la primera consulta.
- Página pública de clientes: `/club/`
- Panel privado del dueño (candado 🔒 al final del pie de página): `/sello/`

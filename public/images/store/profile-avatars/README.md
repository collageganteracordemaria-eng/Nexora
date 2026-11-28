# Imágenes de fotos de perfil de NEXORA

Guarda o reemplaza las imágenes aquí:

`frontend/public/images/store/profile-avatars/`

Los tres productos iniciales apuntan a estos archivos:

- `neon-pulse.svg` — SKU `profile-avatar-neon` — 250 NC
- `astral.svg` — SKU `profile-avatar-astral` — 350 NC
- `royal.svg` — SKU `profile-avatar-royal` — 500 NC

Puedes sustituir los SVG por tus propias ilustraciones manteniendo los nombres y el formato SVG. Si prefieres PNG o WebP, cambia también el `imageUrl` del producto en `backend/src/economy/economy.service.ts` y reinicia el backend.

**Recomendación:** crea imágenes cuadradas (1:1), al menos 512×512 px, centradas y con margen para el recorte circular/cuadrado de la interfaz. Usa fondo transparente solo si el diseño lo necesita.

Las imágenes servidas desde `frontend/public` se referencian desde el navegador con una ruta que empieza por `/images/...`. No las guardes en `src/`, `dist/`, `.next/` ni en `backend/`.

Los tres SVG incluidos son marcadores provisionales para evitar imágenes rotas: reemplázalos por tus diseños. Si añades más fotos, crea un producto en `SEED_PRODUCTS` con un SKU único, categoría `profile-avatar` y `imageUrl` apuntando a su archivo público.

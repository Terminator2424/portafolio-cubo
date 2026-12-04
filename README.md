# Portafolio 3D

<!-- DEMO -->

Mi portafolio personal: un cubo Rubik que gira y se mezcla solo. Cada cara es uno de mis repositorios de GitHub, y todo el sitio se arma con lo que hay en mi cuenta, sin editar nada a mano.

**En vivo:** https://edison-gonzalez.vercel.app

![CI](https://github.com/Terminator2424/portafolio-cubo/actions/workflows/ci.yml/badge.svg) [![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=Terminator2424_portafolio-cubo&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=Terminator2424_portafolio-cubo)

## Qué hace

- Un cubo con un repo por cara. Con más proyectos pasa a octaedro, dodecaedro e icosaedro.
- Panel por proyecto: descripción, lenguajes, estado (En desarrollo / Activo) y un mini GIF si el README del repo tiene uno.
- Sección de sistemas: una tarjeta por repo, con un dibujo según su tipo (IA, backend, móvil, seguridad, 3D, datos...).
- Habilidades detectadas desde lenguajes, topics y README, ordenadas por uso.
- Español e inglés. Las descripciones se traducen solas.
- Se actualiza cada 10 minutos con token (cada hora sin token).

## Cómo funciona

Todo se calcula en el servidor (`lib/github.js`) y se guarda en caché, así que el visitante recibe la página ya armada.

- Se leen los repos públicos con descripción. Se ignoran forks, el repo de perfil y los de la lista `EXCLUDE`.
- Primero van los de `FEATURED`; después, por tamaño. Al cubo entran los primeros `TOP_PROJECTS`.
- Si la API de GitHub falla, se usan los proyectos de respaldo de `lib/profile.js`.

## Qué editar

| Archivo | Para qué |
| --- | --- |
| `lib/profile.js` | Nombre, bio, contacto, habilidades base, `FEATURED`, `EXCLUDE`, `TOP_PROJECTS`, `HIDE_SKILLS`, textos en inglés (`PROFILE_EN`, `DESC_EN`) |
| `lib/systems.js` | Ajustes opcionales de una tarjeta (`OVERRIDES`) |
| `lib/i18n.js` | Traducciones fijas de la interfaz |
| `public/cv.pdf` | Si existe, aparece el botón "Descargar CV" |
| `public/systems/` | GIF locales por nombre de proyecto (opcional) |

## Ejecutar en local

```bash
npm install
npm run dev
```

La página queda en http://localhost:3000. Para comprobar que compila: `npm run build`.

Opcional: crear `.env.local` con `GITHUB_TOKEN=...` (token de solo lectura de repositorios públicos). Se usa únicamente en el servidor, nunca lleva el prefijo `NEXT_PUBLIC_`. Sin token, GitHub limita las consultas y a veces se muestra el modo respaldo.

## Seguridad

- Sin formularios, base de datos ni inicio de sesión: la superficie de ataque es mínima.
- Los datos salen de la API pública de GitHub. Los enlaces externos se validan y se abren con `noopener noreferrer`.
- Cabeceras de seguridad (`next.config.mjs`): sin iframes, `nosniff`, HSTS, Permissions-Policy y CSP.
- Dependabot, CodeQL, escaneo de secretos con push protection, CI y SonarQube Cloud.
- Para reportar una vulnerabilidad, mira [SECURITY.md](SECURITY.md).

## Tecnologías

Next.js 14, React 18, three.js con React Three Fiber y drei, postprocessing, react-spring, Framer Motion y Tailwind CSS. Desplegado en Vercel.
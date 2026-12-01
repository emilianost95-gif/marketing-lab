# Marketing Lab

Plataforma interactiva para aprender marketing digital **tomando decisiones y viendo sus consecuencias**. El caso principal es **Ñamfri Burgers**, una hamburguesería ficticia con datos coherentes entre sí.

## Ejecutar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera dist/
npm run preview  # sirve el build
```

## Qué incluye

- **10 misiones** (diagnóstico, buyer persona, propuesta de valor, copywriting, simulador de Instagram, simulador de Meta Ads, embudo, A/B testing con test estadístico real, analytics, campaña completa).
- **16 lecciones** con explicación, ejemplo en Ñamfri Burgers, idea clave y ejercicio.
- **Feedback razonado**: cada decisión responde "Elegiste X porque ___. Puede funcionar si ___. Riesgo: ___".
- **Simuladores deterministas**: mismas decisiones → mismo resultado base (semilla derivada de las elecciones + intento).
- **Progreso**: XP (solo se suma al superar tu mejor puntaje), 5 niveles, 14 insignias, rachas diarias, todo en `localStorage`.
- **Marketing Coach** socrático (local, sin red) con interfaz lista para IA remota.
- **Mi negocio**: cargá tu propio negocio (ticket, margen, presupuesto) y usá los simuladores con tus números.

## Arquitectura

```
src/
├── components/   ui · layout · charts (SVG propios) · mission · sim · coach
├── pages/        páginas + pages/missions (lazy-loaded, 1 chunk por misión)
├── data/         Ñamfri Burgers, lecciones, misiones, niveles, insignias
├── services/     storage · analytics · simulation/* · coach/*
├── context/      ProgressContext (estado global) · CoachContext
├── hooks/        useDraft (borradores persistentes), useCountUp, …
├── utils/        formato CLP, PRNG con semilla
└── types/
```

- La lógica de negocio (simuladores, puntajes, analytics) vive en `services/` y es TypeScript puro: se puede testear sin React.
- `services/storage.ts` es la única capa que toca `localStorage`; cambiarla por una API no afecta la UI.

## Conectar una IA al Coach

`services/coach/` define la interfaz `CoachProvider`. Hay dos implementaciones:

- `LocalSocraticCoach` (por defecto): reglas por intención que responden con preguntas.
- `RemoteCoach`: hace `POST` a un endpoint propio con `{ system, messages }` y espera `{ reply }`. El prompt de sistema socrático ya está en `remoteCoach.ts`.

Para activarlo, creá `.env` con `VITE_COACH_ENDPOINT=...` (ver `.env.example`). **No pongas la API key en el frontend**: el endpoint (Netlify Function, Cloudflare Worker, etc.) es el que la guarda.

## Versión móvil (iPhone y Android)

Hay dos formas de tenerla en el teléfono. Las dos usan el mismo código.

### 1. App web instalable (PWA) — iPhone y Android, gratis

Una vez publicada en GitHub Pages (ver abajo), abrí el link en el teléfono:

- **iPhone (Safari):** botón Compartir → **"Agregar a pantalla de inicio"**.
- **Android (Chrome):** menú ⋮ → **"Instalar app"** (o aparece el aviso solo).

Queda con ícono propio, pantalla completa y **funciona sin internet** (service worker con todo precacheado).

### 2. App nativa con Capacitor

Las carpetas `android/` e `ios/` son proyectos nativos reales que empaquetan el build web.

| Comando | Qué hace |
| --- | --- |
| `npm run build:mobile` | Compila la web y la copia a `android/` e `ios/` |
| `npm run android` | Lo anterior + abre Android Studio |
| `npm run ios` | Lo anterior + abre Xcode (**solo en Mac**) |
| `npm run apk` | Compila el APK de debug por consola (requiere Android SDK) |

**APK sin instalar nada:** el workflow `.github/workflows/android.yml` compila el APK en GitHub en cada push a `main`. Descargalo desde *Actions → Android APK → Artifacts*. Si creás un tag (`git tag v1.0.0 && git push --tags`) además queda publicado en *Releases*. Para instalarlo en el teléfono hay que permitir "instalar apps de orígenes desconocidos".

**iPhone nativo:** compilar para iOS exige una Mac con Xcode. Con un Apple ID gratis podés instalarla en tu propio iPhone (la firma dura 7 días); para App Store o TestFlight se necesita la cuenta de Apple Developer (USD 99/año). Mientras tanto, la PWA es la vía práctica en iPhone.

Íconos y splash se regeneran desde `assets/` con:

```bash
npx capacitor-assets generate --android --ios --iconBackgroundColor '#08080a' --splashBackgroundColor '#08080a'
```

## Deploy web

La app usa `HashRouter` y `base: './'`, así que funciona en cualquier subcarpeta sin configurar redirects.

- **GitHub Pages**: subí el repo a `main` y en *Settings → Pages → Source* elegí **GitHub Actions**. El workflow está en `.github/workflows/deploy.yml`.
- **Netlify**: conectá el repo; `netlify.toml` ya define build y carpeta.

## Subir a GitHub

```bash
# 1. Creá un repo vacío en github.com (sin README), p.ej. "marketing-lab"
# 2. Dentro de esta carpeta:
git remote add origin https://github.com/TU_USUARIO/marketing-lab.git
git push -u origin main
```

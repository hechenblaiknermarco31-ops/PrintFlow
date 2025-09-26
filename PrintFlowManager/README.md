# PrintFlowManager – 3D-Druck Betriebssoftware (MVP)

Dieses Projekt beinhaltet:
- React + TypeScript + Vite Frontend (unter `client/`), eingebettet in einen Express-Server (`server/`)
- Tailwind + shadcn/ui
- **SharePoint/OneDrive File Picker (v8)** via `src/lib/picker.ts` + **MSAL** via `src/auth/msal.ts`
- **3D STL Viewer** (react-three-fiber + drei) via `src/components/three/stl-viewer.tsx`
- Persistenz: localStorage (Zustand-Store)

## Start (Entwicklung)
```bash
npm install
npm run dev
```
Öffne die angezeigte URL. Das Express-Backend bedient Vite im Dev-Modus.

## Build
```bash
npm run build
npm start
```
Der Server bedient dann die gebauten Assets aus `dist/public`.

## Konfiguration (MSAL/SharePoint Picker)
- Lege in Cloud/Pages/ lokal eine ENV Variable `VITE_AAD_CLIENT_ID` an **oder**
- trage in den **Einstellungen** der App die Azure AD Client ID ein (wird im localStorage gespeichert).
- Scopes sind standardmäßig: `openid profile offline_access SharePoint.MyFiles.Read`

## Hinweise 3D-Viewer
- Der STL-Viewer rendert ein Platzhalter-Mesh, wenn CORS das Laden blockiert. Für produktiven Einsatz bitte `useLoader(STLLoader, url)` verwenden und ggf. CORS/Proxy konfigurieren.

# STBlock Updates Setup

## Objetivo

Dejar este esquema:

- código privado: `STB-Academy/stblock-desktop`
- updates públicas para clientes: `STB-Academy/stblock-updates`

## Lo que debes crear en GitHub

### 1. Repo público de updates

Crea un repositorio público llamado:

- `STB-Academy/stblock-updates`

No hace falta subir código ahí manualmente.

### 2. Token para publicar releases

Crea un token de GitHub con permisos para:

- `Contents: Read and Write`

Si usas Fine-grained token:

- owner: `STB-Academy`
- repository access: `stblock-updates`
- permissions:
  - `Contents: Read and write`

### 3. Secret en el repo privado

En el repo privado `STB-Academy/stblock-desktop`:

1. entra a `Settings`
2. entra a `Secrets and variables`
3. entra a `Actions`
4. crea un secret llamado:
   - `UPDATES_REPO_TOKEN`
5. pega el token

## Cómo publicar una actualización después

1. cambias versión local:

```powershell
npm run release:patch
```

2. haces commit
3. haces push
4. en GitHub vas a `Actions`
5. ejecutas `Publish Windows Update`

El workflow compila y publica la release en:

- `STB-Academy/stblock-updates`

## Qué ve el cliente

Cuando el cliente abre la app:

1. consulta el repo público `stblock-updates`
2. si hay nueva versión, aparece el aviso
3. acepta instalar
4. descarga e instala

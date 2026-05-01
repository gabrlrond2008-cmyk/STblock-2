# GitHub Desktop Flow

## Lo importante

Nada se sube automaticamente solo por guardar archivos.

Para que tus cambios lleguen a GitHub tienes que:

1. guardar los cambios en tu computadora
2. hacer **Commit** en GitHub Desktop
3. hacer **Push origin** en GitHub Desktop

## Flujo simple de trabajo

### 1. Hacer cambios

Editas archivos normalmente en el proyecto.

### 2. Ver cambios en GitHub Desktop

Abres GitHub Desktop y veras la lista de archivos cambiados.

### 3. Guardar cambios en GitHub

En GitHub Desktop:

- escribes un resumen corto
- presionas **Commit to main**
- luego presionas **Push origin**

Eso sube tu respaldo al repo privado.

## Cómo sacar una nueva versión

Antes de publicar una actualización, primero cambia la versión local.

En terminal, dentro del proyecto:

```powershell
npm run release:patch
```

Eso cambia por ejemplo:

- `1.0.0` -> `1.0.1`

Luego:

1. haces commit
2. haces push
3. entras a GitHub
4. abres **Actions**
5. ejecutas el workflow **Publish Windows Update**

## Qué hace el workflow

El workflow:

- lee la versión de `package.json`
- compila Windows
- publica los artefactos en el repo público de actualizaciones

## Importante sobre actualizaciones para clientes

El repo privado te sirve muy bien para:

- respaldo
- código fuente
- automatización

Pero **un repo privado no es el canal final de updates para clientes**.

Para clientes finales, lo recomendable es:

- mantener este repo de código en privado
- publicar solo los binarios de actualización en un canal público o controlado aparte

La opción más simple después es crear un repo público solo para releases, por ejemplo:

- `STB-Academy/stblock-updates`

y dejar este repo privado solo para desarrollo.

## Flujo final recomendado

- `STB-Academy/stblock-desktop`: privado, código fuente
- `STB-Academy/stblock-updates`: público, binarios y actualizaciones

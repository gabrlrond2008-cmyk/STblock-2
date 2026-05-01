# Update Release Flow

## Objetivo

STBlock usa `electron-builder` + `electron-updater` para actualizar la aplicacion principal y `openblock-resource` para actualizar recursos externos.

## Configuracion actual

La aplicacion principal esta configurada para buscar releases en:

- `owner`: `jeasonbello95`
- `repo`: `stblock-desktop`
- `private`: `true`

Archivo:

- `electron-builder.yaml`

## Que ve el cliente

1. Abre STBlock.
2. Si hay internet, la app consulta si existe una version mas nueva.
3. Si existe, aparece el aviso de actualizacion.
4. El usuario acepta.
5. La app descarga e instala.

## Como aprobar una actualizacion

La actualizacion no aparece al cliente hasta que exista una nueva release publicada en GitHub.

Flujo recomendado:

1. Cambiar `version` en `package.json`.
2. Construir el instalador.
3. Publicar una nueva GitHub Release del repo `stblock-desktop`.
4. Adjuntar los artefactos generados por `electron-builder`.
5. Publicar la release.

Mientras la release siga en borrador, los clientes no deberian verla como release estable.

## Notas

- Si el repo sigue siendo privado, el entorno de publicacion debe tener autenticacion valida.
- Si se quiere simplificar la distribucion para clientes finales, conviene evaluar pasar los binarios a un canal `generic` o a releases publicas solo para artefactos.

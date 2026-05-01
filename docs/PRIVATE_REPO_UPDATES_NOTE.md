# Private Repo Updates Note

## Estado actual

El código fuente de STBlock está guardado en un repositorio privado:

- `STB-Academy/stblock-desktop`

El canal planeado para actualizaciones de clientes es:

- `STB-Academy/stblock-updates`

Eso está bien para desarrollo y respaldo.

## Límite importante

Para que una app instalada en computadoras de clientes pueda auto-actualizarse con `electron-updater`, el canal de descarga de actualizaciones debe ser accesible desde esas computadoras.

Con un repositorio privado, normalmente eso implica autenticación en cada cliente.

Eso no es una buena experiencia para usuarios finales.

## Recomendación

Separar:

- repo privado: código fuente
- repo público o canal público controlado: instaladores y archivos de actualización

Ejemplo recomendado:

- privado: `STB-Academy/stblock-desktop`
- público: `STB-Academy/stblock-updates`

## Qué falta para auto updates reales a clientes

1. crear el repo o canal público de updates
2. crear un token con permisos para publicar releases en ese repo
3. guardar ese token como secret `UPDATES_REPO_TOKEN` en el repo privado `stblock-desktop`
4. publicar una primera release desde GitHub Actions
5. probar desde una instalación anterior

## Qué ya quedó listo

- repo privado configurado
- respaldo en GitHub funcionando
- flujo simple de commit/push definido
- configuración de publicación apuntando al repo público de updates
- workflow sencillo de publicación Windows listo

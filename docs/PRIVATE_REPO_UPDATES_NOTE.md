# Private Repo Updates Note

## Estado actual

El código fuente de STBlock está guardado en un repositorio privado:

- `STB-Academy/stblock-desktop`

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
2. cambiar `electron-builder.yaml` para publicar allí
3. publicar una primera release desde ese canal
4. probar desde una instalación anterior

## Qué ya quedó listo

- repo privado configurado
- respaldo en GitHub funcionando
- flujo simple de commit/push definido
- workflow sencillo de publicación Windows listo

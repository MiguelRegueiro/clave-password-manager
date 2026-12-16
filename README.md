<h1 align="left"><img src="logo.png" width="64" alt="Clave logo" align="absmiddle" />&nbsp;Clave</h1>

Aplicación nativa de Android para gestionar contraseñas. Guarda las cuentas de forma local y permite generar contraseñas seguras y completar credenciales mediante Autofill.

## Funciones

- Desbloqueo con biometría, PIN, patrón o contraseña.
- Gestión y búsqueda de cuentas por categorías.
- Generador de contraseñas configurables.
- Autorrelleno de credenciales en aplicaciones y webs compatibles.
- Apariencia clara, oscura o adaptada al sistema.
- Cifrado local con Android Keystore; no utiliza servidor ni sincronización en la nube.

**[Probar la demo interactiva ↗](https://miguelregueiro.github.io/clave-password-manager/)**

## Capturas

<p align="center">
  <img src="assets/screenshots/inicio-biometrico.jpg" alt="Pantalla de desbloqueo biométrico" width="18%" />
  <img src="assets/screenshots/cuentas.jpg" alt="Lista de cuentas" width="18%" />
  <img src="assets/screenshots/generador.jpg" alt="Generador de contraseñas" width="18%" />
  <img src="assets/screenshots/categorias-oscuro.jpg" alt="Categorías en modo oscuro" width="18%" />
  <img src="assets/screenshots/ajustes.jpg" alt="Ajustes de la aplicación" width="18%" />
</p>

<p align="center">
  <img src="assets/screenshots/inicio-claro.jpg" alt="Pantalla de desbloqueo en modo claro" width="18%" />
  <img src="assets/screenshots/nueva-cuenta-claro.jpg" alt="Nueva cuenta en modo claro" width="18%" />
  <img src="assets/screenshots/generador-claro.jpg" alt="Generador de contraseñas en modo claro" width="18%" />
  <img src="assets/screenshots/categorias-claro.jpg" alt="Categorías en modo claro" width="18%" />
  <img src="assets/screenshots/nueva-categoria-claro.jpg" alt="Crear una categoría en modo claro" width="18%" />
</p>

## Ejecutar el proyecto

Requiere Android 11 o superior, JDK 17 y Android SDK 36.

```sh
./build-apk.sh --check
./build-apk.sh
```

El APK se genera en `artifacts/clave.apk`. Para desarrollo, abre la carpeta `native/` con Android Studio y usa JDK 17.

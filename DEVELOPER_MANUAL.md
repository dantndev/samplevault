# Manual de Implementación - SampleVault

Este manual te guiará paso a paso para poner en marcha tu aplicación globalmente. He configurado todo para que sea lo más fácil posible.

**Solo necesitas hacer 3 cosas:**
1.  Subir el servidor a la nube (Render).
2.  Copiar la dirección de tu servidor en el código.
3.  Generar el instalador para tus usuarios.

---

## Paso 1: Subir el Servidor a la Nube (Render)

Vamos a usar Render.com para alojar el "cerebro" de tu aplicación (el servidor que gestiona usuarios). Ya he configurado tus claves de MongoDB en el código, así que no necesitas configurar nada complicado.

1.  **Sube este código a GitHub**: Asegúrate de que esta carpeta del proyecto esté en un repositorio de GitHub.
2.  Ve a [https://render.com](https://render.com) y crea una cuenta gratuita.
3.  Haz clic en el botón **"New +"** y selecciona **"Web Service"**.
4.  Conecta tu repositorio de GitHub.
5.  Busca tu repositorio "SampleVault" y dale a **Connect**.
6.  Verás un formulario. **Rellena SOLO esto**:
    *   **Name**: `samplevault-api` (o lo que quieras).
    *   **Region**: Elige la más cercana a ti (ej. Ohio, Frankfurt).
    *   **Branch**: `main` (o la rama donde esté tu código).
    *   **Root Directory**: Escribe `server` (¡Importante! Escribe `server` en minúsculas).
    *   **Runtime**: `Node`.
    *   **Build Command**: `npm install`.
    *   **Start Command**: `node index.js`.
    *   **Instance Type**: Free (Gratis).
7.  Baja hasta el final y haz clic en **"Create Web Service"**.

**¡Listo!** Espera unos minutos. Render instalará todo.
Cuando termine, verás un mensaje verde que dice "Live".
Arriba a la izquierda, verás la URL de tu servidor. Se verá algo como:
`https://samplevault-api.onrender.com`

**COPIA ESA URL.** La necesitarás ahora.

---

## Paso 2: Conectar la App al Servidor

Ahora debemos decirle a la aplicación de escritorio dónde encontrar ese servidor que acabas de crear.

1.  En los archivos de tu proyecto, abre la carpeta `src` -> `main` -> archivo `auth.ts`.
2.  Busca la línea 12 aproximadamente, donde dice:
    ```typescript
    const API_URL = process.env.VITE_API_URL || 'http://localhost:5000/api';
    ```
3.  Reemplaza **toda** esa línea por lo siguiente (¡No olvides poner `/api` al final!):
    ```typescript
    // PEGA AQUÍ TU URL DE RENDER + /api
    const API_URL = 'https://samplevault-api.onrender.com/api';
    ```
    *Ejemplo real: `const API_URL = 'https://samplevault-api-x9z2.onrender.com/api';`*

4.  Guarda el archivo.

---

## Paso 3: Crear el Instalador

Ahora vamos a crear el archivo `.exe` (Windows) o `.dmg` (Mac) que le darás a tus usuarios.

1.  Abre la terminal en la carpeta principal de tu proyecto.
2.  Escribe el siguiente comando y pulsa Enter:
    ```bash
    npm run build
    ```
3.  Espera unos minutos. Verás mucho texto en pantalla.
4.  Cuando termine, aparecerá una nueva carpeta llamada `dist-build` en tu proyecto.
5.  Abre esa carpeta.
    *   **Windows**: Busca el archivo que termina en `.exe` (ej. `SampleVault Setup 1.0.0.exe`).
    *   **Mac**: Busca el archivo que termina en `.dmg`.

---

## Paso 4: ¡A Vender!

1.  Sube ese archivo `.exe` o `.dmg` a donde quieras (Google Drive, tu página web, WeTransfer).
2.  Pásale el enlace a tus usuarios.
3.  Cuando lo instalen y creen una cuenta, ¡se guardará automáticamente en tu base de datos de MongoDB!

¡Felicidades! Tienes una aplicación de software profesional funcionando globalmente.

# Pruebas automáticas de Postman – Market-Road

Archivos:
- `Market-Road.pruebas.postman_collection.json`: 82 peticiones con pruebas (`pm.test`) en 8 grupos (verificación, autenticación, perfil, publicaciones, mensajes y venta con confirmación, soporte, panel de soporte, administración, errores). Además hay 4 pruebas generales que se aplican a todas (respuesta en menos de 5 s, nunca 500, los errores traen `mensaje`).
- `Market-Road.pruebas.postman_environment.json`: entorno con las cuentas de prueba y las variables (los tokens e ids se llenan solos).
- `foto-prueba.png`: foto que usa la petición "C1 Crear publicación".
- `Market-Road.postman_collection.json` y `Market-Road.local.postman_environment.json`: colección manual anterior (sin scripts).

Cómo ejecutarla:
1. `docker compose up -d` y esperar a que los servicios estén `healthy`.
2. En Postman: importar la colección y el entorno, elegir el entorno "Market-Road · pruebas".
3. Ajustes → *Working directory* = esta carpeta (`Documentos/postman`), para que encuentre `foto-prueba.png`.
4. Collection Runner → *Run* (mantener el orden; cada grupo depende del anterior).

Con newman (línea de comandos):
```
newman run Market-Road.pruebas.postman_collection.json -e Market-Road.pruebas.postman_environment.json --working-dir .
```

Notas: la colección es repetible (usa `{{$timestamp}}` para el correo y el título) y no modifica las cuentas de prueba: las pruebas destructivas (deshabilitar y eliminar) se hacen con la persona creada en A6.

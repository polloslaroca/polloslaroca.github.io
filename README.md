# Pollos La Roca

**Entrada única:** https://polloslaroca.github.io/ — chofer y cargador entran directo; Oficina, con su cuenta.


Por ahora Chofer y Cargador funcionan sin cuenta y mandan todo por PDF; solo Oficina usa la nube.

- **Chofer** → https://polloslaroca.github.io/chofer/ (control operativo del día)
- **Oficina** → https://polloslaroca.github.io/oficina/ (control del mes: lo que hacía el Excel)
- **Cargador** → https://polloslaroca.github.io/cargador/ (ventas en ruta y PDF de la hoja)

Las apps se instalan en el celular y funcionan sin señal. Los datos se guardan en el teléfono y, al entrar con la cuenta, en la nube (Firestore).

**Este código es público.** Nunca pongas aquí nombres, teléfonos, precios de clientes, respaldos ni contraseñas: van en la nube, con sesión.

Para publicar una versión nueva de una app: cambiar `VERSION` en su `sw.js` y el número de versión en su `index.html`. Los teléfonos la reciben la segunda vez que abren la app.

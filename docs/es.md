# Mylight150 batterie virtuelle

Batería virtual MyLight150 para Gladys: excedente solar abonado, saldo, producción y tarifa delegada. Servicio en la nube, Francia.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Mylight150 batterie virtuelle** y pulse **Instalar**.
3. Espere a que arranque el contenedor.

## Configuración

Introduzca el correo y la contraseña de su cuenta MyLight150 y use **Probar la conexión**. Ajustes opcionales: la dirección de la API (deje la predeterminada), el umbral de saldo bajo (kWh) y el intervalo de actualización (60 a 3600 s, 900 por defecto). La contraseña se guarda como secreto.

## Uso

En la pestaña **Descubrimiento**, añada el dispositivo **MyLight150 virtual battery**. Expone cuatro valores de solo lectura: excedente solar abonado (kWh), saldo de la batería virtual (kWh), producción solar (kWh) y tarifa delegada (EUR/kWh).

**Tarificación delegada:** en el asistente de contratos de energía, elija la plantilla **Tarifa delegada MyLight150**. Gladys pedirá entonces a la integración que valore su consumo con la tarifa que devuelve MyLight150.

## Escenas y paneles

- Disparador **Excedente solar abonado**: se activa cuando el excedente abonado aumenta (variables: `credited_kwh`, `total_credited_kwh`).
- Disparador **Saldo bajo**: se activa cuando el saldo baja del umbral configurado (variable: `balance_kwh`).
- Acción **Actualizar datos de MyLight150**: lee la nube ahora y devuelve `stored_kwh`, `credited_kwh` y `production_kwh`.
- Widget **Batería virtual**: saldo, excedente, producción, estado de la nube y botón de actualizar.

## Límites

MyLight150 no publica una API pública documentada: los puntos de acceso y nombres de campos usados son suposiciones que pueden requerir ajustes con el servicio real. El servicio es de solo lectura.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-mylight150-batterie-virtuelle/issues).

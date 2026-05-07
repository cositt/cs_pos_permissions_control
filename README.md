# cs_pos_permissions_control — Control Permisos TPV

Módulo de Cositt Technology para bloquear acciones sensibles en el TPV de Odoo 19.

## Objetivo

Permite configurar por Punto de Venta qué operaciones pueden realizar los usuarios
operativos (cajeros), sin afectar a los gestores ni al flujo estándar de venta y cobro.

## Configuración

Ir a: **Punto de Venta › Configuración › Puntos de venta › [TPV] › pestaña "Control de permisos"**

| Campo | Descripción |
|---|---|
| Activar control de permisos TPV | Interruptor principal. Si está desactivado, Odoo funciona como estándar. |
| Bloquear cambio manual de precio | Impide modificar el precio unitario de una línea desde el numpad. |
| Bloquear descuentos manuales | Impide aplicar descuento (%) en líneas desde el numpad. |
| Bloquear cambio de tarifa/lista de precios | Impide cambiar la tarifa/pricelist del pedido. |
| Bloquear consulta/descarga de venta diaria | Oculta y bloquea la opción "Print Report" del menú. |

La configuración es **por Punto de Venta**, no afecta a otros TPV con configuración diferente.

## Excepción para gestores

Los usuarios con rol **Manager** en el TPV pueden realizar todas las operaciones aunque
los bloqueos estén activos. Los cajeros estándar quedan restringidos.

## Implementación técnica

### Bloqueo de precio
- `cashierHasPriceControlRights()` devuelve `false` → el botón "Price" del numpad queda deshabilitado.
- `OrderSummary.setLinePrice()` también comprueba el bloqueo (defensa en profundidad).

### Bloqueo de descuento
- `PosStore.setDiscountFromUI()` comprueba el bloqueo antes de aplicar el descuento.
- `ProductScreen.getNumpadButtons()` marca el botón "%" como disabled visualmente.

### Bloqueo de tarifa
- `ControlButtons.clickPricelist()` bloquea la apertura del selector.
- El botón de tarifa se oculta en el template via XPath.

### Bloqueo de venta diaria
- `Navbar.showSaleDetails()` bloquea la ejecución del informe.
- El DropdownItem "Print Report" se oculta en el template via XPath.
- **No afecta** al botón de impresión en el popup de cierre de caja.

## Limitaciones conocidas

- **Descuentos automáticos por promociones**: Si Odoo aplica descuentos automáticamente
  mediante reglas de precios o promociones programadas, estos **no se bloquean**.
  Solo se bloquean los descuentos que el usuario introduce manualmente desde el numpad.

- **Venta diaria sin impresora**: La opción "Print Report" solo aparece cuando hay una
  impresora conectada (`hardwareProxy.printer`). Si no hay impresora configurada, esa
  opción no existe de base y no hay nada que bloquear.

- **Acceso backend**: Este módulo solo protege la interfaz del TPV. Un usuario con acceso
  al backend de Odoo puede igualmente consultar ventas desde los menús de administración.
  Para restricciones de backend, configurar los grupos y permisos de usuario en Odoo.

## Instalación

```bash
# Primera instalación
docker compose run --rm odoo odoo -d db-villanos -i cs_pos_permissions_control --stop-after-init
docker compose restart odoo
```

## Actualización

```bash
docker compose run --rm odoo odoo -d db-villanos -u cs_pos_permissions_control --stop-after-init
docker compose restart odoo
```

## Pruebas manuales

1. **Control desactivado**: Verificar que el TPV funciona como estándar (precio, descuento, tarifa accesibles).
2. **Bloquear precio**: Activar `cs_block_price_change`. Comprobar que el botón "Price" aparece deshabilitado y que si se intenta modificar el precio aparece el mensaje.
3. **Bloquear descuento**: Activar `cs_block_discount`. Comprobar que el botón "%" está deshabilitado y que si se intenta aplicar descuento aparece el mensaje.
4. **Bloquear tarifa**: Activar `cs_block_pricelist_change`. Comprobar que el botón de tarifa desaparece del popup de acciones y que si se accede por otro medio aparece el mensaje.
5. **Bloquear venta diaria**: Activar `cs_block_daily_sales_download`. Comprobar que "Print Report" no aparece en el menú hamburguesa.
6. **Gestor exento**: Con rol Manager, verificar que todas las acciones siguen disponibles aunque los bloqueos estén activos.
7. **Dos TPV distintos**: Verificar que la configuración de un TPV no afecta al otro.

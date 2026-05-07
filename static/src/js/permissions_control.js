/** @odoo-module **/

import { PosStore } from "@point_of_sale/app/services/pos_store";
import { ProductScreen } from "@point_of_sale/app/screens/product_screen/product_screen";
import { OrderSummary } from "@point_of_sale/app/screens/product_screen/order_summary/order_summary";
import { Navbar } from "@point_of_sale/app/components/navbar/navbar";
import { patch } from "@web/core/utils/patch";
import { _t } from "@web/core/l10n/translation";
import { AlertDialog } from "@web/core/confirmation_dialog/confirmation_dialog";

const BLOCKED_MSG = () => _t("Lo siento, pero no tiene permisos suficientes.");

function isBlocked(config, field) {
    return Boolean(config.cs_permissions_control_enabled && config[field]);
}

function isManager(pos) {
    return pos?.cashier?._role === "manager";
}

// ── PosStore ─────────────────────────────────────────────────────────────────
patch(PosStore.prototype, {
    // Deshabilita el botón "Precio" en el numpad cuando el usuario está bloqueado
    cashierHasPriceControlRights() {
        if (isBlocked(this.config, "cs_block_price_change") && !isManager(this)) {
            return false;
        }
        return super.cashierHasPriceControlRights();
    },

    // Bloquea la aplicación de descuentos desde el modelo
    async setDiscountFromUI(line, val) {
        if (isBlocked(this.config, "cs_block_discount") && !isManager(this)) {
            this.dialog.add(AlertDialog, {
                title: _t("Permiso denegado"),
                body: BLOCKED_MSG(),
            });
            return;
        }
        return super.setDiscountFromUI(line, val);
    },

    // Bloquea el cambio de lista de precios (Odoo 19: selectPricelist)
    async selectPricelist(pricelist) {
        if (isBlocked(this.config, "cs_block_pricelist_change") && !isManager(this)) {
            this.dialog.add(AlertDialog, {
                title: _t("Permiso denegado"),
                body: BLOCKED_MSG(),
            });
            return;
        }
        return super.selectPricelist(pricelist);
    },
});

// ── ProductScreen ─────────────────────────────────────────────────────────────
patch(ProductScreen.prototype, {
    // Desactiva visualmente el botón de descuento
    getNumpadButtons() {
        const buttons = super.getNumpadButtons();
        if (isBlocked(this.pos.config, "cs_block_discount") && !isManager(this.pos)) {
            return buttons.map((b) =>
                b.value === "discount" ? { ...b, disabled: true } : b
            );
        }
        return buttons;
    },

    // Bloquea el cambio de modo en el numpad (primera línea de defensa para precio)
    onNumpadClick(buttonValue) {
        if (buttonValue === "price" &&
            isBlocked(this.pos.config, "cs_block_price_change") &&
            !isManager(this.pos)) {
            this.dialog.add(AlertDialog, {
                title: _t("Permiso denegado"),
                body: BLOCKED_MSG(),
            });
            return;
        }
        if (buttonValue === "discount" &&
            isBlocked(this.pos.config, "cs_block_discount") &&
            !isManager(this.pos)) {
            this.dialog.add(AlertDialog, {
                title: _t("Permiso denegado"),
                body: BLOCKED_MSG(),
            });
            return;
        }
        return super.onNumpadClick(buttonValue);
    },
});

// ── OrderSummary ──────────────────────────────────────────────────────────────
patch(OrderSummary.prototype, {
    // Segunda línea de defensa: bloquea la escritura real del precio
    async setLinePrice(line, price) {
        if (isBlocked(this.pos.config, "cs_block_price_change") && !isManager(this.pos)) {
            this.dialog.add(AlertDialog, {
                title: _t("Permiso denegado"),
                body: BLOCKED_MSG(),
            });
            return;
        }
        return super.setLinePrice(line, price);
    },
});

// ── Navbar ────────────────────────────────────────────────────────────────────
patch(Navbar.prototype, {
    // Bloquea la consulta/descarga de venta diaria
    async showSaleDetails() {
        if (isBlocked(this.pos.config, "cs_block_daily_sales_download") && !isManager(this.pos)) {
            this.dialog.add(AlertDialog, {
                title: _t("Permiso denegado"),
                body: BLOCKED_MSG(),
            });
            return;
        }
        return super.showSaleDetails();
    },
});

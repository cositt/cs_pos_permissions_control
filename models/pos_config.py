# -*- coding: utf-8 -*-
from odoo import fields, models


class PosConfig(models.Model):
    _inherit = 'pos.config'

    cs_permissions_control_enabled = fields.Boolean(
        string='Activar control de permisos TPV',
        default=False,
    )
    cs_block_price_change = fields.Boolean(
        string='Bloquear cambio manual de precio',
        default=False,
    )
    cs_block_discount = fields.Boolean(
        string='Bloquear descuentos manuales',
        default=False,
    )
    cs_block_pricelist_change = fields.Boolean(
        string='Bloquear cambio de tarifa/lista de precios',
        default=False,
    )
    cs_block_daily_sales_download = fields.Boolean(
        string='Bloquear consulta/descarga de venta diaria',
        default=False,
    )

    def get_statistics_for_session(self, session):
        statistics = super().get_statistics_for_session(session)
        if self.env.user.has_group(
            'cs_pos_permissions_control.group_pos_dashboard_financial_info'
        ):
            return statistics

        return {
            'date': statistics.get('date', {}),
            'cash': {},
            'orders': {
                'paid': False,
                'draft': False,
            },
        }

# -*- coding: utf-8 -*-
{
    'name': 'Control Permisos TPV',
    'version': '1.0.0',
    'category': 'Sales/Point of Sale',
    'summary': 'Control de permisos operativos del TPV por punto de venta',
    'description': """
Control de permisos operativos del TPV.

Funcionalidades:
- Bloqueo de cambio manual de precio por línea
- Bloqueo de descuentos manuales
- Bloqueo de cambio de tarifa/lista de precios
- Bloqueo de consulta/descarga de venta diaria
- Configurable por Punto de Venta
- Los gestores (rol=manager) pueden saltarse las restricciones

Compatible con Odoo 19 Enterprise.
    """,
    'author': 'Cositt Technology',
    'website': 'https://cositt.com',
    'license': 'LGPL-3',
    'depends': ['point_of_sale'],
    'data': [
        'security/security.xml',
        'views/pos_config_views.xml',
        'views/point_of_sale_dashboard_views.xml',
    ],
    'assets': {
        'point_of_sale._assets_pos': [
            'cs_pos_permissions_control/static/src/js/permissions_control.js',
            'cs_pos_permissions_control/static/src/xml/permissions_control.xml',
        ],
    },
    'installable': True,
    'application': False,
    'auto_install': False,
}

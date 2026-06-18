<?php

return [
    'RM_ACCOUNTANT_SLUG' => 'RM Accountant',
    'RM_PICKER_SLUG' => 'RM Picker',
    'notifications' => [
        'default_cooldown_hours' => env('NOTIFICATION_COOLDOWN', 24),
        'urgent_cooldown_hours' => 1,
        'expiry_alert_days' => 30,
        'expiry_cooldown_hours' => 24
    ],
    'arriving_stock_notification_cooldown_hours' => 7 * 24 * 60 * 60 ,
    'ROLES' => [
        'RM_PICKER' => "RM Picker",
        'RM_MANAGER' => "RM Accountant",
        'RM_QA_MANAGER' => "QA Material Manager",
        'WAREHOUSE_SUPERVISOR' => "Warehouse Manager",
    ]
];
<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class PermissionsTableSeeder extends Seeder
{

    /**
     * Auto generated seed file
     *
     * @return void
     */
    public function run()
    {
        

        \DB::table('permissions')->delete();
        
        \DB::table('permissions')->insert(array (
            0 => 
            array (
                'id' => 1,
                'module' => 'Warehouse',
                'name' => 'Operational Admin',
                'slug' => 'warehouse.dependencies.view',
                'created_at' => '2026-05-31 12:55:20',
                'updated_at' => '2026-05-31 12:55:20',
            ),
            1 => 
            array (
                'id' => 2,
                'module' => 'Warehouse',
                'name' => 'Operational Admin',
                'slug' => 'warehouse.dependencies.add',
                'created_at' => '2026-05-31 12:55:20',
                'updated_at' => '2026-05-31 12:55:20',
            ),
            2 => 
            array (
                'id' => 3,
                'module' => 'Warehouse',
                'name' => 'Operational Admin',
                'slug' => 'warehouse.dependencies.update',
                'created_at' => '2026-05-31 12:55:20',
                'updated_at' => '2026-05-31 12:55:20',
            ),
            3 => 
            array (
                'id' => 4,
                'module' => 'Warehouse',
                'name' => 'Operational Admin',
                'slug' => 'warehouse.dependencies.delete',
                'created_at' => '2026-05-31 12:55:20',
                'updated_at' => '2026-05-31 12:55:20',
            ),
            4 => 
            array (
                'id' => 5,
                'module' => 'Warehouse',
                'name' => 'Operational Admin',
                'slug' => 'warehouse.view',
                'created_at' => '2026-05-31 12:55:20',
                'updated_at' => '2026-05-31 12:55:20',
            ),
            5 => 
            array (
                'id' => 6,
                'module' => 'Warehouse',
                'name' => 'Operational Admin',
                'slug' => 'warehouse.add',
                'created_at' => '2026-05-31 12:55:20',
                'updated_at' => '2026-05-31 12:55:20',
            ),
            6 => 
            array (
                'id' => 7,
                'module' => 'Warehouse',
                'name' => 'Operational Admin',
                'slug' => 'warehouse.update',
                'created_at' => '2026-05-31 12:55:20',
                'updated_at' => '2026-05-31 12:55:20',
            ),
            7 => 
            array (
                'id' => 8,
                'module' => 'Warehouse',
                'name' => 'Operational Admin',
                'slug' => 'warehouse.delete',
                'created_at' => '2026-05-31 12:55:20',
                'updated_at' => '2026-05-31 12:55:20',
            ),
            8 => 
            array (
                'id' => 9,
                'module' => 'Warehouse',
                'name' => 'Operational Admin',
                'slug' => 'warehouse.label',
                'created_at' => '2026-05-31 12:55:20',
                'updated_at' => '2026-05-31 12:55:20',
            ),
            9 => 
            array (
                'id' => 10,
                'module' => 'Warehouse',
                'name' => 'Operational Admin',
                'slug' => 'warehouse.batches.view',
                'created_at' => '2026-05-31 12:55:20',
                'updated_at' => '2026-05-31 12:55:20',
            ),
            10 => 
            array (
                'id' => 11,
                'module' => 'Warehouse',
                'name' => 'Operational Admin',
                'slug' => 'warehouse.batches.label',
                'created_at' => '2026-05-31 12:55:20',
                'updated_at' => '2026-05-31 12:55:20',
            ),
            11 => 
            array (
                'id' => 12,
                'module' => 'Warehouse',
                'name' => 'Supervisor',
                'slug' => 'warehouse.material.request.view',
                'created_at' => '2026-05-31 12:56:12',
                'updated_at' => '2026-05-31 12:56:12',
            ),
            12 => 
            array (
                'id' => 13,
                'module' => 'Warehouse',
                'name' => 'Supervisor',
                'slug' => 'warehouse.material.request.update',
                'created_at' => '2026-05-31 12:56:12',
                'updated_at' => '2026-05-31 12:56:12',
            ),
            13 => 
            array (
                'id' => 14,
                'module' => 'Warehouse',
                'name' => 'Supervisor',
                'slug' => 'warehouse.fields.view',
                'created_at' => '2026-05-31 12:56:12',
                'updated_at' => '2026-05-31 12:56:12',
            ),
            14 => 
            array (
                'id' => 15,
                'module' => 'Warehouse',
                'name' => 'Supervisor',
                'slug' => 'warehouse.fields.add',
                'created_at' => '2026-05-31 12:56:12',
                'updated_at' => '2026-05-31 12:56:12',
            ),
            15 => 
            array (
                'id' => 16,
                'module' => 'Warehouse',
                'name' => 'Supervisor',
                'slug' => 'warehouse.fields.update',
                'created_at' => '2026-05-31 12:56:12',
                'updated_at' => '2026-05-31 12:56:12',
            ),
            16 => 
            array (
                'id' => 17,
                'module' => 'Warehouse',
                'name' => 'Supervisor',
                'slug' => 'warehouse.fields.delete',
                'created_at' => '2026-05-31 12:56:12',
                'updated_at' => '2026-05-31 12:56:12',
            ),
            17 => 
            array (
                'id' => 18,
                'module' => 'Warehouse',
                'name' => 'Warehouse Manager',
                'slug' => 'warehouse.venders.view',
                'created_at' => '2026-05-31 12:57:09',
                'updated_at' => '2026-05-31 12:57:09',
            ),
            18 => 
            array (
                'id' => 19,
                'module' => 'Warehouse',
                'name' => 'Warehouse Manager',
                'slug' => 'warehouse.venders.add',
                'created_at' => '2026-05-31 12:57:09',
                'updated_at' => '2026-05-31 12:57:09',
            ),
            19 => 
            array (
                'id' => 20,
                'module' => 'Warehouse',
                'name' => 'Warehouse Manager',
                'slug' => 'warehouse.venders.update',
                'created_at' => '2026-05-31 12:57:09',
                'updated_at' => '2026-05-31 12:57:09',
            ),
            20 => 
            array (
                'id' => 21,
                'module' => 'Warehouse',
                'name' => 'Warehouse Manager',
                'slug' => 'warehouse.venders.delete',
                'created_at' => '2026-05-31 12:57:09',
                'updated_at' => '2026-05-31 12:57:09',
            ),
            21 => 
            array (
                'id' => 22,
                'module' => 'Warehouse',
                'name' => 'Warehouse Manager',
                'slug' => 'warehouse.material.view',
                'created_at' => '2026-05-31 12:57:09',
                'updated_at' => '2026-05-31 12:57:09',
            ),
            22 => 
            array (
                'id' => 23,
                'module' => 'Warehouse',
                'name' => 'Warehouse Manager',
                'slug' => 'warehouse.material.add',
                'created_at' => '2026-05-31 12:57:09',
                'updated_at' => '2026-05-31 12:57:09',
            ),
            23 => 
            array (
                'id' => 24,
                'module' => 'Warehouse',
                'name' => 'Warehouse Manager',
                'slug' => 'warehouse.material.update',
                'created_at' => '2026-05-31 12:57:09',
                'updated_at' => '2026-05-31 12:57:09',
            ),
            24 => 
            array (
                'id' => 25,
                'module' => 'Warehouse',
                'name' => 'Warehouse Manager',
                'slug' => 'warehouse.material.delete',
                'created_at' => '2026-05-31 12:57:09',
                'updated_at' => '2026-05-31 12:57:09',
            ),
            25 => 
            array (
                'id' => 26,
                'module' => 'Warehouse',
                'name' => 'RM Accountant',
                'slug' => 'warehouse.stock.view',
                'created_at' => '2026-05-31 12:58:16',
                'updated_at' => '2026-05-31 12:58:16',
            ),
            26 => 
            array (
                'id' => 27,
                'module' => 'Warehouse',
                'name' => 'RM Accountant',
                'slug' => 'warehouse.stock.add',
                'created_at' => '2026-05-31 12:58:16',
                'updated_at' => '2026-05-31 12:58:16',
            ),
            27 => 
            array (
                'id' => 28,
                'module' => 'Warehouse',
                'name' => 'RM Accountant',
                'slug' => 'warehouse.stock.update',
                'created_at' => '2026-05-31 12:58:16',
                'updated_at' => '2026-05-31 12:58:16',
            ),
            28 => 
            array (
                'id' => 29,
                'module' => 'Warehouse',
                'name' => 'RM Accountant',
                'slug' => 'warehouse.stock.delete',
                'created_at' => '2026-05-31 12:58:16',
                'updated_at' => '2026-05-31 12:58:16',
            ),
            29 => 
            array (
                'id' => 30,
                'module' => 'Warehouse',
                'name' => 'RM Accountant',
                'slug' => 'warehouse.stock.arriving.view',
                'created_at' => '2026-05-31 12:58:16',
                'updated_at' => '2026-05-31 12:58:16',
            ),
            30 => 
            array (
                'id' => 31,
                'module' => 'Warehouse',
                'name' => 'RM Accountant',
                'slug' => 'warehouse.stock.arriving.update',
                'created_at' => '2026-05-31 12:58:16',
                'updated_at' => '2026-05-31 12:58:16',
            ),
            31 => 
            array (
                'id' => 32,
                'module' => 'Warehouse',
                'name' => 'QA Material Manager',
                'slug' => 'warehouse.test.view',
                'created_at' => '2026-05-31 12:58:34',
                'updated_at' => '2026-05-31 12:58:34',
            ),
            32 => 
            array (
                'id' => 33,
                'module' => 'Warehouse',
                'name' => 'QA Material Manager',
                'slug' => 'warehouse.test.update',
                'created_at' => '2026-05-31 12:58:34',
                'updated_at' => '2026-05-31 12:58:34',
            ),
            33 => 
            array (
                'id' => 34,
                'module' => 'Production',
                'name' => 'Operations Manager',
                'slug' => 'production.verification.view',
                'created_at' => '2026-05-31 12:59:07',
                'updated_at' => '2026-05-31 12:59:07',
            ),
            34 => 
            array (
                'id' => 35,
                'module' => 'Production',
                'name' => 'Operations Manager',
                'slug' => 'production.verification.update',
                'created_at' => '2026-05-31 12:59:07',
                'updated_at' => '2026-05-31 12:59:07',
            ),
            35 => 
            array (
                'id' => 36,
                'module' => 'Production',
                'name' => 'Production Manager',
                'slug' => 'production.recipe.view',
                'created_at' => '2026-05-31 13:00:02',
                'updated_at' => '2026-05-31 13:00:02',
            ),
            36 => 
            array (
                'id' => 37,
                'module' => 'Production',
                'name' => 'Production Manager',
                'slug' => 'production.recipe.add',
                'created_at' => '2026-05-31 13:00:02',
                'updated_at' => '2026-05-31 13:00:02',
            ),
            37 => 
            array (
                'id' => 38,
                'module' => 'Production',
                'name' => 'Production Manager',
                'slug' => 'production.recipe.update',
                'created_at' => '2026-05-31 13:00:02',
                'updated_at' => '2026-05-31 13:00:02',
            ),
            38 => 
            array (
                'id' => 39,
                'module' => 'Production',
                'name' => 'Production Manager',
                'slug' => 'production.recipe.delete',
                'created_at' => '2026-05-31 13:00:02',
                'updated_at' => '2026-05-31 13:00:02',
            ),
            39 => 
            array (
                'id' => 40,
                'module' => 'Production',
                'name' => 'Production Manager',
                'slug' => 'production.assigned.view',
                'created_at' => '2026-05-31 13:00:02',
                'updated_at' => '2026-05-31 13:00:02',
            ),
            40 => 
            array (
                'id' => 41,
                'module' => 'Production',
                'name' => 'Production Manager',
                'slug' => 'production.assigned.update',
                'created_at' => '2026-05-31 13:00:02',
                'updated_at' => '2026-05-31 13:00:02',
            ),
            41 => 
            array (
                'id' => 42,
                'module' => 'Production',
                'name' => 'Production Manager',
                'slug' => 'production.lot.view',
                'created_at' => '2026-05-31 13:00:02',
                'updated_at' => '2026-05-31 13:00:02',
            ),
            42 => 
            array (
                'id' => 43,
                'module' => 'Production',
                'name' => 'Production Manager',
                'slug' => 'production.lot.update',
                'created_at' => '2026-05-31 13:00:02',
                'updated_at' => '2026-05-31 13:00:02',
            ),
            43 => 
            array (
                'id' => 44,
                'module' => 'Production',
                'name' => 'QA Production Manager',
                'slug' => 'production.test.view',
                'created_at' => '2026-05-31 13:00:35',
                'updated_at' => '2026-05-31 13:00:35',
            ),
            44 => 
            array (
                'id' => 45,
                'module' => 'Production',
                'name' => 'QA Production Manager',
                'slug' => 'production.test.update',
                'created_at' => '2026-05-31 13:00:35',
                'updated_at' => '2026-05-31 13:00:35',
            ),
            45 => 
            array (
                'id' => 46,
                'module' => 'Production',
                'name' => 'QA Production Manager',
                'slug' => 'production.test.delete',
                'created_at' => '2026-05-31 13:00:35',
                'updated_at' => '2026-05-31 13:00:35',
            ),
            46 => 
            array (
                'id' => 47,
                'module' => 'Production',
                'name' => 'QA Production Manager',
                'slug' => 'production.tools.view',
                'created_at' => '2026-05-31 13:00:35',
                'updated_at' => '2026-05-31 13:00:35',
            ),
            47 => 
            array (
                'id' => 48,
                'module' => 'Production',
                'name' => 'QA Production Manager',
                'slug' => 'production.tools.update',
                'created_at' => '2026-05-31 13:00:35',
                'updated_at' => '2026-05-31 13:00:35',
            ),
            48 => 
            array (
                'id' => 49,
                'module' => 'Production',
                'name' => 'Operations Manager',
                'slug' => 'production.tools.add',
                'created_at' => '2026-05-31 13:00:42',
                'updated_at' => '2026-05-31 13:00:42',
            ),
            49 => 
            array (
                'id' => 50,
                'module' => 'Production',
                'name' => 'Operations Manager',
                'slug' => 'production.tools.delete',
                'created_at' => '2026-05-31 13:00:42',
                'updated_at' => '2026-05-31 13:00:42',
            ),
            50 => 
            array (
                'id' => 51,
                'module' => 'Warehouse',
                'name' => 'Receiving Clerk',
                'slug' => 'warehouse.batches.add',
                'created_at' => '2026-06-11 14:21:28',
                'updated_at' => '2026-06-11 14:21:28',
            ),
            51 => 
            array (
                'id' => 52,
                'module' => 'Warehouse',
                'name' => 'Receiving Clerk',
                'slug' => 'warehouse.batches.update',
                'created_at' => '2026-06-11 14:21:28',
                'updated_at' => '2026-06-11 14:21:28',
            ),
            52 => 
            array (
                'id' => 53,
                'module' => 'Warehouse',
                'name' => 'Receiving Clerk',
                'slug' => 'warehouse.batches.delete',
                'created_at' => '2026-06-11 14:21:28',
                'updated_at' => '2026-06-11 14:21:28',
            ),
            53 => 
            array (
                'id' => 54,
                'module' => 'Production',
                'name' => 'Plant Operations Manager',
                'slug' => 'production.order.view',
                'created_at' => '2026-06-11 14:22:52',
                'updated_at' => '2026-06-11 14:22:52',
            ),
            54 => 
            array (
                'id' => 55,
                'module' => 'Production',
                'name' => 'Plant Operations Manager',
                'slug' => 'production.order.add',
                'created_at' => '2026-06-11 14:22:52',
                'updated_at' => '2026-06-11 14:22:52',
            ),
            55 => 
            array (
                'id' => 56,
                'module' => 'Production',
                'name' => 'Plant Operations Manager',
                'slug' => 'production.order.update',
                'created_at' => '2026-06-11 14:22:52',
                'updated_at' => '2026-06-11 14:22:52',
            ),
            56 => 
            array (
                'id' => 57,
                'module' => 'Production',
                'name' => 'Plant Operations Manager',
                'slug' => 'production.order.delete',
                'created_at' => '2026-06-11 14:22:52',
                'updated_at' => '2026-06-11 14:22:52',
            ),
            57 => 
            array (
                'id' => 58,
                'module' => 'Production',
                'name' => 'Production Supervisor',
                'slug' => 'production.batch.view',
                'created_at' => '2026-06-11 14:26:40',
                'updated_at' => '2026-06-11 14:26:40',
            ),
            58 => 
            array (
                'id' => 59,
                'module' => 'Production',
                'name' => 'Production Supervisor',
                'slug' => 'production.batch.add',
                'created_at' => '2026-06-11 14:26:40',
                'updated_at' => '2026-06-11 14:26:40',
            ),
            59 => 
            array (
                'id' => 60,
                'module' => 'Production',
                'name' => 'Production Supervisor',
                'slug' => 'production.batch.update',
                'created_at' => '2026-06-11 14:26:40',
                'updated_at' => '2026-06-11 14:26:40',
            ),
            60 => 
            array (
                'id' => 61,
                'module' => 'Production',
                'name' => 'Production Supervisor',
                'slug' => 'production.batch.delete',
                'created_at' => '2026-06-11 14:26:40',
                'updated_at' => '2026-06-11 14:26:40',
            ),
            61 => 
            array (
                'id' => 62,
                'module' => 'Packaging',
                'name' => 'Account Executive',
                'slug' => 'packaging.order.view',
                'created_at' => '2026-06-11 14:34:30',
                'updated_at' => '2026-06-11 14:34:30',
            ),
            62 => 
            array (
                'id' => 63,
                'module' => 'Packaging',
                'name' => 'Account Executive',
                'slug' => 'packaging.order.add',
                'created_at' => '2026-06-11 14:34:30',
                'updated_at' => '2026-06-11 14:34:30',
            ),
            63 => 
            array (
                'id' => 64,
                'module' => 'Packaging',
                'name' => 'Account Executive',
                'slug' => 'packaging.order.update',
                'created_at' => '2026-06-11 14:34:30',
                'updated_at' => '2026-06-11 14:34:30',
            ),
            64 => 
            array (
                'id' => 65,
                'module' => 'Packaging',
                'name' => 'Account Executive',
                'slug' => 'packaging.order.delete',
                'created_at' => '2026-06-11 14:34:30',
                'updated_at' => '2026-06-11 14:34:30',
            ),
            65 => 
            array (
                'id' => 66,
                'module' => 'Packaging',
                'name' => 'Account Executive',
                'slug' => 'packaging.order.label',
                'created_at' => '2026-06-11 14:34:30',
                'updated_at' => '2026-06-11 14:34:30',
            ),
            66 => 
            array (
                'id' => 67,
                'module' => 'Packaging',
                'name' => 'Packaging Supervisor',
                'slug' => 'packaging.pack.view',
                'created_at' => '2026-06-11 14:34:42',
                'updated_at' => '2026-06-11 14:34:42',
            ),
            67 => 
            array (
                'id' => 68,
                'module' => 'Packaging',
                'name' => 'Packaging Supervisor',
                'slug' => 'packaging.pack.add',
                'created_at' => '2026-06-11 14:34:42',
                'updated_at' => '2026-06-11 14:34:42',
            ),
            68 => 
            array (
                'id' => 69,
                'module' => 'Packaging',
                'name' => 'Packaging Supervisor',
                'slug' => 'packaging.pack.update',
                'created_at' => '2026-06-11 14:34:42',
                'updated_at' => '2026-06-11 14:34:42',
            ),
            69 => 
            array (
                'id' => 70,
                'module' => 'Packaging',
                'name' => 'Packaging Supervisor',
                'slug' => 'packaging.pack.delete',
                'created_at' => '2026-06-11 14:34:42',
                'updated_at' => '2026-06-11 14:34:42',
            ),
            70 => 
            array (
                'id' => 71,
                'module' => 'Packaging',
                'name' => 'Logistics Coordinator',
                'slug' => 'packaging.allocation.view',
                'created_at' => '2026-06-11 14:34:52',
                'updated_at' => '2026-06-11 14:34:52',
            ),
            71 => 
            array (
                'id' => 72,
                'module' => 'Packaging',
                'name' => 'Logistics Coordinator',
                'slug' => 'packaging.allocation.update',
                'created_at' => '2026-06-11 14:34:52',
                'updated_at' => '2026-06-11 14:34:52',
            ),
            72 => 
            array (
                'id' => 73,
                'module' => 'Packaging',
                'name' => 'Logistics Coordinator',
                'slug' => 'packaging.allocation.delete',
                'created_at' => '2026-06-11 14:34:52',
                'updated_at' => '2026-06-11 14:34:52',
            ),
        ));
        
        
    }
}
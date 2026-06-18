<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class RolesTableSeeder extends Seeder
{

    /**
     * Auto generated seed file
     *
     * @return void
     */
    public function run()
    {
        

        \DB::table('roles')->delete();
        
        \DB::table('roles')->insert(array (
            0 => 
            array (
                'id' => 1,
                'name' => 'Warehouse',
                'slug' => 'Master Data Administrator',
                'created_at' => '2026-05-31 12:51:58',
                'updated_at' => '2026-05-31 12:51:58',
            ),
            1 => 
            array (
                'id' => 2,
                'name' => 'Warehouse',
                'slug' => 'Procurement Specialist',
                'created_at' => '2026-05-31 12:55:38',
                'updated_at' => '2026-05-31 12:55:38',
            ),
            2 => 
            array (
                'id' => 3,
                'name' => 'Warehouse',
                'slug' => 'Inventory Control Manager',
                'created_at' => '2026-05-31 12:56:25',
                'updated_at' => '2026-05-31 12:56:25',
            ),
            3 => 
            array (
                'id' => 4,
                'name' => 'Warehouse',
                'slug' => 'Receiving Clerk',
                'created_at' => '2026-05-31 12:57:42',
                'updated_at' => '2026-05-31 12:57:42',
            ),
            4 => 
            array (
                'id' => 5,
                'name' => 'Warehouse',
                'slug' => 'Quality Control Inspector',
                'created_at' => '2026-05-31 12:58:23',
                'updated_at' => '2026-05-31 12:58:23',
            ),
            5 => 
            array (
                'id' => 6,
                'name' => 'Production',
                'slug' => 'Plant Operations Manager',
                'created_at' => '2026-05-31 12:58:58',
                'updated_at' => '2026-05-31 12:58:58',
            ),
            6 => 
            array (
                'id' => 7,
                'name' => 'Production',
                'slug' => 'Production Supervisor',
                'created_at' => '2026-05-31 12:59:20',
                'updated_at' => '2026-05-31 12:59:20',
            ),
            7 => 
            array (
                'id' => 8,
                'name' => 'Production',
                'slug' => 'QA Analyst',
                'created_at' => '2026-05-31 13:00:15',
                'updated_at' => '2026-05-31 13:00:15',
            ),
            8 => 
            array (
                'id' => 9,
                'name' => 'Packaging',
                'slug' => 'Packaging Supervisor',
                'created_at' => '2026-05-31 13:01:15',
                'updated_at' => '2026-05-31 13:01:15',
            ),
            9 => 
            array (
                'id' => 10,
                'name' => 'Packaging',
                'slug' => 'Account Executive',
                'created_at' => '2026-05-31 13:01:54',
                'updated_at' => '2026-05-31 13:01:54',
            ),
            10 => 
            array (
                'id' => 11,
                'name' => 'Production',
                'slug' => 'Supply Chain Planner',
                'created_at' => '2026-06-04 07:39:37',
                'updated_at' => '2026-06-04 07:39:37',
            ),
            11 => 
            array (
                'id' => 12,
                'name' => 'Warehouse',
                'slug' => 'Material Handler',
                'created_at' => '2026-06-04 08:23:25',
                'updated_at' => '2026-06-04 08:23:25',
            ),
            12 => 
            array (
                'id' => 13,
                'name' => 'Packaging',
                'slug' => 'Logistics Coordinator',
                'created_at' => '2026-06-11 14:18:30',
                'updated_at' => '2026-06-11 14:18:30',
            ),
        ));
        
        
    }
}
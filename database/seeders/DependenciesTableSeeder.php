<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DependenciesTableSeeder extends Seeder
{

    /**
     * Auto generated seed file
     *
     * @return void
     */
    public function run()
    {
        

        \DB::table('dependencies')->delete();
        
        \DB::table('dependencies')->insert(array (
            0 => 
            array (
                'id' => 1,
                'type' => 'measurement',
                'name' => 'Kilograms',
                'value' => 'KG',
                'created_at' => '2026-05-30 12:44:03',
                'updated_at' => '2026-05-30 12:44:03',
            ),
            1 => 
            array (
                'id' => 2,
                'type' => 'level',
                'name' => 'Lvl 1',
                'value' => '#d91212',
                'created_at' => '2026-05-30 12:44:20',
                'updated_at' => '2026-05-30 12:44:20',
            ),
            2 => 
            array (
                'id' => 3,
                'type' => 'level',
                'name' => 'Lvl 2',
                'value' => '#d912a4',
                'created_at' => '2026-05-30 12:44:40',
                'updated_at' => '2026-05-30 12:44:40',
            ),
            3 => 
            array (
                'id' => 4,
                'type' => 'level',
                'name' => 'Lvl 3',
                'value' => '#3312d9',
                'created_at' => '2026-05-30 12:44:47',
                'updated_at' => '2026-05-30 12:44:47',
            ),
            4 => 
            array (
                'id' => 5,
                'type' => 'level',
                'name' => 'Lvl 4',
                'value' => '#12d939',
                'created_at' => '2026-05-30 12:45:00',
                'updated_at' => '2026-05-30 12:45:00',
            ),
            5 => 
            array (
                'id' => 6,
                'type' => 'level',
                'name' => 'Lvl 5',
                'value' => '#c2d912',
                'created_at' => '2026-05-30 12:45:11',
                'updated_at' => '2026-05-30 12:45:11',
            ),
            6 => 
            array (
                'id' => 7,
                'type' => 'level',
                'name' => 'Lvl 6',
                'value' => '#d98612',
                'created_at' => '2026-05-30 12:45:23',
                'updated_at' => '2026-05-30 12:45:23',
            ),
            7 => 
            array (
                'id' => 8,
                'type' => 'level',
                'name' => 'Lvl 7',
                'value' => '#a412d9',
                'created_at' => '2026-05-30 12:45:33',
                'updated_at' => '2026-05-30 12:45:33',
            ),
            8 => 
            array (
                'id' => 9,
                'type' => 'label',
                'name' => 'Arrived',
                'value' => 'Arrived',
                'created_at' => '2026-05-30 12:46:12',
                'updated_at' => '2026-05-30 12:46:12',
            ),
            9 => 
            array (
                'id' => 10,
                'type' => 'label',
                'name' => 'Moved To Basket',
                'value' => 'Moved To Basket',
                'created_at' => '2026-05-30 12:46:30',
                'updated_at' => '2026-05-30 12:46:30',
            ),
            10 => 
            array (
                'id' => 11,
                'type' => 'label',
                'name' => 'Send For Testing',
                'value' => 'Send For Testing',
                'created_at' => '2026-05-30 12:46:38',
                'updated_at' => '2026-05-30 12:46:38',
            ),
            11 => 
            array (
                'id' => 12,
                'type' => 'label',
                'name' => 'Test Pass',
                'value' => 'Test Pass',
                'created_at' => '2026-05-30 12:46:49',
                'updated_at' => '2026-05-30 12:46:49',
            ),
            12 => 
            array (
                'id' => 13,
                'type' => 'label',
                'name' => 'Test Fail',
                'value' => 'Test Fail',
                'created_at' => '2026-05-30 12:46:58',
                'updated_at' => '2026-05-30 12:46:58',
            ),
            13 => 
            array (
                'id' => 14,
                'type' => 'label',
                'name' => 'Expired',
                'value' => 'Expired',
                'created_at' => '2026-05-30 12:47:06',
                'updated_at' => '2026-05-30 12:47:06',
            ),
        ));
        
        
    }
}
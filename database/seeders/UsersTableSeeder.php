<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class UsersTableSeeder extends Seeder
{

    /**
     * Auto generated seed file
     *
     * @return void
     */
    public function run()
    {
        

        \DB::table('users')->delete();
        
        \DB::table('users')->insert(array (
            0 => 
            array (
                'id' => 1,
                'name' => 'Admin',
                'email' => 'admin@dash.com',
                'email_verified_at' => NULL,
                'password' => '$2y$12$r5xD14hvPOrxDFI3dI4Dh.IY1fCf.URModY69NfYguTghoYAShMyO',
                'avatar' => NULL,
                'warehouse_id' => NULL,
                'is_active' => 1,
                'is_super_admin' => 1,
                'remember_token' => NULL,
                'created_at' => NULL,
                'updated_at' => NULL,
            ),
            1 => 
            array (
                'id' => 2,
                'name' => 'Roshan Singh - QA Production Manager',
                'email' => 'qaproduction@dash.com',
                'email_verified_at' => NULL,
                'password' => '$2y$12$xf5uiVz.qYnp6D5SpUwmfObZ0WaIXXecsqj.fh/vdXUyKT794cW66',
                'avatar' => NULL,
                'warehouse_id' => NULL,
                'is_active' => 1,
                'is_super_admin' => 0,
                'remember_token' => NULL,
                'created_at' => '2026-05-31 13:10:14',
                'updated_at' => '2026-05-31 13:10:14',
            ),
            2 => 
            array (
                'id' => 3,
                'name' => 'Roshan Singh',
                'email' => 'rmpicker@dash.com',
                'email_verified_at' => NULL,
                'password' => '$2y$12$03yYVoadUdyQVvB2mJY6Ru6r3TS/L.ZybXIF64q1TZBdknjTCyYzK',
                'avatar' => NULL,
                'warehouse_id' => NULL,
                'is_active' => 1,
                'is_super_admin' => 0,
                'remember_token' => NULL,
                'created_at' => '2026-06-04 08:23:42',
                'updated_at' => '2026-06-04 08:23:42',
            ),
            3 => 
            array (
                'id' => 4,
                'name' => 'MDA',
                'email' => 'masterdata@dash.com',
                'email_verified_at' => NULL,
                'password' => '$2y$12$hvVYHKMNVs1DgNwPVhAZP.EtAvTxTq9IM/w99lakKZb/NZ7Fw2086',
                'avatar' => NULL,
                'warehouse_id' => NULL,
                'is_active' => 1,
                'is_super_admin' => 0,
                'remember_token' => NULL,
                'created_at' => '2026-06-11 14:19:18',
                'updated_at' => '2026-06-11 14:19:18',
            ),
        ));
        
        
    }
}
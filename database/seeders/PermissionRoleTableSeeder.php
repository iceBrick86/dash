<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class PermissionRoleTableSeeder extends Seeder
{

    /**
     * Auto generated seed file
     *
     * @return void
     */
    public function run()
    {
        

        \DB::table('permission_role')->delete();
        
        \DB::table('permission_role')->insert(array (
            0 => 
            array (
                'permission_id' => 1,
                'role_id' => 1,
            ),
            1 => 
            array (
                'permission_id' => 2,
                'role_id' => 1,
            ),
            2 => 
            array (
                'permission_id' => 3,
                'role_id' => 1,
            ),
            3 => 
            array (
                'permission_id' => 4,
                'role_id' => 1,
            ),
            4 => 
            array (
                'permission_id' => 5,
                'role_id' => 1,
            ),
            5 => 
            array (
                'permission_id' => 6,
                'role_id' => 1,
            ),
            6 => 
            array (
                'permission_id' => 7,
                'role_id' => 1,
            ),
            7 => 
            array (
                'permission_id' => 8,
                'role_id' => 1,
            ),
            8 => 
            array (
                'permission_id' => 9,
                'role_id' => 1,
            ),
            9 => 
            array (
                'permission_id' => 14,
                'role_id' => 1,
            ),
            10 => 
            array (
                'permission_id' => 15,
                'role_id' => 1,
            ),
            11 => 
            array (
                'permission_id' => 16,
                'role_id' => 1,
            ),
            12 => 
            array (
                'permission_id' => 17,
                'role_id' => 1,
            ),
            13 => 
            array (
                'permission_id' => 18,
                'role_id' => 1,
            ),
            14 => 
            array (
                'permission_id' => 19,
                'role_id' => 1,
            ),
            15 => 
            array (
                'permission_id' => 20,
                'role_id' => 1,
            ),
            16 => 
            array (
                'permission_id' => 21,
                'role_id' => 1,
            ),
            17 => 
            array (
                'permission_id' => 22,
                'role_id' => 1,
            ),
            18 => 
            array (
                'permission_id' => 23,
                'role_id' => 1,
            ),
            19 => 
            array (
                'permission_id' => 24,
                'role_id' => 1,
            ),
            20 => 
            array (
                'permission_id' => 25,
                'role_id' => 1,
            ),
            21 => 
            array (
                'permission_id' => 26,
                'role_id' => 2,
            ),
            22 => 
            array (
                'permission_id' => 27,
                'role_id' => 2,
            ),
            23 => 
            array (
                'permission_id' => 28,
                'role_id' => 2,
            ),
            24 => 
            array (
                'permission_id' => 29,
                'role_id' => 2,
            ),
            25 => 
            array (
                'permission_id' => 12,
                'role_id' => 3,
            ),
            26 => 
            array (
                'permission_id' => 13,
                'role_id' => 3,
            ),
            27 => 
            array (
                'permission_id' => 10,
                'role_id' => 3,
            ),
            28 => 
            array (
                'permission_id' => 30,
                'role_id' => 4,
            ),
            29 => 
            array (
                'permission_id' => 31,
                'role_id' => 4,
            ),
            30 => 
            array (
                'permission_id' => 10,
                'role_id' => 4,
            ),
            31 => 
            array (
                'permission_id' => 51,
                'role_id' => 4,
            ),
            32 => 
            array (
                'permission_id' => 52,
                'role_id' => 4,
            ),
            33 => 
            array (
                'permission_id' => 53,
                'role_id' => 4,
            ),
            34 => 
            array (
                'permission_id' => 10,
                'role_id' => 12,
            ),
            35 => 
            array (
                'permission_id' => 32,
                'role_id' => 5,
            ),
            36 => 
            array (
                'permission_id' => 33,
                'role_id' => 5,
            ),
            37 => 
            array (
                'permission_id' => 34,
                'role_id' => 6,
            ),
            38 => 
            array (
                'permission_id' => 35,
                'role_id' => 6,
            ),
            39 => 
            array (
                'permission_id' => 54,
                'role_id' => 11,
            ),
            40 => 
            array (
                'permission_id' => 55,
                'role_id' => 11,
            ),
            41 => 
            array (
                'permission_id' => 56,
                'role_id' => 11,
            ),
            42 => 
            array (
                'permission_id' => 57,
                'role_id' => 11,
            ),
            43 => 
            array (
                'permission_id' => 47,
                'role_id' => 11,
            ),
            44 => 
            array (
                'permission_id' => 49,
                'role_id' => 11,
            ),
            45 => 
            array (
                'permission_id' => 48,
                'role_id' => 11,
            ),
            46 => 
            array (
                'permission_id' => 50,
                'role_id' => 11,
            ),
            47 => 
            array (
                'permission_id' => 44,
                'role_id' => 8,
            ),
            48 => 
            array (
                'permission_id' => 45,
                'role_id' => 8,
            ),
            49 => 
            array (
                'permission_id' => 46,
                'role_id' => 8,
            ),
            50 => 
            array (
                'permission_id' => 47,
                'role_id' => 8,
            ),
            51 => 
            array (
                'permission_id' => 48,
                'role_id' => 8,
            ),
            52 => 
            array (
                'permission_id' => 36,
                'role_id' => 7,
            ),
            53 => 
            array (
                'permission_id' => 37,
                'role_id' => 7,
            ),
            54 => 
            array (
                'permission_id' => 38,
                'role_id' => 7,
            ),
            55 => 
            array (
                'permission_id' => 39,
                'role_id' => 7,
            ),
            56 => 
            array (
                'permission_id' => 40,
                'role_id' => 7,
            ),
            57 => 
            array (
                'permission_id' => 41,
                'role_id' => 7,
            ),
            58 => 
            array (
                'permission_id' => 42,
                'role_id' => 7,
            ),
            59 => 
            array (
                'permission_id' => 43,
                'role_id' => 7,
            ),
            60 => 
            array (
                'permission_id' => 58,
                'role_id' => 7,
            ),
            61 => 
            array (
                'permission_id' => 59,
                'role_id' => 7,
            ),
            62 => 
            array (
                'permission_id' => 60,
                'role_id' => 7,
            ),
            63 => 
            array (
                'permission_id' => 61,
                'role_id' => 7,
            ),
            64 => 
            array (
                'permission_id' => 67,
                'role_id' => 9,
            ),
            65 => 
            array (
                'permission_id' => 68,
                'role_id' => 9,
            ),
            66 => 
            array (
                'permission_id' => 69,
                'role_id' => 9,
            ),
            67 => 
            array (
                'permission_id' => 70,
                'role_id' => 9,
            ),
            68 => 
            array (
                'permission_id' => 62,
                'role_id' => 10,
            ),
            69 => 
            array (
                'permission_id' => 63,
                'role_id' => 10,
            ),
            70 => 
            array (
                'permission_id' => 64,
                'role_id' => 10,
            ),
            71 => 
            array (
                'permission_id' => 65,
                'role_id' => 10,
            ),
            72 => 
            array (
                'permission_id' => 71,
                'role_id' => 13,
            ),
            73 => 
            array (
                'permission_id' => 72,
                'role_id' => 13,
            ),
            74 => 
            array (
                'permission_id' => 73,
                'role_id' => 13,
            ),
            75 => 
            array (
                'permission_id' => 66,
                'role_id' => 13,
            ),
            76 => 
            array (
                'permission_id' => 62,
                'role_id' => 13,
            ),
        ));
        
        
    }
}
<?php

namespace App\Services;

use App\Models\User;

class RoleService{
    /**
    * Pass a role name, get an array of user IDs.
    */
    public static function getIdsByRole(string $roleName) : array {
        return User::whereHas('roles', function($query) use($roleName){
            $query->where('slug', $roleName);
        })->pluck('id')->toArray();
    }
}
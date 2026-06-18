<?php

namespace App\Http\Controllers\Account;

use App\Http\Controllers\Controller;
use App\Models\Account\Permission;
use App\Models\Account\Role;
use App\Models\Account\RoleUser;
use App\Models\User;
use App\Traits\DataTableTrait;
use App\Traits\FileUploadTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AccountController extends Controller
{
    use DataTableTrait, FileUploadTrait;

    public function account(){
        return inertia('Account/Dashboard/Main');
    }

    public function getRoles($slug){
        $roles = Role::where('name', $slug)->get();

        return response()->json($roles);
    }

    public function getAccounts(Request $request){
        return response()->json($this->tableSearch(User::class, ['name', 'roles.name', 'email'], ['roles.name' => $request->role, 'roles.slug' => $request->slug], ['roles', 'module']));
    }

    public function storeRole(Request $request){
        $request->validate([
            "role" => "required|unique:roles,slug",
            "module" => "required",
        ]);

        Role::create([
            "name" => $request->module,
            "slug" => $request->role
        ]);

        return redirect()->back()->with([
            "success" => "New role added successfully"
        ]);
    }

    public function storeAccount(Request $request){
        $request->validate([
            "name" => "required",
            "email" => "required|email|unique:users,email",
            "password" => "required|min:8",
            "confirmPassword" => "required|same:password",
            "module" => "required",
            "role" => "required",
            "allAccess" => "required",
        ]);

        $role = Role::where('name', $request->module)->where('slug', $request->role)->firstOrFail();

        DB::transaction(function() use($request, $role){
            $user = User::create([
                "name" => $request->name,
                "email" => $request->email,
                "password" => $request->password,
                "avatar" => $this->uploadFile($request, "profilePic", "profile_pic_"),
                "module" => $request->allAccess ? $request->warehouse : ""
            ]);
    
            $user->roles()->attach($role->id);
        });

        return redirect()->back()->with([
            "success" => "New account added successfully"
        ]);
    }

    public function deleteAccount($id){
        $user = User::findOrFail($id);
        $user->delete();

        return response()->json([
            "success" => "Account removed"
        ]);
    }

    public function getPrivileges($slug){
        return response()->json(Role::where('slug', $slug)->firstOrFail()->permissions->pluck('slug'));
    }

    public function editPrivileges(Request $request){
        $request->validate([
            "privileges" => "required|array",
            "role" => "required|string",
            "module" => "required|string"
        ]);

        $role = Role::where('name', $request->module)->where('slug', $request->role)->firstOrFail();

        DB::transaction(function() use($request, $role){

            $permissionIds = [];

            foreach($request->privileges as $permission){

                $privilege = Permission::firstOrCreate([
                    "slug" => $permission
                ], [
                    "module" => $request->module,
                    "name" =>  $request->role,
                ]);

                $permissionIds[] = $privilege->id;
            }

            $role->permissions()->where('module', $request->module)->detach();
            $role->permissions()->attach($permissionIds);

        });

        return redirect()->back()->with([
            "success" => "Privileges updated"
        ]);
    }
}

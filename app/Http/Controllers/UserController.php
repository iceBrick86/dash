<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class UserController extends Controller
{
    public function login(Request $request){
        // return redirect()->route('dashboard');

        // dd('somethinghere ');
        
        $credentials = $request->validate([
            "email" => "required|email",
            "password" => "required|min:4"
        ]);
            
        if(Auth::attempt($credentials)){
            $request->session()->regenerate();
            

            /** @var \App\Models\User $user */
            $user = Auth::user();

            if($user->is_super_admin){
                return redirect()->route('dashboard');
            }

            $userModule = $user->roles()->with('permissions')->get()->flatMap->permissions->pluck('module')->unique()->first();

            return match ($userModule) {
                'warehouse' => redirect()->intended(route('warehouse.dashboard')),
                'production' => redirect()->intended(route('production.dashboard')),
                'packaging' => redirect()->intended(route('packaging.dashboard')),
                default => redirect()->intended(route('dashboard'))
            };

            return redirect()->intended('/dashboard');
        }

        return back()->withErrors([
            'email' => 'The provided credentials do not match our records.',
        ])->onlyInput('email');
    }
}

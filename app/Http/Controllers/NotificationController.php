<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Account\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class NotificationController extends Controller
{
    public function index(){
        return inertia('Account/Notification/Main');
    }

    public function getNotifications(Request $request){
        $query = Notification::where('recipient_id', Auth::user()->id);

        $query = $query->where('is_read', $request->is_read ?? 0);

        $query = $query->orderBy('id', 'desc')->paginate($request->rows_per_page ?? 10)->withQueryString();
        return $query;
    }
}

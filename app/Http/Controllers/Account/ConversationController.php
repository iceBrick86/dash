<?php

namespace App\Http\Controllers\Account;

use App\Http\Controllers\Controller;
use App\Models\Account\ConversationMessage;
use App\Models\Account\ConversationParticipant;
use App\Models\Account\ConversationRoom;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ConversationController extends Controller
{
    public function addRoom(Request $request){
        $request->validate([
            "title" => "required|min:3"
        ]);

        try{
            DB::transaction(function() use($request){
                $room = ConversationRoom::create([
                    'title' => $request->title,
                    'created_by' => Auth::user()->id
                ]);
        
                ConversationParticipant::create([
                    'conversation_room_id' => $room->id,
                    'user_id' => Auth::user()->id,
                    'last_read_at' => now(),
                ]);
            });

            return back()->with("success", "New room added successfully");
        }catch(\Exception $e){
            return back()->withErrors(["title" => "Some error occured."]);
        }
    }

    public function availableRooms(){
        $rooms = ConversationRoom::whereHas('participants', function($query){
            $query->where('user_id', Auth::user()->id);
        })->get();

        return response()->json($rooms);
    }

    public function conversations($id){
        $allowed = ConversationRoom::whereHas('participants', function($query){
            $query->where('user_id', Auth::user()->id);
        })->where('id', $id)->first();

        if(!$allowed){
            return response()->json([]);
        }

        $converation = ConversationMessage::where('conversation_room_id', $id)->latest()->limit(30)->get();

        return response()->json($converation);
    }

    public function sendMessage(Request $request){
        $request->validate([
            "roomId" => "required|exists:conversation_rooms,id",
            "message" => "required|min:2",
        ]);

        if(!Auth::user()->is_super_admin){
            $isMember = ConversationParticipant::where('conversation_room_id', $request->roomId)->where('user_id', Auth::user()->id)->first();
            throw_if(!$isMember, ValidationException::withMessages(["roomId" => "Unquthorised attemp"]));
        }

        ConversationMessage::create([
            'conversation_room_id' => $request->roomId,
            'sender_id' => Auth::user()->id,
            'message' => $request->message
        ]);

        return back()->with("success", "Mesage send");
    }
}

<?php

namespace App\Models\Account;

use Illuminate\Database\Eloquent\Model;

class ConversationRoom extends Model
{
    protected $guarded = [];

    public function participants(){
        return $this->hasMany(ConversationParticipant::class, 'conversation_room_id', 'id');
    }
}

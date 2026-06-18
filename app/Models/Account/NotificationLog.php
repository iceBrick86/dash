<?php

namespace App\Models\Account;

use Illuminate\Database\Eloquent\Model;

class NotificationLog extends Model
{
    protected $guarded = [];

    protected $casts = [
        'context' => 'array',
        'sent_at' => 'datetime',
    ];
}

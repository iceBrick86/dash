<?php

namespace App\Services;

use App\Models\Account\Notification;
use App\Models\Account\NotificationLog;
use Carbon\Carbon;

class AlertManager{
    public static function send($eventKey, $target, $recipientIds, $data, $cooldownHours = null)
    {
        $cooldownHours = $cooldownHours ?? config('constants.notifications.default_cooldown_hours');
        $targetType = get_class($target);

        foreach ($recipientIds as $id) {
            $lastSent = NotificationLog::where('event_key', $eventKey)
                ->where('target_type', $targetType)
                ->where('target_id', $target->id)
                ->where('recipient_id', $id)
                ->where('sent_at', '>', now()->subHours($cooldownHours))
                ->exists();

            if (!$lastSent) {
                Notification::create([
                    'recipient_id' => $id,
                    'title' => $data['title'],
                    'message' => $data['message'],
                    'is_read' => false,
                    'entity_type' => $targetType,
                    'entity_id' => $target->id
                ]);

                NotificationLog::create([
                    'event_key' => $eventKey,
                    'target_type' => $targetType,
                    'target_id' => $target->id,
                    'recipient_id' => $id,
                    'sent_at' => now(),
                    'context' => $data
                ]);
            }
        }
    }
}

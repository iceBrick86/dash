<?php

namespace App\Jobs;

use App\Services\AlertManager;
use App\Services\RoleService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\SerializesModels;

class NotifyOthers implements ShouldQueue
{
    use Queueable, SerializesModels;
    public $entity;
    public $key;
    public $recipient;
    public $data;

    /**
     * Create a new job instance.
     */
    public function __construct(String $key, Model $entity, String $recipient, Array $data)
    {
        $this->entity = $entity;
        $this->key = $key;
        $this->recipient = $recipient;
        $this->data = $data;

        $this->afterCommit = true; 
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $userIds = RoleService::getIdsByRole($this->recipient);

        \Log::info("NotifyOthers Job", [
            'role' => $this->recipient,
            'user_count' => count($userIds),
            'user_ids' => $userIds
        ]);

        if (empty($userIds)) {
            return;
        }


        AlertManager::send($this->key, $this->entity, $userIds, $this->data);
    }
}

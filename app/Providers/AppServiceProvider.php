<?php

namespace App\Providers;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Gate;
use Spatie\Activitylog\Facades\LogActivity;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{

    protected $modelsToTrack = [
        \App\Models\User::class,
    ];
    
    public function register(): void
    {
        
    }

    
    public function boot(): void
    {
        Gate::before(function($user, $ability){
            if($user->is_super_admin){
                return true;
            }

            $hasPermission = $user->roles()->whereHas('permissions', function($query) use($ability){
                $query->where('slug', $ability);
            })->exists();

            return $hasPermission ? true : null;
        });

        // logger
        foreach ($this->modelsToTrack as $model) {
            $model::updated(fn($m) => $this->logGlobalActivity($m, 'updated'));
            $model::created(fn($m) => $this->logGlobalActivity($m, 'created'));
            $model::deleted(fn($m) => $this->logGlobalActivity($m, 'deleted'));
        }
    }

    protected function logGlobalActivity(Model $model, string $event)
    {
        activity()
            ->performedOn($model)
            ->event($event)
            ->withProperties([
                'attributes' => $model->getAttributes(),
                'old' => $model->getOriginal()
            ])
            ->log("Model {$event}");
    }
}

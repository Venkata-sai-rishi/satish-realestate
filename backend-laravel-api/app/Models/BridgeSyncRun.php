<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BridgeSyncRun extends Model
{
    protected $fillable = [
        'status',
        'batch_size',
        'max_pages',
        'processed',
        'pages',
        'latest_timestamp',
        'error_message',
        'started_at',
        'finished_at',
    ];

    protected $casts = [
        'started_at' => 'datetime',
        'finished_at' => 'datetime',
    ];
}

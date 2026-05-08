<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BridgeListingSync extends Model
{
    protected $fillable = [
        'listing_key',
        'listing_id',
        'bridge_modification_timestamp',
        'payload',
        'last_synced_at',
    ];

    protected $casts = [
        'payload' => 'array',
        'bridge_modification_timestamp' => 'datetime',
        'last_synced_at' => 'datetime',
    ];
}

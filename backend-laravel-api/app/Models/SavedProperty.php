<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SavedProperty extends Model
{
    protected $table = 'saved_properties';

    protected $fillable = [
        'session_token',
        'email',
        'listing_key',
        'listing_id',
        'address',
        'city',
        'price',
        'bedrooms',
        'bathrooms',
        'sqft',
        'primary_image_url',
    ];
}

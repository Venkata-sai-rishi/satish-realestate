<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class ValuationRequest extends Model
{
    use HasFactory;
    protected $fillable = [
        'first_name','last_name','email','phone',
        'property_address','city','state','zip',
        'bedrooms','bathrooms','sqft','year_built','property_type',
        'condition_rating','has_pool','has_garage','recent_updates',
        'timeline','estimated_value_min','estimated_value_max',
        'status','admin_notes','ip_address',
    ];
    protected $casts = ['has_pool' => 'boolean','has_garage' => 'boolean'];
    public function getFullNameAttribute(): string { return "{$this->first_name} {$this->last_name}"; }
}

<?php
// app/Models/ContactLead.php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class ContactLead extends Model
{
    use HasFactory;
    protected $fillable = [
        'lead_type','first_name','last_name','email','phone','message',
        'property_address','listing_id','preferred_contact','preferred_time',
        'status','notes','source','ip_address',
    ];
    public function getFullNameAttribute(): string
    {
        return "{$this->first_name} {$this->last_name}";
    }
    public function scopeNew($query) { return $query->where('status','new'); }
    public function scopeByType($query, string $type) { return $query->where('lead_type',$type); }
}

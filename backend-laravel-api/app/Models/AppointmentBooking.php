<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class AppointmentBooking extends Model
{
    use HasFactory;
    protected $fillable = [
        'first_name','last_name','email','phone',
        'appointment_type','preferred_date','preferred_time',
        'alternate_date','property_address','listing_id',
        'notes','status','admin_notes','confirmed_date','confirmed_time','ip_address',
    ];
    protected $casts = ['preferred_date' => 'date','alternate_date' => 'date','confirmed_date' => 'date'];
    public function getFullNameAttribute(): string { return "{$this->first_name} {$this->last_name}"; }
    public function scopePending($query) { return $query->where('status','pending'); }
}

<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Testimonial extends Model
{
    protected $fillable = ['client_name','client_location','transaction_type','rating','review_text','property_sold','sale_price','is_active','is_featured','sort_order','review_date'];
    protected $casts = ['is_active'=>'boolean','is_featured'=>'boolean','review_date'=>'date'];
    public function scopeActive($q) { return $q->where('is_active',true); }
    public function scopeFeatured($q) { return $q->where('is_featured',true); }
    public function scopeOrdered($q) { return $q->orderBy('sort_order')->orderBy('created_at','desc'); }
}

<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class FeaturedProperty extends Model
{
    protected $fillable = ['listing_key','listing_id','feature_label','sort_order','is_active','featured_until','admin_id'];
    protected $casts = ['is_active'=>'boolean','featured_until'=>'date'];
    public function scopeActive($q) { return $q->where('is_active',true)->where(fn($q)=>$q->whereNull('featured_until')->orWhere('featured_until','>=',now())); }
    public function scopeOrdered($q) { return $q->orderBy('sort_order'); }
}

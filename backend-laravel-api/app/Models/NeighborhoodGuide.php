<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class NeighborhoodGuide extends Model
{
    protected $fillable = ['slug','name','city','state','zip_codes','tagline','description','hero_image_path','gallery_images','median_home_price','avg_days_on_market','price_trend_pct','walkability_score','school_rating','amenities','highlights','latitude','longitude','is_active','is_featured','sort_order','seo_title','seo_description'];
    protected $casts = ['zip_codes'=>'array','gallery_images'=>'array','amenities'=>'array','highlights'=>'array','is_active'=>'boolean','is_featured'=>'boolean','latitude'=>'float','longitude'=>'float'];
    public function scopeActive($q) { return $q->where('is_active',true); }
    public function scopeFeatured($q) { return $q->where('is_featured',true); }
    public function getRouteKeyName() { return 'slug'; }
}

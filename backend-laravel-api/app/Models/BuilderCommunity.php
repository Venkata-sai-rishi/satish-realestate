<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class BuilderCommunity extends Model
{
    protected $fillable = ['slug','community_name','builder_name','builder_logo_path','area','city','county','state','zip','status','price_from','price_to','beds_min','beds_max','baths_min','sqft_min','sqft_max','total_homes','homes_available','description','features','hero_image_path','gallery_images','latitude','longitude','website_url','is_active','is_featured','sort_order','seo_title','seo_description'];
    protected $casts = ['features'=>'array','gallery_images'=>'array','is_active'=>'boolean','is_featured'=>'boolean','latitude'=>'float','longitude'=>'float'];
    public function scopeActive($q) { return $q->where('is_active',true); }
    public function scopeFeatured($q) { return $q->where('is_featured',true); }
    public function getRouteKeyName() { return 'slug'; }
}

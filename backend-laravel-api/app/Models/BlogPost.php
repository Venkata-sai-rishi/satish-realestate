<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class BlogPost extends Model
{
    protected $fillable = ['admin_id','slug','title','excerpt','body','featured_image_path','category','tags','is_published','published_at','read_time_minutes','view_count','seo_title','seo_description'];
    protected $casts = ['tags'=>'array','is_published'=>'boolean','published_at'=>'datetime'];
    public function scopePublished($q) { return $q->where('is_published',true)->whereNotNull('published_at')->where('published_at','<=',now()); }
    public function getRouteKeyName() { return 'slug'; }
    public function admin() { return $this->belongsTo(Admin::class); }
}

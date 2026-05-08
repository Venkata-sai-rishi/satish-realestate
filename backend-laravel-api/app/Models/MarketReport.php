<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Tymon\JWTAuth\Contracts\JWTSubject;

class MarketReport extends Model
{
    protected $fillable = ['admin_id','report_month','report_year','area','median_list_price','median_sold_price','avg_days_on_market','homes_sold','homes_active','new_listings','price_reduced','list_to_sale_ratio','month_supply','yoy_price_change','summary','chart_data','is_published'];
    protected $casts = ['chart_data'=>'array','is_published'=>'boolean'];
    public function scopePublished($q) { return $q->where('is_published',true); }
}

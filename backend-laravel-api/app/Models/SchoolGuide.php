<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class SchoolGuide extends Model
{
    protected $fillable = ['name','school_type','district','county','city','address','zip','grades','rating','greatschools_rating','student_count','teacher_student_ratio','description','notable_programs','website_url','phone','latitude','longitude','is_active','sort_order'];
    protected $casts = ['notable_programs'=>'array','is_active'=>'boolean','latitude'=>'float','longitude'=>'float'];
    public function scopeActive($q) { return $q->where('is_active',true); }
    public function scopeByType($q,$type) { return $q->where('school_type',$type); }
    public function scopeByCounty($q,$county) { return $q->where('county',$county); }
}

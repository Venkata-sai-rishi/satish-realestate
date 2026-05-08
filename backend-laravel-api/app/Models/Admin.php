<?php
namespace App\Models;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Tymon\JWTAuth\Contracts\JWTSubject;

class Admin extends Authenticatable implements JWTSubject
{
    protected $fillable = ['name','email','password','role','is_active','last_login_at'];
    protected $hidden   = ['password','remember_token'];
    protected $casts    = ['is_active'=>'boolean','last_login_at'=>'datetime'];

    public function getJWTIdentifier() { return $this->getKey(); }
    public function getJWTCustomClaims(): array { return ['role'=>$this->role,'name'=>$this->name]; }
    public function isActive(): bool { return $this->is_active; }
}

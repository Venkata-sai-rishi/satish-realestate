<?php
// database/seeders/AdminSeeder.php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Admin;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        // Change password after first login!
        Admin::updateOrCreate(
            ['email' => 'satish.flex07@gmail.com'],
            [
                'name'      => 'Satish Kurelly',
                'password'  => Hash::make('ChangeMe2024!'),
                'role'      => 'super_admin',
                'is_active' => true,
            ]
        );

        $this->command->info('✅ Admin account created: satish.flex07@gmail.com / ChangeMe2024!');
        $this->command->warn('⚠️  IMPORTANT: Change the admin password immediately after first login!');
    }
}

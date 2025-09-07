<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            [
                'name' => 'admin',
                'display_name' => 'Administrator',
                'description' => 'System administrator with full access',
            ],
            [
                'name' => 'customer',
                'display_name' => 'Customer',
                'description' => 'Service seeker who posts jobs',
            ],
            [
                'name' => 'laborer',
                'display_name' => 'Laborer',
                'description' => 'Service provider who bids on jobs',
            ],
        ];

        foreach ($roles as $role) {
            Role::firstOrCreate(['name' => $role['name']], $role);
        }
    }
}




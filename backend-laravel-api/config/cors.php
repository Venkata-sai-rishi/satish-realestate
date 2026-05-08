<?php
// config/cors.php

$defaultAllowedOrigins = implode(',', [
    'https://kurelly.com',
    'https://www.kurelly.com',
    'http://kurelly.com',
    'http://www.kurelly.com',
]);

$allowedOrigins = array_filter(array_map(
    'trim',
    explode(',', (string) env('CORS_ALLOWED_ORIGINS', env('FRONTEND_URL', $defaultAllowedOrigins)))
));

return [
    'paths'                    => ['api/*', 'sanctum/csrf-cookie'],
    'allowed_methods'          => ['*'],
    'allowed_origins'          => !empty($allowedOrigins) ? array_values($allowedOrigins) : explode(',', $defaultAllowedOrigins),
    'allowed_origins_patterns' => [],
    'allowed_headers'          => ['*'],
    'exposed_headers'          => [],
    'max_age'                  => 0,
    'supports_credentials'     => true,
];

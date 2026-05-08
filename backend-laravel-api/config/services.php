<?php
// config/services.php — add bridge section
return [
    'mailgun'   => ['domain'=>env('MAILGUN_DOMAIN'),'secret'=>env('MAILGUN_SECRET'),'endpoint'=>env('MAILGUN_ENDPOINT','api.mailgun.net'),'scheme'=>'https'],
    'postmark'  => ['token'=>env('POSTMARK_TOKEN')],
    'ses'       => ['key'=>env('AWS_ACCESS_KEY_ID'),'secret'=>env('AWS_SECRET_ACCESS_KEY'),'region'=>env('AWS_DEFAULT_REGION','us-east-1')],

    // Bridge Data Output MLS API
    'bridge' => [
        // Prefer server-side token variables; keep backward compatible.
        // DO NOT expose any of these in frontend builds.
        'token'    => env('BRIDGE_SERVER_TOKEN', env('BRIDGE_API_TOKEN')),
        'client_key'    => env('BRIDGE_CLIENT_KEY'),
        'client_secret' => env('BRIDGE_CLIENT_SECRET'),
        'browser_token' => env('BRIDGE_BROWSER_TOKEN'),
        'base_url' => env('BRIDGE_BASE_URL','https://api.bridgedataoutput.com/api/v2/OData/fmls'),
        'dataset'  => env('BRIDGE_DATASET','fmls'),
    ],
];

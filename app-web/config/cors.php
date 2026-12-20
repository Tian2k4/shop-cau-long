<?php

$local = in_array(env('APP_ENV', 'production'), ['local', 'testing'], true);

return [
    'paths' => ['api/health'],
    'allowed_methods' => ['GET', 'HEAD'],
    'allowed_origins' => $local ? [
        'http://127.0.0.1:5173',
        'http://localhost:5173',
        'http://127.0.0.1:4173',
        'http://localhost:4173',
    ] : [],
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['Accept'],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => false,
];

<?php
// Update session configuration to use file driver instead of database
// Add this to your .env file to fix the session table error:

SESSION_DRIVER=file
SESSION_LIFETIME=120
SESSION_ENCRYPT=false
SESSION_PATH=/
SESSION_DOMAIN=null

// Then run: php artisan config:cache

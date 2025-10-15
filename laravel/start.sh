#!/bin/bash

# Kill any existing PHP-FPM processes
pkill -f php-fpm || true

# Wait a moment
sleep 2

# Start PHP-FPM with our configuration
exec php-fpm -F -c /usr/local/etc/php-fpm.conf 
#!/bin/sh
# Start the Nomad Spoon PHP development server.
# Requires PHP 8.x with PDO_SQLite (included by default in most PHP builds).
#
# Install PHP if needed (macOS):
#   brew install php
#
# Then run this script:
#   ./start.sh
#
# Visit http://localhost:8000 in your browser.

PHP=$(command -v php || command -v php8 || command -v php8.3 || command -v php8.2)

if [ -z "$PHP" ]; then
  echo "PHP not found. Install it with:  brew install php"
  exit 1
fi

echo "Starting server with $($PHP --version | head -1)"
echo "Open http://localhost:8000"
"$PHP" -S localhost:8000 -t "$(dirname "$0")"

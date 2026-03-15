<?php
/**
 * SQLite database connection and schema bootstrap
 */
function getDB(): PDO {
    $dataDir = __DIR__ . '/../data';
    if (!is_dir($dataDir)) {
        mkdir($dataDir, 0755, true);
    }

    $db = new PDO('sqlite:' . $dataDir . '/nomadspoon.db');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $db->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

    $db->exec("CREATE TABLE IF NOT EXISTS profile (
        id        INTEGER PRIMARY KEY,
        name      TEXT    NOT NULL DEFAULT 'Janvi Guliyan',
        email     TEXT    NOT NULL DEFAULT 'janvi@yahoo.com',
        dob       TEXT,
        avatar_url TEXT
    )");

    $db->exec("CREATE TABLE IF NOT EXISTS wishlist (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id TEXT    NOT NULL UNIQUE,
        title      TEXT    NOT NULL,
        price      TEXT    NOT NULL,
        weight     TEXT,
        img        TEXT,
        category   TEXT
    )");

    // Seed default profile row
    $count = $db->query("SELECT COUNT(*) FROM profile")->fetchColumn();
    if ((int)$count === 0) {
        $db->exec("INSERT INTO profile (id, name, email) VALUES (1, 'Janvi Guliyan', 'janvi@yahoo.com')");
    }

    return $db;
}

function jsonResponse(mixed $data, int $status = 200): never {
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit;
}

function corsHeaders(): void {
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
}

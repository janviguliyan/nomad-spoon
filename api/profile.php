<?php
require_once __DIR__ . '/db.php';

corsHeaders();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

$db = getDB();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $profile = $db->query("SELECT name, email, dob, avatar_url FROM profile WHERE id = 1")->fetch();
    jsonResponse($profile ?: ['name' => 'Janvi Guliyan', 'email' => 'janvi@yahoo.com', 'dob' => null, 'avatar_url' => null]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = json_decode(file_get_contents('php://input'), true);
    if (!$body) {
        jsonResponse(['error' => 'Invalid JSON'], 400);
    }

    $name      = trim($body['name'] ?? 'Janvi Guliyan') ?: 'Janvi Guliyan';
    $dob       = $body['dob'] ?? null;
    $avatarUrl = $body['avatar_url'] ?? null;

    $stmt = $db->prepare("UPDATE profile SET name = ?, dob = ?, avatar_url = ? WHERE id = 1");
    $stmt->execute([$name, $dob, $avatarUrl]);

    jsonResponse(['ok' => true]);
}

jsonResponse(['error' => 'Method not allowed'], 405);

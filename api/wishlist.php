<?php
require_once __DIR__ . '/db.php';

corsHeaders();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

$db = getDB();

// GET — return all wishlist items
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $items = $db->query("SELECT product_id, title, price, weight, img, category FROM wishlist ORDER BY id")->fetchAll();
    jsonResponse($items);
}

// POST — add item  { product_id, title, price, weight, img, category }
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = json_decode(file_get_contents('php://input'), true);
    if (!$body || empty($body['product_id']) || empty($body['title'])) {
        jsonResponse(['error' => 'product_id and title required'], 400);
    }

    $stmt = $db->prepare("INSERT OR IGNORE INTO wishlist (product_id, title, price, weight, img, category)
                          VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute([
        $body['product_id'],
        $body['title'],
        $body['price']    ?? '',
        $body['weight']   ?? '',
        $body['img']      ?? '',
        $body['category'] ?? '',
    ]);

    jsonResponse(['ok' => true]);
}

// DELETE — remove item  ?product_id=xxx
if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $productId = $_GET['product_id'] ?? null;
    if (!$productId) {
        jsonResponse(['error' => 'product_id required'], 400);
    }

    $stmt = $db->prepare("DELETE FROM wishlist WHERE product_id = ?");
    $stmt->execute([$productId]);

    jsonResponse(['ok' => true]);
}

jsonResponse(['error' => 'Method not allowed'], 405);

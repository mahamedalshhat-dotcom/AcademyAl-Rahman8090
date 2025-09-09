<?php
require_once 'config.php';

try {
    $pdo = getDBConnection();
    echo "الاتصال بقاعدة البيانات ناجح!";
} catch (PDOException $e) {
    echo "فشل الاتصال: " . $e->getMessage();
}
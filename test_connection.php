<?php
require_once 'config.php';

echo "<h2>اختبار اتصال قاعدة البيانات</h2>";

try {
    $pdo = getDBConnection();
    echo "✅ الاتصال بقاعدة البيانات ناجح!<br>";
    echo "اسم قاعدة البيانات: " . Config::$db_name . "<br>";
    echo "مستخدم قاعدة البيانات: " . Config::$db_user . "<br><br>";
    
    // اختبار إذا كانت الجداول موجودة
    $tables = ['users', 'subscriptions', 'payments', 'classes', 'login_attempts'];
    
    foreach ($tables as $table) {
        $result = $pdo->query("SHOW TABLES LIKE '$table'");
        if ($result->rowCount() > 0) {
            echo "✅ جدول $table موجود<br>";
        } else {
            echo "❌ جدول $table غير موجود<br>";
        }
    }
    
    echo "<br><h3>إنشاء الجداول إذا لم تكن موجودة</h3>";
    initializeDatabase();
    echo "✅ تم تهيئة الجداول بنجاح!";
    
} catch (PDOException $e) {
    echo "❌ فشل الاتصال: " . $e->getMessage();
    echo "<br>تفاصيل الخطأ: <pre>" . print_r($e->getTrace(), true) . "</pre>";
}
?>
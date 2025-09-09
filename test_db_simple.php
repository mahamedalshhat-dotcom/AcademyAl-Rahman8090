<?php
// test_db_simple.php
header('Content-Type: text/html; charset=utf-8');
echo "<h2>اختبار اتصال قاعدة البيانات</h2>";

// بيانات الاتصال
$host = 'localhost';
$dbname = 'academya_alrahman';
$username = 'academya_alrahman';
$password = '89Qu1Bx^xvlA';

try {
    // محاولة الاتصال
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "✅ تم الاتصال بقاعدة البيانات بنجاح!<br>";
    
    // اختبار استعلام بسيط
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM information_schema.tables WHERE table_schema = '$dbname'");
    $result = $stmt->fetch();
    echo "عدد الجداول في قاعدة البيانات: " . $result['count'] . "<br>";
    
    // التحقق من وجود جدول users
    $stmt = $pdo->query("SHOW TABLES LIKE 'users'");
    if ($stmt->rowCount() > 0) {
        echo "✅ جدول users موجود<br>";
        
        // عرض بعض البيانات من جدول users إذا كان موجوداً
        $users = $pdo->query("SELECT COUNT(*) as count FROM users")->fetch();
        echo "عدد المستخدمين: " . $users['count'] . "<br>";
    } else {
        echo "❌ جدول users غير موجود<br>";
    }
    
} catch (PDOException $e) {
    echo "❌ فشل في الاتصال: " . $e->getMessage() . "<br>";
    
    // محاولة الاتصال بدون تحديد قاعدة بيانات
    try {
        $pdo = new PDO("mysql:host=$host;charset=utf8mb4", $username, $password);
        echo "✅ يمكن الاتصال بالسيرفر ولكن ربما قاعدة البيانات غير موجودة<br>";
        
        // محاولة إنشاء قاعدة البيانات
        $pdo->exec("CREATE DATABASE IF NOT EXISTS $dbname CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
        echo "✅ تم إنشاء/التأكد من وجود قاعدة البيانات<br>";
        
    } catch (PDOException $e2) {
        echo "❌ لا يمكن الاتصال بالسيرفر أصلاً: " . $e2->getMessage() . "<br>";
    }
}
?>
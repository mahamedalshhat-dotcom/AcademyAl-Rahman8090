<?php
class Config {
    public static $db_host = 'localhost';
    public static $db_name = 'academya_alrahman';
    public static $db_user = 'academya_alrahman';
    public static $db_pass = '89Qu1Bx^xvlA';
    public static $db_charset = 'utf8mb4';
}

function getDBConnection() {
    $dsn = "mysql:host=" . Config::$db_host . ";dbname=" . Config::$db_name . ";charset=" . Config::$db_charset;
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];
    try {
        return new PDO($dsn, Config::$db_user, Config::$db_pass, $options);
    } catch (PDOException $e) {
        // في حالة فشل الاتصال، نعيد رسالة خطأ واضحة
        throw new PDOException("فشل الاتصال بقاعدة البيانات: " . $e->getMessage(), (int)$e->getCode());
    }
}

function initializeDatabase() {
    try {
        $pdo = getDBConnection();
        
        // إنشاء الجداول واحداً تلو الآخر لتجنب الأخطاء
        $tables = [
            "CREATE TABLE IF NOT EXISTS users (
                id VARCHAR(255) PRIMARY KEY,
                firstName VARCHAR(255) NOT NULL,
                lastName VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                phone VARCHAR(255) NOT NULL,
                password VARCHAR(255) NOT NULL,
                country VARCHAR(255) NOT NULL,
                age INT NOT NULL,
                gender ENUM('male', 'female') NOT NULL,
                currentLevel VARCHAR(255) NOT NULL,
                goals TEXT,
                createdAt DATETIME NOT NULL,
                updatedAt DATETIME NOT NULL
            )",
            
            "CREATE TABLE IF NOT EXISTS subscriptions (
                id VARCHAR(255) PRIMARY KEY,
                userId VARCHAR(255) NOT NULL,
                packageName VARCHAR(255) NOT NULL,
                sessions INT NOT NULL,
                price DECIMAL(10,2) NOT NULL,
                currency VARCHAR(10) NOT NULL,
                currencyName VARCHAR(255) NOT NULL,
                duration INT NOT NULL,
                paymentMethod VARCHAR(255) NOT NULL,
                paymentReference VARCHAR(255) NOT NULL,
                status VARCHAR(50) DEFAULT 'pending',
                adminNotes TEXT,
                startDate DATETIME NOT NULL,
                endDate DATETIME NOT NULL,
                createdAt DATETIME NOT NULL,
                updatedAt DATETIME NOT NULL
            )",
            
            "CREATE TABLE IF NOT EXISTS payments (
                id VARCHAR(255) PRIMARY KEY,
                userId VARCHAR(255) NOT NULL,
                packageName VARCHAR(255) NOT NULL,
                sessions INT NOT NULL,
                price DECIMAL(10,2) NOT NULL,
                currency VARCHAR(10) NOT NULL,
                currencyName VARCHAR(255) NOT NULL,
                duration INT NOT NULL,
                paymentMethod VARCHAR(255) NOT NULL,
                reference VARCHAR(255) NOT NULL,
                transferDate DATE NOT NULL,
                transferAmount DECIMAL(10,2) NOT NULL,
                transferNumber VARCHAR(255),
                status VARCHAR(50) DEFAULT 'pending',
                adminNotes TEXT,
                createdAt DATETIME NOT NULL,
                updatedAt DATETIME NOT NULL
            )",
            
            "CREATE TABLE IF NOT EXISTS classes (
                id VARCHAR(255) PRIMARY KEY,
                userId VARCHAR(255) NOT NULL,
                date DATETIME NOT NULL,
                time TIME NOT NULL,
                duration INT NOT NULL,
                status VARCHAR(50) DEFAULT 'مجدولة',
                subject VARCHAR(255) DEFAULT 'القرآن الكريم',
                teacher VARCHAR(255) DEFAULT 'الشيخ أحمد إيهاب',
                createdAt DATETIME NOT NULL,
                updatedAt DATETIME NOT NULL
            )"
        ];
        
        foreach ($tables as $tableSql) {
            $pdo->exec($tableSql);
        }
        
        return true;
        
    } catch (PDOException $e) {
        error_log("خطأ في تهيئة قاعدة البيانات: " . $e->getMessage());
        return false;
    }
}
?>
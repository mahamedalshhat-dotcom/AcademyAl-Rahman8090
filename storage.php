<?php
// storage.php - نسخة محسنة
error_reporting(E_ALL);
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);

// إعدادات الجلسة
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// معالجة الطلبات
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json');
    
    $action = $_POST['action'] ?? '';
    $response = ['success' => false, 'message' => 'إجراء غير معروف'];
    
    try {
        // بيانات الاتصال
        require_once 'config.php';
        $pdo = getDBConnection();
        
        switch ($action) {
            case 'loginUser':
                $email = $_POST['email'] ?? '';
                $password = $_POST['password'] ?? '';
                
                // البحث عن المستخدم
                $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
                $stmt->execute([$email]);
                $user = $stmt->fetch();
                
                if ($user) {
                    // التحقق من كلمة المرور (نص عادي أولاً)
                    if ($password === $user['password']) {
                        // إزالة كلمة المرور من النتيجة
                        unset($user['password']);
                        $_SESSION['currentUser'] = $user;
                        
                        $response = [
                            'success' => true, 
                            'message' => 'تم تسجيل الدخول بنجاح', 
                            'user' => $user
                        ];
                    } else {
                        $response = ['success' => false, 'message' => 'كلمة المرور غير صحيحة'];
                    }
                } else {
                    $response = ['success' => false, 'message' => 'البريد الإلكتروني غير مسجل'];
                }
                break;
                
            case 'getCurrentUser':
                if (isset($_SESSION['currentUser'])) {
                    $response = ['success' => true, 'user' => $_SESSION['currentUser']];
                } else {
                    $response = ['success' => false, 'message' => 'لا يوجد مستخدم مسجل الدخول'];
                }
                break;
                
            case 'saveUser':
                // معالجة حفظ المستخدم
                $userData = [
                    'firstName' => $_POST['firstName'] ?? '',
                    'lastName' => $_POST['lastName'] ?? '',
                    'email' => $_POST['email'] ?? '',
                    'phone' => $_POST['phone'] ?? '',
                    'password' => $_POST['password'] ?? '',
                    'country' => $_POST['country'] ?? '',
                    'age' => $_POST['age'] ?? 0,
                    'gender' => $_POST['gender'] ?? '',
                    'currentLevel' => $_POST['currentLevel'] ?? '',
                    'goals' => $_POST['goals'] ?? ''
                ];
                
                // التحقق من عدم وجود مستخدم بنفس البريد
                $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
                $stmt->execute([$userData['email']]);
                
                if ($stmt->rowCount() > 0) {
                    $response = ['success' => false, 'message' => 'البريد الإلكتروني مسجل مسبقاً'];
                } else {
                    // إدخال المستخدم الجديد
                    $sql = "INSERT INTO users (id, firstName, lastName, email, phone, password, country, age, gender, currentLevel, goals, createdAt, updatedAt) 
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())";
                    
                    $userId = 'user_' . time();
                    $stmt = $pdo->prepare($sql);
                    $stmt->execute([
                        $userId,
                        $userData['firstName'],
                        $userData['lastName'],
                        $userData['email'],
                        $userData['phone'],
                        $userData['password'],
                        $userData['country'],
                        $userData['age'],
                        $userData['gender'],
                        $userData['currentLevel'],
                        $userData['goals']
                    ]);
                    
                    // إرجاع بيانات المستخدم بدون كلمة المرور
                    unset($userData['password']);
                    $userData['id'] = $userId;
                    
                    $_SESSION['currentUser'] = $userData;
                    
                    $response = [
                        'success' => true, 
                        'message' => 'تم إنشاء الحساب بنجاح', 
                        'userId' => $userId,
                        'user' => $userData
                    ];
                }
                break;
                
            default:
                $response = ['success' => false, 'message' => 'إجراء غير معروف: ' . $action];
        }
        
    } catch (PDOException $e) {
        $response = ['success' => false, 'message' => 'خطأ في قاعدة البيانات: ' . $e->getMessage()];
    } catch (Exception $e) {
        $response = ['success' => false, 'message' => 'خطأ عام: ' . $e->getMessage()];
    }
    
    echo json_encode($response, JSON_UNESCAPED_UNICODE);
    exit;
}

// إذا لم يكن طلب POST، نعيد رسالة خطأ
echo json_encode(['success' => false, 'message' => 'طريقة الطلب غير مدعومة']);
?>
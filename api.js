// api.js - الإصدار النهائي الكامل والمصحح
console.log('✅ بدء تحميل api.js');

// كائن state العام
const state = {
    selectedPackage: '',
    selectedPackageName: '',
    selectedPackageSessions: '',
    selectedPackagePrice: '',
    selectedPackageCurrency: '',
    selectedPackageCurrencyName: '',
    selectedPackageDuration: '',
    selectedPaymentMethod: '',
    referenceNumber: '',
    currentUser: null,
    currentCurrency: 'SAR',
    currentCurrencyName: 'ريال سعودي',
    isAdmin: false,
    currentFilter: 'all',
    adminUsers: {
        "AhmedMaher": "01142211937",
        "AhmedEhab": "01144342051"
    },
    currencyRates: {
        SAR: { young: [100, 160, 240], youth: [100, 160, 240], adult: [100, 160, 240], symbol: "ريال سعودي" },
        AED: { young: [100, 160, 240], youth: [100, 160, 240], adult: [100, 160, 240], symbol: "درهم إماراتي" },
        QAR: { young: [100, 160, 240], youth: [100, 160, 240], adult: [100, 160, 240], symbol: "ريال قطري" },
        KWD: { young: [16, 24, 30], youth: [16, 24, 30], adult: [16, 24, 30], symbol: "دينار كويتي" },
        BHD: { young: [10, 16, 24], youth: [10, 16, 24], adult: [10, 16, 24], symbol: "دينار بحريني" },
        OMR: { young: [10, 16, 24], youth: [10, 16, 24], adult: [10, 16, 24], symbol: "ريال عماني" }
    },
    classes: []
};

// ===== دوال التهيئة الأساسية =====
function ensureDataExists() {
    try {
        const dataKeys = ['users', 'subscriptions', 'payments', 'classes'];
        dataKeys.forEach(key => {
            if (!localStorage.getItem(key)) {
                localStorage.setItem(key, JSON.stringify([]));
                console.log(`✅ تم تهيئة ${key}`);
            }
        });
        return true;
    } catch (error) {
        console.error('❌ خطأ في تهيئة البيانات:', error);
        return false;
    }
}

function initializeApp() {
    try {
        if (!ensureDataExists()) {
            console.error('❌ فشل في تهيئة البيانات');
            return false;
        }
        
        // استعادة المستخدم الحالي
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            try {
                state.currentUser = JSON.parse(savedUser);
                console.log('✅ تم استعادة المستخدم الحالي');
            } catch (e) {
                console.error('❌ خطأ في تحليل بيانات المستخدم:', e);
                localStorage.removeItem('currentUser');
            }
        }
        
        console.log('✅ التهيئة المكتملة');
        return true;
    } catch (error) {
        console.error('❌ خطأ في التهيئة:', error);
        return false;
    }
}

// ===== دوال الاتصال بالخادم =====
async function apiRequest(data = {}) {
    try {
        const formData = new FormData();
        for (const key in data) {
            if (data[key] !== undefined && data[key] !== null) {
                formData.append(key, data[key]);
            }
        }
        
        const response = await fetch(`${window.location.origin}/storage.php`, {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            throw new Error(`خطأ في الشبكة: ${response.status}`);
        }
        
        return await response.json();
        
    } catch (error) {
        console.error('API Request Error:', error);
        return await handleFallbackRequest(data);
    }
}

async function handleFallbackRequest(data = {}) {
    try {
        await new Promise(resolve => setTimeout(resolve, 300));
        
        switch (data.action) {
            case 'loginUser':
                return handleLoginUser(data.email, data.password);
            case 'getCurrentUser':
                return handleGetCurrentUser();
            case 'saveUser':
                return handleSaveUser(data);
            default:
                return { success: false, message: 'الإجراء غير متاح في الوضع المحلي' };
        }
    } catch (error) {
        return { success: false, message: 'خطأ في المعالجة المحلية' };
    }
}

// ===== معالجات البيانات المحلية =====
function handleLoginUser(email, password) {
    try {
        const usersText = localStorage.getItem('users') || '[]';
        const users = JSON.parse(usersText);
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            const userCopy = { ...user };
            delete userCopy.password;
            
            state.currentUser = userCopy;
            localStorage.setItem('currentUser', JSON.stringify(userCopy));
            return { success: true, message: 'تم تسجيل الدخول', user: userCopy };
        }
        return { success: false, message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' };
    } catch (error) {
        return { success: false, message: 'خطأ في تسجيل الدخول' };
    }
}

function handleGetCurrentUser() {
    try {
        const currentUserText = localStorage.getItem('currentUser');
        if (!currentUserText) {
            return { success: false, message: 'لا يوجد مستخدم مسجل الدخول' };
        }
        
        const currentUser = JSON.parse(currentUserText);
        if (currentUser) {
            state.currentUser = currentUser;
            return { success: true, user: currentUser };
        }
        return { success: false, message: 'لا يوجد مستخدم مسجل الدخول' };
    } catch (error) {
        return { success: false, message: 'خطأ في جلب بيانات المستخدم' };
    }
}

function handleSaveUser(userData) {
    try {
        const usersText = localStorage.getItem('users') || '[]';
        const existingUsers = JSON.parse(usersText);
        
        // التحقق من عدم وجود مستخدم بنفس البريد
        if (existingUsers.find(u => u.email === userData.email)) {
            return { success: false, message: 'البريد الإلكتروني مسجل مسبقاً' };
        }
        
        const newUser = {
            id: 'user_' + Date.now(),
            firstName: userData.firstName || '',
            lastName: userData.lastName || '',
            email: userData.email || '',
            phone: userData.phone || '',
            password: userData.password || '',
            country: userData.country || '',
            age: userData.age || '',
            gender: userData.gender || '',
            currentLevel: userData.currentLevel || '',
            goals: userData.goals || '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        existingUsers.push(newUser);
        localStorage.setItem('users', JSON.stringify(existingUsers));
        
        const userCopy = { ...newUser };
        delete userCopy.password;
        
        localStorage.setItem('currentUser', JSON.stringify(userCopy));
        state.currentUser = userCopy;
        
        return { success: true, message: 'تم إنشاء الحساب بنجاح', userId: newUser.id };
    } catch (error) {
        return { success: false, message: 'خطأ في إنشاء الحساب' };
    }
}

// ===== دوال إدارة المستخدمين =====
async function saveUser(userData) {
    return await apiRequest({ action: 'saveUser', ...userData });
}

async function loginUser(email, password) {
    return await apiRequest({ action: 'loginUser', email, password });
}

async function getCurrentUser() {
    const response = await apiRequest({ action: 'getCurrentUser' });
    if (response.success) {
        state.currentUser = response.user;
        return response.user;
    }
    return null;
}

// ===== دوال إدارة الاشتراكات =====
async function saveSubscription(subscriptionData) {
    try {
        if (!state.currentUser) {
            return { success: false, message: 'يجب تسجيل الدخول أولاً' };
        }
        
        const newSubscription = {
            id: 'sub_' + Date.now(),
            userId: state.currentUser.id,
            packageName: subscriptionData.packageName || '',
            sessions: parseInt(subscriptionData.sessions) || 0,
            price: parseFloat(subscriptionData.price) || 0,
            currency: subscriptionData.currency || 'EGP',
            currencyName: subscriptionData.currencyName || 'جنيه مصري',
            duration: parseInt(subscriptionData.duration) || 0,
            paymentMethod: subscriptionData.paymentMethod || '',
            paymentReference: subscriptionData.paymentReference || '',
            status: 'pending',
            adminNotes: '',
            startDate: subscriptionData.startDate || new Date().toISOString(),
            endDate: subscriptionData.endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        const subscriptionsText = localStorage.getItem('subscriptions') || '[]';
        const subscriptions = JSON.parse(subscriptionsText);
        subscriptions.push(newSubscription);
        localStorage.setItem('subscriptions', JSON.stringify(subscriptions));
        
        return { success: true, message: 'تم حفظ بيانات الاشتراك', subscriptionId: newSubscription.id };
    } catch (error) {
        return { success: false, message: 'خطأ في حفظ الاشتراك' };
    }
}

async function getUserSubscriptions(userId) {
    try {
        const subscriptionsText = localStorage.getItem('subscriptions') || '[]';
        const subscriptions = JSON.parse(subscriptionsText);
        return subscriptions.filter(sub => sub.userId === userId);
    } catch (error) {
        console.error('Error getting user subscriptions:', error);
        return [];
    }
}

async function getAllSubscriptions() {
    try {
        const subscriptionsText = localStorage.getItem('subscriptions');
        if (!subscriptionsText) {
            return [];
        }
        
        const subscriptions = JSON.parse(subscriptionsText);
        
        // تصفية العناصر الفارغة أو التالفة
        return subscriptions.filter(sub => 
            sub && 
            typeof sub === 'object' && 
            sub.id && 
            sub.userId
        );
        
    } catch (error) {
        console.error('❌ خطأ في تحميل الاشتراكات:', error);
        return [];
    }
}

// ===== دالة مساعدة للبحث عن الاشتراك =====
function findSubscriptionById(subscriptions, subscriptionId) {
    try {
        if (!Array.isArray(subscriptions)) return -1;
        
        for (let i = 0; i < subscriptions.length; i++) {
            const sub = subscriptions[i];
            if (sub && typeof sub === 'object' && sub.id === subscriptionId) {
                return i;
            }
        }
        return -1;
    } catch (error) {
        console.error('❌ خطأ في البحث عن الاشتراك:', error);
        return -1;
    }
}

// ===== دالة مساعدة للبحث عن الحصة =====
function findClassById(classes, classId) {
    try {
        if (!Array.isArray(classes)) return -1;
        
        for (let i = 0; i < classes.length; i++) {
            const cls = classes[i];
            if (cls && typeof cls === 'object' && cls.id === classId) {
                return i;
            }
        }
        return -1;
    } catch (error) {
        console.error('❌ خطأ في البحث عن الحصة:', error);
        return -1;
    }
}

async function updateSubscriptionStatus(subscriptionId, status, adminNotes = '') {
    console.log('🔧 تحديث حالة الاشتراك:', { subscriptionId, status, adminNotes });
    
    try {
        // التحقق من صحة المدخلات
        if (!subscriptionId || !status) {
            console.error('❌ بيانات غير صحيحة:', { subscriptionId, status });
            return { success: false, message: 'بيانات غير صحيحة' };
        }
        
        // التحقق من صحة حالة الاشتراك
        const validStatuses = ['approved', 'rejected', 'pending', 'completed'];
        if (!validStatuses.includes(status)) {
            console.error('❌ حالة غير صالحة:', status);
            return { success: false, message: 'حالة غير صالحة' };
        }
        
        let subscriptionsText;
        try {
            subscriptionsText = localStorage.getItem('subscriptions') || '[]';
        } catch (error) {
            console.error('❌ خطأ في قراءة البيانات من localStorage:', error);
            return { success: false, message: 'خطأ في قراءة البيانات' };
        }
        
        let subscriptions = [];
        try {
            subscriptions = JSON.parse(subscriptionsText);
            console.log('📊 عدد الاشتراكات المحملة:', subscriptions.length);
        } catch (parseError) {
            console.error('❌ خطأ في تحليل الاشتراكات:', parseError);
            // إعادة إنشاء البيانات التالفة
            subscriptions = [];
            try {
                localStorage.setItem('subscriptions', JSON.stringify(subscriptions));
                console.log('🔄 تم إصلاح البيانات التالفة');
            } catch (setError) {
                console.error('❌ فشل في إصلاح البيانات:', setError);
            }
            return { success: false, message: 'تم إصلاح البيانات التالفة' };
        }
        
        // البحث عن الاشتراك
        const subscriptionIndex = findSubscriptionById(subscriptions, subscriptionId);
        
        if (subscriptionIndex === -1) {
            console.error('❌ الاشتراك غير موجود:', subscriptionId);
            return { 
                success: false, 
                message: 'الاشتراك غير موجود' 
            };
        }
        
        const subscription = subscriptions[subscriptionIndex];
        if (!subscription) {
            console.error('❌ بيانات الاشتراك تالفة:', subscriptionId);
            return { 
                success: false, 
                message: 'بيانات الاشتراك تالفة' 
            };
        }
        
        // تحديث البيانات
        const updatedSubscription = {
            ...subscription,
            status: status,
            adminNotes: adminNotes || subscription.adminNotes || '',
            updatedAt: new Date().toISOString()
        };
        
        subscriptions[subscriptionIndex] = updatedSubscription;
        
        // حفظ في localStorage
        try {
            localStorage.setItem('subscriptions', JSON.stringify(subscriptions));
            console.log('💾 تم حفظ البيانات بنجاح');
            
            // إضافة تأخير لمحاكاة المعالجة على الخادم
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            return { 
                success: true, 
                message: 'تم تحديث حالة الاشتراك بنجاح',
                subscription: updatedSubscription
            };
            
        } catch (saveError) {
            console.error('❌ خطأ في حفظ البيانات:', saveError);
            return { 
                success: false, 
                message: 'خطأ في حفظ البيانات' 
            };
        }
        
    } catch (error) {
        console.error('❌ خطأ غير متوقع في updateSubscriptionStatus:', error);
        return { 
            success: false, 
            message: 'حدث خطأ غير متوقع: ' + error.message 
        };
    }
}

// ===== دوال إدارة المدفوعات =====
async function savePayment(paymentData) {
    try {
        if (!state.currentUser) {
            return { success: false, message: 'يجب تسجيل الدخول أولاً' };
        }
        
        const newPayment = {
            id: 'pay_' + Date.now(),
            userId: state.currentUser.id,
            packageName: paymentData.packageName || '',
            sessions: parseInt(paymentData.sessions) || 0,
            price: parseFloat(paymentData.price) || 0,
            currency: paymentData.currency || 'EGP',
            currencyName: paymentData.currencyName || 'جنيه مصري',
            duration: parseInt(paymentData.duration) || 0,
            paymentMethod: paymentData.paymentMethod || '',
            reference: paymentData.reference || '',
            transferDate: paymentData.transferDate || '',
            transferAmount: parseFloat(paymentData.transferAmount) || 0,
            transferNumber: paymentData.transferNumber || '',
            status: 'pending',
            adminNotes: '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        const paymentsText = localStorage.getItem('payments') || '[]';
        const payments = JSON.parse(paymentsText);
        payments.push(newPayment);
        localStorage.setItem('payments', JSON.stringify(payments));
        
        return { success: true, message: 'تم حفظ بيانات الدفع', paymentId: newPayment.id };
    } catch (error) {
        return { success: false, message: 'خطأ في حفظ الدفع' };
    }
}

// ===== دوال إدارة الحصص =====
async function saveClass(classData) {
    try {
        const newClass = {
            id: 'cls_' + Date.now(),
            userId: classData.userId || '',
            date: classData.date || new Date().toISOString(),
            time: classData.time || new Date().toLocaleTimeString('ar-EG'),
            duration: parseInt(classData.duration) || 0,
            status: classData.status || 'مجدولة',
            subject: classData.subject || 'القرآن الكريم',
            teacher: classData.teacher || 'الشيخ أحمد إيهاب',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        const classesText = localStorage.getItem('classes') || '[]';
        const classes = JSON.parse(classesText);
        classes.push(newClass);
        localStorage.setItem('classes', JSON.stringify(classes));
        
        return { success: true, message: 'تم حفظ بيانات الحصة', classId: newClass.id };
    } catch (error) {
        return { success: false, message: 'خطأ في حفظ الحصة' };
    }
}

async function updateClassStatus(classId, status) {
    console.log('🔧 تحديث حالة الحصة:', { classId, status });
    
    try {
        // التحقق من صحة المدخلات
        if (!classId || !status) {
            console.error('❌ بيانات غير صحيحة:', { classId, status });
            return { success: false, message: 'بيانات غير صحيحة' };
        }
        
        // التحقق من صحة حالة الحصة
        const validStatuses = ['مكتملة', 'ملغاة', 'مجدولة'];
        if (!validStatuses.includes(status)) {
            console.error('❌ حالة غير صالحة:', status);
            return { success: false, message: 'حالة غير صالحة' };
        }
        
        let classesText;
        try {
            classesText = localStorage.getItem('classes') || '[]';
        } catch (error) {
            console.error('❌ خطأ في قراءة البيانات من localStorage:', error);
            return { success: false, message: 'خطأ في قراءة البيانات' };
        }
        
        let classes = [];
        try {
            classes = JSON.parse(classesText);
            console.log('📊 عدد الحصص المحملة:', classes.length);
        } catch (parseError) {
            console.error('❌ خطأ في تحليل الحصص:', parseError);
            // إعادة إنشاء البيانات التالفة
            classes = [];
            try {
                localStorage.setItem('classes', JSON.stringify(classes));
                console.log('🔄 تم إصلاح البيانات التالفة');
            } catch (setError) {
                console.error('❌ فشل في إصلاح البيانات:', setError);
            }
            return { success: false, message: 'تم إصلاح البيانات التالفة' };
        }
        
        // البحث عن الحصة
        const classIndex = findClassById(classes, classId);
        
        if (classIndex === -1) {
            console.error('❌ الحصة غير موجودة:', classId);
            return { 
                success: false, 
                message: 'الحصة غير موجودة' 
            };
        }
        
        const classItem = classes[classIndex];
        if (!classItem) {
            console.error('❌ بيانات الحصة تالفة:', classId);
            return { 
                success: false, 
                message: 'بيانات الحصة تالفة' 
            };
        }
        
        // تحديث البيانات
        const updatedClass = {
            ...classItem,
            status: status,
            updatedAt: new Date().toISOString()
        };
        
        classes[classIndex] = updatedClass;
        
        // حفظ في localStorage
        try {
            localStorage.setItem('classes', JSON.stringify(classes));
            console.log('💾 تم حفظ البيانات بنجاح');
            
            return { 
                success: true, 
                message: 'تم تحديث حالة الحصة بنجاح',
                class: updatedClass
            };
            
        } catch (saveError) {
            console.error('❌ خطأ في حفظ البيانات:', saveError);
            return { 
                success: false, 
                message: 'خطأ في حفظ البيانات' 
            };
        }
        
    } catch (error) {
        console.error('❌ خطأ غير متوقع في updateClassStatus:', error);
        return { 
            success: false, 
            message: 'حدث خطأ غير متوقع: ' + error.message 
        };
    }
}

async function getUserClasses(userId) {
    try {
        const classesText = localStorage.getItem('classes') || '[]';
        const classes = JSON.parse(classesText);
        return classes.filter(cls => cls.userId === userId);
    } catch (error) {
        console.error('Error getting user classes:', error);
        return [];
    }
}

async function getAllClasses() {
    try {
        const classesText = localStorage.getItem('classes') || '[]';
        const classes = JSON.parse(classesText);
        return classes.filter(cls => cls && typeof cls === 'object' && cls.id);
    } catch (error) {
        console.error('Error getting all classes:', error);
        return [];
    }
}

// ===== دوال المساعدة =====
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function debugSubscription(subscriptionId) {
    try {
        console.log('=== تصحيح الاشتراك ===');
        const subscriptionsText = localStorage.getItem('subscriptions') || '[]';
        const subscriptions = JSON.parse(subscriptionsText);
        console.log('الاشتراكات:', subscriptions);
        
        const subscription = subscriptions.find(sub => sub.id === subscriptionId);
        console.log('الاشتراك المطلوب:', subscription);
        console.log('=== نهاية التصحيح ===');
        
        return subscription;
    } catch (error) {
        console.error('Error in debug:', error);
        return null;
    }
}

function resetCorruptedData() {
    try {
        const keys = ['users', 'subscriptions', 'payments', 'classes'];
        let fixedCount = 0;
        
        keys.forEach(key => {
            try {
                const data = localStorage.getItem(key);
                if (data) {
                    JSON.parse(data);
                }
            } catch (error) {
                console.log(`🔄 إعادة تعيين ${key} بسبب البيانات التالفة`);
                localStorage.setItem(key, JSON.stringify([]));
                fixedCount++;
            }
        });
        
        return { success: true, message: `تم إصلاح ${fixedCount} من الملفات التالفة` };
        
    } catch (error) {
        console.error('❌ خطأ في إصلاح البيانات:', error);
        return { success: false, message: 'فشل في إصلاح البيانات' };
    }
}

function validateAndFixData() {
    try {
        console.log('🔄 التحقق من البيانات وإصلاحها...');
        
        const keys = ['users', 'subscriptions', 'payments', 'classes'];
        let fixedCount = 0;
        
        keys.forEach(key => {
            try {
                const data = localStorage.getItem(key);
                if (data) {
                    JSON.parse(data);
                    console.log(`✅ ${key}: البيانات صالحة`);
                } else {
                    console.log(`⚠️ ${key}: لا توجد بيانات، سيتم إنشاء بيانات جديدة`);
                    localStorage.setItem(key, JSON.stringify([]));
                    fixedCount++;
                }
            } catch (error) {
                console.error(`❌ ${key}: البيانات تالفة - ${error.message}`);
                localStorage.setItem(key, JSON.stringify([]));
                fixedCount++;
                console.log(`🔄 ${key}: تم إصلاح البيانات التالفة`);
            }
        });
        
        if (fixedCount > 0) {
            return { success: true, message: `تم إصلاح ${fixedCount} من ملفات البيانات`, fixed: fixedCount };
        } else {
            return { success: true, message: 'جميع ملفات البيانات صالحة', fixed: 0 };
        }
        
    } catch (error) {
        console.error('❌ خطأ في التحقق من البيانات:', error);
        return { success: false, message: 'فشل في التحقق من البيانات', error: error.message };
    }
}

function getStatusText(status) {
    const statusMap = {
        'pending': 'قيد الانتظار',
        'approved': 'مقبول',
        'rejected': 'مرفوض',
        'completed': 'مكتمل',
        'مكتملة': 'مكتملة',
        'مجدولة': 'مجدولة',
        'ملغاة': 'ملغاة',
        'قيد الانتظار': 'قيد الانتظار'
    };
    return statusMap[status] || status || 'غير معروف';
}

function debugSubscriptions() {
    try {
        console.log('🐛 بدء تصحيح البيانات...');
        
        const subscriptionsText = localStorage.getItem('subscriptions') || '[]';
        console.log('📋 بيانات الاشتراكات الخام:', subscriptionsText);
        
        let subscriptions = [];
        try {
            subscriptions = JSON.parse(subscriptionsText);
            console.log('✅ تم تحليل البيانات بنجاح');
        } catch (error) {
            console.error('❌ خطأ في التحليل:', error);
            // إصلاح تلقائي
            subscriptions = [];
            localStorage.setItem('subscriptions', JSON.stringify(subscriptions));
            console.log('🔄 تم إصلاح البيانات التالفة');
        }
        
        console.log('📊 عدد الاشتراكات:', subscriptions.length);
        console.log('🔍 الاشتراكات:', subscriptions);
        
        return subscriptions;
    } catch (error) {
        console.error('❌ خطأ في التصحيح:', error);
        return [];
    }
}

// ===== جعل الدوال متاحة عالمياً =====
window.state = state;
window.apiRequest = apiRequest;
window.saveUser = saveUser;
window.loginUser = loginUser;
window.getCurrentUser = getCurrentUser;
window.saveSubscription = saveSubscription;
window.getUserSubscriptions = getUserSubscriptions;
window.getAllSubscriptions = getAllSubscriptions;
window.updateSubscriptionStatus = updateSubscriptionStatus;
window.updateClassStatus = updateClassStatus;
window.savePayment = savePayment;
window.saveClass = saveClass;
window.getUserClasses = getUserClasses;
window.getAllClasses = getAllClasses;
window.generateId = generateId;
window.debugSubscription = debugSubscription;
window.resetCorruptedData = resetCorruptedData;
window.validateAndFixData = validateAndFixData;
window.getStatusText = getStatusText;
window.debugSubscriptions = debugSubscriptions;
window.findSubscriptionById = findSubscriptionById;
window.findClassById = findClassById;

// التهيئة التلقائية
document.addEventListener('DOMContentLoaded', function() {
    if (initializeApp()) {
        console.log('✅ تم تحميل api.js بنجاح');
    } else {
        console.error('❌ فشل في تحميل api.js');
    }
});
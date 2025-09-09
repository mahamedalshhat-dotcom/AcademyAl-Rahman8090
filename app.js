// app.js - الإصدار النهائي المحدث والمصحح
console.log('✅ بدء تحميل app.js');

// متغيرات التطبيق
let currentFilter = 'all';

// ===== دوال إدارة الواجهة =====
function showSection(id) {
    try {
        console.log("📌 عرض القسم:", id);
        
        // إخفاء جميع الأقسام
        const sections = document.querySelectorAll('main > section');
        sections.forEach(section => {
            section.classList.remove('active');
            section.style.display = 'none';
        });
        
        // إظهار القسم المطلوب
        const targetSection = document.getElementById(id);
        if (targetSection) {
            targetSection.style.display = 'block';
            targetSection.classList.add('active');
            
            // تحميل البيانات التلقائي بعد عرض القسم
            setTimeout(() => {
                if (id === 'admin' && window.state && window.state.isAdmin) {
                    loadAdminData();
                } else if (id === 'student') {
                    loadStudentDashboard();
                } else if (id === 'subscription') {
                    showSubscriptionDetails();
                }
            }, 100);
        }
        
        saveAppState();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
    } catch (error) {
        console.error('❌ خطأ في عرض القسم:', error);
    }
}

function showAuthForm(formType) {
    try {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const loginTab = document.getElementById('loginTab');
        const registerTab = document.getElementById('registerTab');
        
        if (formType === 'login') {
            if (loginForm) loginForm.style.display = 'block';
            if (registerForm) registerForm.style.display = 'none';
            if (loginTab) loginTab.classList.add('active');
            if (registerTab) registerTab.classList.remove('active');
        } else {
            if (loginForm) loginForm.style.display = 'none';
            if (registerForm) registerForm.style.display = 'block';
            if (loginTab) loginTab.classList.remove('active');
            if (registerTab) registerTab.classList.add('active');
        }
        
        localStorage.setItem('authForm', formType);
    } catch (error) {
        console.error('❌ خطأ في عرض نموذج المصادقة:', error);
    }
}

function updateUIForLoggedInUser(user) {
    try {
        const authBtn = document.getElementById('authBtn');
        const studentBtn = document.getElementById('studentBtn');
        
        if (authBtn && user) {
            authBtn.innerHTML = '<i class="fas fa-user"></i> الملف الشخصي';
            authBtn.onclick = () => showSection('welcome');
        }
        
        if (studentBtn) {
            studentBtn.style.display = 'inline-block';
        }
    } catch (error) {
        console.error('❌ خطأ في تحديث واجهة المستخدم:', error);
    }
}

function showAlert(message, type) {
    try {
        // إزالة أي تنبيهات سابقة
        document.querySelectorAll('.alert').forEach(alert => alert.remove());
        
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type}`;
        
        const icons = {
            success: '<i class="fas fa-check-circle"></i>',
            error: '<i class="fas fa-exclamation-circle"></i>',
            warning: '<i class="fas fa-exclamation-triangle"></i>',
            info: '<i class="fas fa-info-circle"></i>'
        };
        
        alertDiv.innerHTML = `${icons[type] || ''} ${message}`;
        document.body.appendChild(alertDiv);
        
        setTimeout(() => alertDiv.remove(), 5000);
    } catch (error) {
        console.error('❌ خطأ في عرض التنبيه:', error);
    }
}

// ===== دوال إدارة المستخدم =====
async function handleRegister(event) {
    try {
        if (event) event.preventDefault();
        
        const password = document.getElementById('password')?.value;
        const confirmPassword = document.getElementById('confirmPassword')?.value;
        
        if (password !== confirmPassword) {
            showAlert('كلمات المرور غير متطابقة!', 'error');
            return false;
        }
        
        if (password.length < 6) {
            showAlert('كلمة المرور يجب أن تكون至少 6 أحرف', 'error');
            return false;
        }
        
        const userData = {
            firstName: document.getElementById('firstName')?.value || '',
            lastName: document.getElementById('lastName')?.value || '',
            email: document.getElementById('email')?.value || '',
            phone: document.getElementById('phone')?.value || '',
            password: password,
            country: document.getElementById('country')?.value || '',
            age: parseInt(document.getElementById('age')?.value) || 0,
            gender: document.getElementById('gender')?.value || '',
            currentLevel: document.getElementById('currentLevel')?.value || '',
            goals: document.getElementById('goals')?.value || ''
        };
        
        const result = await saveUser(userData);
        
        if (result.success) {
            const loginResult = await loginUser(userData.email, userData.password);
            if (loginResult.success) {
                showWelcomeMessage(loginResult.user);
            } else {
                showAlert('تم التسجيل ولكن فشل تسجيل الدخول التلقائي', 'warning');
            }
        } else {
            showAlert(result.message, 'error');
        }
        
    } catch (error) {
        showAlert('حدث خطأ أثناء التسجيل', 'error');
        console.error('❌ خطأ في التسجيل:', error);
    }
    return false;
}

async function handleLogin(event) {
    try {
        if (event) event.preventDefault();
        
        const email = document.getElementById('loginEmail')?.value;
        const password = document.getElementById('loginPassword')?.value;
        
        if (!email || !password) {
            showAlert('يرجى ملء جميع الحقول', 'error');
            return false;
        }
        
        const result = await loginUser(email, password);
        
        if (result.success) {
            showWelcomeMessage(result.user);
        } else {
            showAlert(result.message, 'error');
        }
        
    } catch (error) {
        showAlert('حدث خطأ أثناء تسجيل الدخول', 'error');
        console.error('❌ خطأ في تسجيل الدخول:', error);
    }
    return false;
}

function showWelcomeMessage(user) {
    try {
        if (!user) {
            showAlert('بيانات المستخدم غير متوفرة', 'error');
            return;
        }
        
        // تحديث واجهة الترحيب
        const welcomeElements = {
            'welcomeName': `${user.firstName} ${user.lastName}`,
            'welcomeEmail': user.email || 'غير متوفر',
            'welcomePhone': user.phone || 'غير متوفر',
            'welcomeCountry': user.country || 'غير متوفر',
            'welcomeAge': user.age || 'غير متوفر',
            'welcomeLevel': user.currentLevel || 'غير متوفر'
        };
        
        Object.entries(welcomeElements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        });
        
        updateUIForLoggedInUser(user);
        showSection('welcome');
        
    } catch (error) {
        console.error('❌ خطأ في عرض رسالة الترحيب:', error);
    }
}

// ===== دوال إدارة الباقات والدفع =====
function setupPackageButtons() {
    try {
        document.querySelectorAll('.package-btn').forEach(button => {
            button.addEventListener('click', function() {
                if (!this.disabled) {
                    selectPackage(
                        this.dataset.package,
                        this.dataset.sessions,
                        this.dataset.price,
                        this.dataset.currency,
                        this.dataset.currencyName,
                        this.dataset.duration
                    );
                }
            });
        });
    } catch (error) {
        console.error('❌ خطأ في إعداد أزرار الباقات:', error);
    }
}

function selectPackage(packageName, sessions, price, currency, currencyName, duration) {
    try {
        if (!window.state) window.state = {};
        
        window.state.selectedPackage = packageName;
        window.state.selectedPackageName = packageName;
        window.state.selectedPackageSessions = sessions;
        window.state.selectedPackagePrice = price;
        window.state.selectedPackageCurrency = currency;
        window.state.selectedPackageCurrencyName = currencyName;
        window.state.selectedPackageDuration = duration;
        
        showSection('payment');
    } catch (error) {
        console.error('❌ خطأ في اختيار الباقة:', error);
    }
}

function selectPaymentMethod(method) {
    try {
        if (!window.state) window.state = {};
        window.state.selectedPaymentMethod = method;
        
        document.querySelectorAll('.pay-card').forEach(card => card.classList.remove('selected'));
        event?.currentTarget?.classList.add('selected');
        
        const paymentDetails = document.getElementById('paymentDetails');
        if (paymentDetails) paymentDetails.classList.add('active');
        
        // إظهار تفاصيل الدفع المناسبة
        const details = ['bankDetails', 'vodafoneDetails', 'etisalatDetails', 'orangeDetails'];
        details.forEach(detail => {
            const element = document.getElementById(detail);
            if (element) element.style.display = 'none';
        });
        
        const methodDetails = {
            'الحساب البنكي': 'bankDetails',
            'فودافون كاش': 'vodafoneDetails',
            'اتصالات كاش': 'etisalatDetails',
            'أورنج كاش': 'orangeDetails'
        };
        
        const detailId = methodDetails[method];
        if (detailId) {
            const element = document.getElementById(detailId);
            if (element) element.style.display = 'block';
        }
        
    } catch (error) {
        console.error('❌ خطأ في اختيار طريقة الدفع:', error);
    }
}

async function handlePaymentConfirmation(event) {
    try {
        if (event) event.preventDefault();
        
        const currentUser = await getCurrentUser();
        if (!currentUser) {
            showAlert('يجب تسجيل الدخول أولاً', 'error');
            showSection('auth');
            return false;
        }
        
        if (!window.state?.selectedPackageName) {
            showAlert('يرجى اختيار باقة أولاً', 'error');
            showSection('packages');
            return false;
        }
        
        const referenceNumber = 'REF-' + Math.floor(100000 + Math.random() * 900000);
        
        const paymentData = {
            packageName: window.state.selectedPackageName,
            sessions: window.state.selectedPackageSessions,
            price: window.state.selectedPackagePrice,
            currency: window.state.selectedPackageCurrency,
            currencyName: window.state.selectedPackageCurrencyName,
            duration: window.state.selectedPackageDuration,
            paymentMethod: window.state.selectedPaymentMethod,
            reference: referenceNumber,
            transferDate: document.getElementById('transferDate')?.value || '',
            transferAmount: document.getElementById('transferAmount')?.value || '',
            transferNumber: document.getElementById('transferNumber')?.value || ''
        };
        
        const paymentResult = await savePayment(paymentData);
        
        if (paymentResult.success) {
            const subscriptionData = {
                packageName: window.state.selectedPackageName,
                sessions: window.state.selectedPackageSessions,
                price: window.state.selectedPackagePrice,
                currency: window.state.selectedPackageCurrency,
                currencyName: window.state.selectedPackageCurrencyName,
                duration: window.state.selectedPackageDuration,
                paymentMethod: window.state.selectedPaymentMethod,
                paymentReference: referenceNumber,
                startDate: new Date().toISOString(),
                endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
            };
            
            const subscriptionResult = await saveSubscription(subscriptionData);
            
            if (subscriptionResult.success) {
                const referenceNumberElement = document.getElementById('referenceNumber');
                if (referenceNumberElement) referenceNumberElement.textContent = referenceNumber;
                
                const paymentDetails = document.getElementById('paymentDetails');
                if (paymentDetails) paymentDetails.style.display = 'none';
                
                const successMessage = document.getElementById('successMessage');
                if (successMessage) successMessage.classList.add('active');
            } else {
                showAlert(subscriptionResult.message, 'error');
            }
        } else {
            showAlert(paymentResult.message, 'error');
        }
        
    } catch (error) {
        showAlert('حدث خطأ أثناء تأكيد الدفع', 'error');
        console.error('❌ خطأ في تأكيد الدفع:', error);
    }
    return false;
}

// ===== دوال إدارة الإدمن =====
function handleAdminLogin(event) {
    try {
        if (event) event.preventDefault();
        
        const username = document.getElementById('adminUsername')?.value;
        const password = document.getElementById('adminPassword')?.value;
        
        if (!username || !password) {
            showAlert('يرجى إدخال اسم المستخدم وكلمة المرور', 'error');
            return false;
        }
        
        if (window.state?.adminUsers?.[username] === password) {
            window.state.isAdmin = true;
            showAlert('تم تسجيل الدخول بنجاح!', 'success');
            showSection('admin');
        } else {
            showAlert('اسم المستخدم أو كلمة المرور غير صحيحة!', 'error');
        }
        
    } catch (error) {
        showAlert('حدث خطأ أثناء تسجيل الدخول', 'error');
        console.error('❌ خطأ في تسجيل الدخول:', error);
    }
    return false;
}

// ===== دوال مساعدة للتعامل مع الأزرار =====
async function handleApprove(subscriptionId) {
    console.log('✅ محاولة قبول الاشتراك:', subscriptionId);
    
    try {
        // التحقق من حالة الاشتراك أولاً
        const subscriptions = await getAllSubscriptions();
        const subscription = subscriptions.find(sub => sub.id === subscriptionId);
        
        if (!subscription) {
            showAlert('الاشتراك غير موجود', 'error');
            return;
        }
        
        if (subscription.status !== 'pending') {
            showAlert('لا يمكن الموافقة على اشتراك غير معلق', 'warning');
            return;
        }
        
        // استخدام الدالة العالمية من api.js
        if (typeof window.updateSubscriptionStatus === 'function') {
            await window.updateSubscriptionStatus(subscriptionId, 'approved');
            showAlert('تم قبول الطلب بنجاح', 'success');
            setTimeout(() => loadAdminData(), 500);
        } else {
            showAlert('خطأ في النظام - الدالة غير متوفرة', 'error');
        }
        
    } catch (error) {
        console.error('❌ خطأ في الموافقة:', error);
        showAlert('حدث خطأ أثناء المعالجة', 'error');
    }
}

async function handleReject(subscriptionId) {
    console.log('❌ محاولة رفض الاشتراك:', subscriptionId);
    
    try {
        const subscriptions = await getAllSubscriptions();
        const subscription = subscriptions.find(sub => sub.id === subscriptionId);
        
        if (!subscription) {
            showAlert('الاشتراك غير موجود', 'error');
            return;
        }
        
        if (subscription.status !== 'pending') {
            showAlert('لا يمكن رفض اشتراك غير معلق', 'warning');
            return;
        }
        
        let adminNotes = prompt('أدخل سبب الرفض:') || '';
        if (!adminNotes.trim()) {
            showAlert('يجب إدخال سبب الرفض', 'warning');
            return;
        }

        if (typeof window.updateSubscriptionStatus === 'function') {
            await window.updateSubscriptionStatus(subscriptionId, 'rejected', adminNotes);
            showAlert('تم رفض الطلب بنجاح', 'success');
            setTimeout(() => loadAdminData(), 500);
        } else {
            showAlert('خطأ في النظام - الدالة غير متوفرة', 'error');
        }
        
    } catch (error) {
        console.error('❌ خطأ في الرفض:', error);
        showAlert('حدث خطأ أثناء المعالجة', 'error');
    }
}

// ===== دوال إدارة الحصص للمسؤول =====
async function handleCompleteClass(classId) {
    console.log('✅ محاولة إكمال الحصة:', classId);
    
    try {
        const classes = await getAllClasses();
        const classItem = classes.find(cls => cls.id === classId);
        
        if (!classItem) {
            showAlert('الحصة غير موجودة', 'error');
            return;
        }
        
        if (classItem.status !== 'مجدولة') {
            showAlert('لا يمكن إكمال حصة غير مجدولة', 'warning');
            return;
        }
        
        if (typeof window.updateClassStatus === 'function') {
            await window.updateClassStatus(classId, 'مكتملة');
            showAlert('تم إكمال الحصة بنجاح', 'success');
            setTimeout(() => loadAdminData(), 500);
        } else {
            showAlert('خطأ في النظام - الدالة غير متوفرة', 'error');
        }
        
    } catch (error) {
        console.error('❌ خطأ في إكمال الحصة:', error);
        showAlert('حدث خطأ أثناء المعالجة', 'error');
    }
}

async function handleCancelClass(classId) {
    console.log('❌ محاولة إلغاء الحصة:', classId);
    
    try {
        const classes = await getAllClasses();
        const classItem = classes.find(cls => cls.id === classId);
        
        if (!classItem) {
            showAlert('الحصة غير موجودة', 'error');
            return;
        }
        
        if (classItem.status !== 'مجدولة') {
            showAlert('لا يمكن إلغاء حصة غير مجدولة', 'warning');
            return;
        }
        
        if (typeof window.updateClassStatus === 'function') {
            await window.updateClassStatus(classId, 'ملغاة');
            showAlert('تم إلغاء الحصة بنجاح', 'success');
            setTimeout(() => loadAdminData(), 500);
        } else {
            showAlert('خطأ في النظام - الدالة غير متوفرة', 'error');
        }
        
    } catch (error) {
        console.error('❌ خطأ في إلغاء الحصة:', error);
        showAlert('حدث خطأ أثناء المعالجة', 'error');
    }
}

// ===== دوال لوحة التحكم =====
async function loadAdminData() {
    try {
        console.log('🔄 بدء تحميل بيانات الإدمن');
        
        if (!window.state?.isAdmin) {
            showAlert('يجب تسجيل الدخول كمسؤول أولاً', 'error');
            showSection('adminLogin');
            return;
        }

        // التحقق من صحة البيانات أولاً
        const validationResult = validateAndFixData();
        if (!validationResult.success) {
            showAlert('فشل في تحميل البيانات بسبب أخطاء في التخزين', 'error');
            return;
        }

        let subscriptions = [], users = [], classes = [];

        try {
            subscriptions = await getAllSubscriptions();
            console.log('📊 الاشتراكات المحملة:', subscriptions.length);
        } catch (error) {
            console.error('❌ خطأ في تحميل الاشتراكات:', error);
            subscriptions = [];
        }

        try {
            const usersText = localStorage.getItem('users') || '[]';
            users = JSON.parse(usersText);
            console.log('👥 المستخدمون المحملون:', users.length);
        } catch (error) {
            console.error('❌ خطأ في تحميل المستخدمين:', error);
            users = [];
        }

        try {
            classes = await getAllClasses();
            console.log('📅 الحصص المحملة:', classes.length);
        } catch (error) {
            console.error('❌ خطأ في تحميل الحصص:', error);
            classes = [];
        }

        displayAdminSubscriptions(subscriptions, users);
        displayAdminClasses(classes, users);
        populateStudentSelect(users);

        console.log('✅ تم تحميل بيانات الإدمن بنجاح');
        
    } catch (error) {
        console.error('❌ خطأ عام في تحميل البيانات:', error);
        showAlert('حدث خطأ في تحميل البيانات: ' + error.message, 'error');
    }
}

function displayAdminSubscriptions(subscriptions, users) {
    try {
        const container = document.getElementById('requestsContainer');
        if (!container) {
            console.error('❌ حاوية الاشتراكات غير موجودة');
            return;
        }

        if (!Array.isArray(subscriptions)) {
            container.innerHTML = `
                <div class="no-requests">
                    <i class="fas fa-exclamation-triangle" style="font-size: 3rem; margin-bottom: 1rem; color: #dc2626;"></i>
                    <p>بيانات الاشتراكات غير صالحة</p>
                    <button class="btn btn-sm" onclick="validateAndFixData(); loadAdminData();">
                        <i class="fas fa-wrench"></i> إصلاح البيانات
                    </button>
                </div>
            `;
            return;
        }

        if (subscriptions.length === 0) {
            container.innerHTML = `
                <div class="no-requests">
                    <i class="fas fa-inbox" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                    <p>لا توجد طلبات اشتراك حتى الآن</p>
                </div>
            `;
            return;
        }

        const filteredSubscriptions = currentFilter === 'all' 
            ? subscriptions 
            : subscriptions.filter(sub => sub?.status === currentFilter);

        if (filteredSubscriptions.length === 0) {
            container.innerHTML = `
                <div class="no-requests">
                    <i class="fas fa-filter" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                    <p>لا توجد طلبات تطابق التصفية المحددة</p>
                </div>
            `;
            return;
        }

        let html = '';
        filteredSubscriptions.forEach(sub => {
            if (!sub || typeof sub !== 'object') return;
            
            const user = users.find(u => u?.id === sub.userId) || {};
            const userName = user.firstName ? `${user.firstName} ${user.lastName}` : 'مستخدم غير معروف';

            html += `
                <div class="request-card ${sub.status || 'pending'}">
                    <div class="request-header">
                        <div class="request-title">${sub.packageName || 'باقة غير محددة'}</div>
                        <div class="request-status status-${sub.status || 'pending'}">
                            ${getStatusText(sub.status)}
                        </div>
                    </div>
                    <div class="request-details">
                        <div class="request-detail"><span>الطالب:</span><span>${userName}</span></div>
                        <div class="request-detail"><span>الباقة:</span><span>${sub.sessions || 0} حصة - ${sub.duration || 0} دقيقة</span></div>
                        <div class="request-detail"><span>السعر:</span><span>${sub.price || 0} ${sub.currencyName || 'EGP'}</span></div>
                        <div class="request-detail"><span>طريقة الدفع:</span><span>${sub.paymentMethod || 'غير محددة'}</span></div>
                        <div class="request-detail"><span>تاريخ الطلب:</span><span>${sub.createdAt ? new Date(sub.createdAt).toLocaleDateString('ar-EG') : 'غير معروف'}</span></div>
                        ${sub.adminNotes ? `<div class="request-detail"><span>ملاحظات:</span><span>${sub.adminNotes}</span></div>` : ''}
                    </div>
                    ${sub.status === 'pending' ? `
                    <div class="request-actions">
                        <button class="btn btn-sm btn-approve" onclick="handleApprove('${sub.id}')">
                            <i class="fas fa-check"></i> قبول
                        </button>
                        <button class="btn btn-sm btn-reject" onclick="handleReject('${sub.id}')">
                            <i class="fas fa-times"></i> رفض
                        </button>
                    </div>
                    ` : ''}
                </div>
            `;
        });

        container.innerHTML = html;
        
    } catch (error) {
        console.error('❌ خطأ في عرض الاشتراكات:', error);
        const container = document.getElementById('requestsContainer');
        if (container) {
            container.innerHTML = `
                <div class="no-requests">
                    <i class="fas fa-exclamation-triangle" style="font-size: 3rem; margin-bottom: 1rem; color: #dc2626;"></i>
                    <p>حدث خطأ في تحميل البيانات</p>
                    <button class="btn btn-sm" onclick="validateAndFixData(); loadAdminData();">
                        <i class="fas fa-wrench"></i> إصلاح وإعادة تحميل
                    </button>
                </div>
            `;
        }
    }
}

function displayAdminClasses(classes, users) {
    try {
        const container = document.getElementById('adminClassesList');
        if (!container) {
            console.error('❌ حاوية الحصص غير موجودة');
            return;
        }

        if (!Array.isArray(classes) || !Array.isArray(users)) {
            container.innerHTML = `
                <div class="class-item">
                    <div class="class-date">بيانات غير صالحة</div>
                    <div class="class-status status-error">خطأ</div>
                </div>
            `;
            return;
        }

        if (classes.length === 0) {
            container.innerHTML = `
                <div class="class-item">
                    <div class="class-date">لا توجد حصص مجدولة بعد</div>
                    <div class="class-status status-pending">قيد الانتظار</div>
                </div>
            `;
            return;
        }

        let html = '';
        const sortedClasses = [...classes].sort((a, b) => new Date(b.date) - new Date(a.date));

        sortedClasses.forEach(cls => {
            if (!cls || typeof cls !== 'object') return;
            
            const user = users.find(u => u?.id === cls.userId) || {};
            const userName = user.firstName ? `${user.firstName} ${user.lastName}` : 'مستخدم غير معروف';
            const classDate = cls.date ? new Date(cls.date).toLocaleString('ar-EG') : 'غير محدد';
            const statusClass = getStatusClass(cls.status);

            html += `
                <div class="class-item">
                    <div class="class-date">
                        <strong>${userName}</strong> - 
                        ${classDate} - 
                        ${cls.duration || 0} دقيقة - 
                        ${cls.subject || 'القرآن الكريم'}
                    </div>
                    <div class="class-status ${statusClass}">
                        ${getStatusText(cls.status)}
                    </div>
                    ${cls.status === 'مجدولة' ? `
                    <div class="class-actions">
                        <button class="btn btn-sm btn-approve" onclick="handleCompleteClass('${cls.id}')">
                            <i class="fas fa-check"></i> إكمال
                        </button>
                        <button class="btn btn-sm btn-reject" onclick="handleCancelClass('${cls.id}')">
                            <i class="fas fa-times"></i> إلغاء
                        </button>
                    </div>
                    ` : ''}
                </div>
            `;
        });

        container.innerHTML = html;
        
    } catch (error) {
        console.error('❌ خطأ في عرض الحصص:', error);
        const container = document.getElementById('adminClassesList');
        if (container) {
            container.innerHTML = `
                <div class="class-item">
                    <div class="class-date">حدث خطأ في تحميل الحصص</div>
                    <div class="class-status status-error">خطأ</div>
                </div>
            `;
        }
    }
}

function getStatusClass(status) {
    const statusMap = {
        'مكتملة': 'status-completed',
        'مجدولة': 'status-upcoming',
        'ملغاة': 'status-cancelled',
        'قيد الانتظار': 'status-pending',
        'completed': 'status-completed',
        'pending': 'status-pending'
    };
    return statusMap[status] || 'status-pending';
}

function filterRequests(filter) {
    try {
        currentFilter = filter;
        
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        const activeButton = document.querySelector(`.filter-btn[onclick*="${filter}"]`);
        if (activeButton) activeButton.classList.add('active');
        
        loadAdminData();
        
    } catch (error) {
        console.error('❌ خطأ في التصفية:', error);
    }
}

function populateStudentSelect(users) {
    try {
        const select = document.getElementById('studentSelect');
        if (!select) return;

        select.innerHTML = '<option value="">اختر الطالب</option>';
        
        users.forEach(user => {
            if (user?.id) {
                const option = document.createElement('option');
                option.value = user.id;
                option.textContent = `${user.firstName || ''} ${user.lastName || ''} - ${user.email || ''}`;
                select.appendChild(option);
            }
        });
    } catch (error) {
        console.error('❌ خطأ في ملء قائمة الطلاب:', error);
    }
}

// ===== دوال لوحة تحكم الطالب =====
async function loadStudentDashboard() {
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
            showAlert('يجب تسجيل الدخول أولاً', 'error');
            showSection('auth');
            return;
        }

        const classes = await getUserClasses(currentUser.id);
        const subscriptions = await getUserSubscriptions(currentUser.id);
        
        displayStudentProgress(classes, subscriptions);
        displayStudentClasses(classes);

        console.log('✅ تم تحميل لوحة الطالب بنجاح');
        
    } catch (error) {
        console.error('❌ خطأ في تحميل لوحة الطالب:', error);
        showAlert('حدث خطأ في تحميل البيانات', 'error');
    }
}

function displayStudentProgress(classes, subscriptions) {
    try {
        const completedClasses = classes.filter(cls => cls.status === 'مكتملة').length;
        const upcomingClasses = classes.filter(cls => cls.status === 'مجدولة').length;
        const totalClasses = classes.length;
        const progressPercentage = totalClasses > 0 ? Math.round((completedClasses / totalClasses) * 100) : 0;

        const completedElement = document.getElementById('completedClasses');
        const upcomingElement = document.getElementById('upcomingClasses');
        const totalElement = document.getElementById('totalClasses');
        const percentageElement = document.getElementById('progressPercentage');

        if (completedElement) completedElement.textContent = completedClasses;
        if (upcomingElement) upcomingElement.textContent = upcomingClasses;
        if (totalElement) totalElement.textContent = totalClasses;
        if (percentageElement) percentageElement.textContent = `${progressPercentage}%`;

        const completedProgress = document.getElementById('completedProgress');
        const percentageProgress = document.getElementById('percentageProgress');

        if (completedProgress) completedProgress.style.width = `${progressPercentage}%`;
        if (percentageProgress) percentageProgress.style.width = `${progressPercentage}%`;
        
    } catch (error) {
        console.error('❌ خطأ في عرض تقدم الطالب:', error);
    }
}

function displayStudentClasses(classes) {
    try {
        const container = document.getElementById('studentClassesList');
        if (!container) {
            console.error('❌ حاوية حصص الطالب غير موجودة');
            return;
        }

        if (!Array.isArray(classes) || classes.length === 0) {
            container.innerHTML = `
                <div class="class-card pending">
                    <div class="class-header">
                        <div class="class-title">جاري جدولة الحصص</div>
                        <div class="class-status status-pending">قيد الانتظار</div>
                    </div>
                    <div class="class-details">
                        <div class="class-detail">
                            <span class="detail-label">التاريخ والوقت</span>
                            <span class="detail-value">سيتم تحديده قريباً</span>
                        </div>
                        <div class="class-detail">
                            <span class="detail-label">المدة</span>
                            <span class="detail-value">-</span>
                        </div>
                        <div class="class-detail">
                            <span class="detail-label">المعلم</span>
                            <span class="detail-value">سيتم تعيينه</span>
                        </div>
                    </div>
                    <p style="text-align: center; margin-top: 1rem; color: #666;">
                        <i class="fas fa-info-circle"></i> سيتم إعلامك بجدول الحصص عند اكتمال الجدولة
                    </p>
                </div>
            `;
            return;
        }

        let html = '';
        const sortedClasses = [...classes].sort((a, b) => new Date(b.date) - new Date(a.date));

        sortedClasses.forEach(cls => {
            if (!cls || typeof cls !== 'object') return;
            
            const classDate = cls.date ? new Date(cls.date).toLocaleString('ar-EG') : 'غير محدد';
            const statusClass = getStatusClass(cls.status);

            html += `
                <div class="class-card ${cls.status || 'pending'}">
                    <div class="class-header">
                        <div class="class-title">${cls.subject || 'القرآن الكريم'}</div>
                        <div class="class-status ${statusClass}">
                            ${getStatusText(cls.status)}
                        </div>
                    </div>
                    <div class="class-details">
                        <div class="class-detail">
                            <span class="detail-label">التاريخ والوقت</span>
                            <span class="detail-value">${classDate}</span>
                        </div>
                        <div class="class-detail">
                            <span class="detail-label">المدة</span>
                            <span class="detail-value">${cls.duration || 0} دقيقة</span>
                        </div>
                        <div class="class-detail">
                            <span class="detail-label">المعلم</span>
                            <span class="detail-value">${cls.teacher || 'الشيخ أحمد إيهاب'}</span>
                        </div>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
        
    } catch (error) {
        console.error('❌ خطأ في عرض حصص الطالب:', error);
    }
}

// ===== دوال إضافية للوحة التحكم =====
async function loadStudentSubscriptions() {
    try {
        const select = document.getElementById('studentSelect');
        const userId = select?.value;
        
        if (!userId) {
            showAlert('يرجى اختيار طالب أولاً', 'warning');
            return;
        }

        const subscriptions = await getUserSubscriptions(userId);
        console.log('اشتراكات الطالب:', subscriptions);
        showAlert(`تم تحميل ${subscriptions.length} اشتراك للطالب`, 'info');
        
    } catch (error) {
        console.error('❌ خطأ في تحميل اشتراكات الطالب:', error);
        showAlert('حدث خطأ في تحميل اشتراكات الطالب', 'error');
    }
}

async function scheduleClass() {
    try {
        const dateTime = document.getElementById('classDateTime')?.value;
        const duration = document.getElementById('classDuration')?.value;
        const studentSelect = document.getElementById('studentSelect');
        const userId = studentSelect?.value;
        
        if (!userId || !dateTime || !duration) {
            showAlert('يرجى ملء جميع الحقول', 'error');
            return;
        }

        const classData = {
            userId: userId,
            date: new Date(dateTime).toISOString(),
            duration: parseInt(duration),
            status: 'مجدولة',
            subject: 'القرآن الكريم',
            teacher: 'الشيخ أحمد إيهاب'
        };

        const result = await saveClass(classData);
        
        if (result.success) {
            showAlert('تم جدولة الحصة بنجاح', 'success');
            const dateTimeInput = document.getElementById('classDateTime');
            const durationInput = document.getElementById('classDuration');
            if (dateTimeInput) dateTimeInput.value = '';
            if (durationInput) durationInput.value = '30';
            loadAdminData();
        } else {
            showAlert(result.message, 'error');
        }
        
    } catch (error) {
        console.error('❌ خطأ في جدولة الحصة:', error);
        showAlert('حدث خطأ في جدولة الحصة', 'error');
    }
}

function showSubscriptionDetails() {
    try {
        const details = document.getElementById('subscriptionDetails');
        if (details) details.classList.add('active');
    } catch (error) {
        console.error('❌ خطأ في عرض تفاصيل الاشتراك:', error);
    }
}

// ===== دوال مساعدة =====
function saveAppState() {
    try {
        const activeSection = document.querySelector('section.active');
        if (activeSection) {
            localStorage.setItem('activeSection', activeSection.id);
        }
    } catch (error) {
        console.error('❌ خطأ في حفظ الحالة:', error);
    }
}

function restoreAppState() {
    try {
        const savedSection = localStorage.getItem('activeSection');
        if (savedSection && document.getElementById(savedSection)) {
            showSection(savedSection);
        }
    } catch (error) {
        console.error('❌ خطأ في استعادة الحالة:', error);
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
            showAlert(`تم إصلاح ${fixedCount} من ملفات البيانات`, 'success');
        } else {
            showAlert('جميع ملفات البيانات صالحة', 'info');
        }
        
        return { success: true, fixed: fixedCount };
        
    } catch (error) {
        console.error('❌ خطأ في التحقق من البيانات:', error);
        showAlert('فشل في التحقق من البيانات', 'error');
        return { success: false, error: error.message };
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

function initializeApp() {
    try {
        // تهيئة تاريخ التحويل
        const today = new Date().toISOString().split('T')[0];
        const transferDateInput = document.getElementById('transferDate');
        if (transferDateInput) {
            transferDateInput.value = today;
            transferDateInput.max = today;
        }
        
        // إعداد أزرار الباقات
        setupPackageButtons();
        
        // استعادة الحالة
        setTimeout(restoreAppState, 100);
        
        console.log('✅ تم تهيئة التطبيق بنجاح');
        return true;
        
    } catch (error) {
        console.error('❌ خطأ في تهيئة التطبيق:', error);
        return false;
    }
}

// ===== جعل الدوال متاحة عالمياً =====
window.showSection = showSection;
window.showAuthForm = showAuthForm;
window.showAlert = showAlert;
window.selectPaymentMethod = selectPaymentMethod;
window.handleRegister = handleRegister;
window.handleLogin = handleLogin;
window.handlePaymentConfirmation = handlePaymentConfirmation;
window.handleAdminLogin = handleAdminLogin;
window.filterRequests = filterRequests;
window.loadAdminData = loadAdminData;
window.displayAdminClasses = displayAdminClasses;
window.loadStudentDashboard = loadStudentDashboard;
window.loadStudentSubscriptions = loadStudentSubscriptions;
window.scheduleClass = scheduleClass;
window.showSubscriptionDetails = showSubscriptionDetails;
window.handleApprove = handleApprove;
window.handleReject = handleReject;
window.handleCompleteClass = handleCompleteClass;
window.handleCancelClass = handleCancelClass;
window.validateAndFixData = validateAndFixData;
window.getStatusText = getStatusText;

// بدء التطبيق
document.addEventListener('DOMContentLoaded', function() {
    if (initializeApp()) {
        console.log('✅ تم تحميل app.js بنجاح');
    } else {
        console.error('❌ فشل في تحميل app.js');
    }
});
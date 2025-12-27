

let firebaseApp;
let authInstance;


async function initializeFirebase() {
    const firebaseConfig = {
        apiKey: "AIzaSyAzgzSDcxuMFezjupYe2x93flh7C1Hye64",
        authDomain: "susi-bar.firebaseapp.com",
        databaseURL: "https://susi-bar-default-rtdb.firebaseio.com",
        projectId: "susi-bar",
        storageBucket: "susi-bar.firebasestorage.app",
        messagingSenderId: "32851424950",
        appId: "1:32851424950:web:9ef282498a0af7a99e1817",
        measurementId: "G-2W5FX7WBL6"
    };

    firebaseApp = firebase.initializeApp(firebaseConfig);
    authInstance = firebase.auth();


    firebase.auth().onAuthStateChanged(user => {
        handleAuthStateChange(user);
    });
}


function handleAuthStateChange(user) {
    const navMenu = document.getElementById('navMenu');
    
    if (user) {
        // Пользователь вошёл
        console.log('Пользователь вошёл:', user.email);
        updateUIForLoggedInUser(user);
    } else {
        // Пользователь вышел
        console.log('Пользователь вышел');
        updateUIForLoggedOutUser();
    }
}


function updateUIForLoggedInUser(user) {

    const loginLink = document.querySelector('a[href="login.html"]');
    if (loginLink) {
        loginLink.style.display = 'none';
    }


    let profileLink = document.getElementById('profileLink');
    let logoutBtn = document.getElementById('logoutBtn');
    
    if (!profileLink) {
        const navMenu = document.getElementById('navMenu');
        if (navMenu) {

            const profileLi = document.createElement('li');
            profileLi.innerHTML = `<a href="profile.html" id="profileLink">👤 Профиль</a>`;
            navMenu.appendChild(profileLi);


            const logoutLi = document.createElement('li');
            logoutLi.innerHTML = `<a href="#" id="logoutBtn" onclick="logout(event)">Выход</a>`;
            navMenu.appendChild(logoutLi);
        }
    } else {
        profileLink.style.display = 'inline-block';
        if (logoutBtn) logoutBtn.style.display = 'inline-block';
    }


    unblockProtectedPages();
}


function updateUIForLoggedOutUser() {
    const loginLink = document.querySelector('a[href="login.html"]');
    if (loginLink) {
        loginLink.style.display = 'inline-block';
    }

    const profileLink = document.getElementById('profileLink');
    if (profileLink) {
        profileLink.parentElement.style.display = 'none';
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.parentElement.style.display = 'none';
    }
}

async function register(email, password, confirmPassword) {
    if (!email || !password || !confirmPassword) {
        showNotification('Заполните все поля!', 'error');
        return false;
    }

    if (password !== confirmPassword) {
        showNotification('Пароли не совпадают!', 'error');
        return false;
    }

    if (password.length < 6) {
        showNotification('Пароль должен быть минимум 6 символов!', 'error');
        return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('Введите корректный email!', 'error');
        return false;
    }

    try {
        // Создание пользователя в Firebase
        const userCredential = await firebase.auth().createUserWithEmailAndPassword(email, password);
        
        // Успешная регистрация
        showNotification('Регистрация успешна! Сейчас вы будете перенаправлены...', 'success');
        
        // Перенаправление на главную через 2 секунды
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);

        return true;
    } catch (error) {
        // Обработка ошибок
        let errorMessage = 'Ошибка при регистрации';
        
        if (error.code === 'auth/email-already-in-use') {
            errorMessage = 'Этот email уже зарегистрирован!';
        } else if (error.code === 'auth/weak-password') {
            errorMessage = 'Пароль слишком слабый!';
        } else if (error.code === 'auth/invalid-email') {
            errorMessage = 'Неверный формат email!';
        } else if (error.code === 'auth/operation-not-allowed') {
            errorMessage = 'Регистрация временно недоступна!';
        }

        showNotification(errorMessage, 'error');
        console.error('Ошибка регистрации:', error);
        return false;
    }
}

// Вход пользователя
async function login(email, password) {
    // Валидация
    if (!email || !password) {
        showNotification('Заполните email и пароль!', 'error');
        return false;
    }

    try {
        // Вход в Firebase
        const userCredential = await firebase.auth().signInWithEmailAndPassword(email, password);
        
        // Успешный вход
        showNotification('Добро пожаловать! ' + email, 'success');
        
        // Перенаправление на главную через 1.5 секунды
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);

        return true;
    } catch (error) {
        // Обработка ошибок
        let errorMessage = 'Ошибка при входе';
        
        if (error.code === 'auth/user-not-found') {
            errorMessage = 'Пользователь не найден!';
        } else if (error.code === 'auth/wrong-password') {
            errorMessage = 'Неверный пароль!';
        } else if (error.code === 'auth/invalid-email') {
            errorMessage = 'Неверный формат email!';
        } else if (error.code === 'auth/user-disabled') {
            errorMessage = 'Аккаунт заблокирован!';
        } else if (error.code === 'auth/too-many-requests') {
            errorMessage = 'Слишком много попыток входа. Попробуйте позже!';
        }

        showNotification(errorMessage, 'error');
        console.error('Ошибка входа:', error);
        return false;
    }
}

// Выход пользователя
async function logout(event) {
    if (event) {
        event.preventDefault();
    }

    try {
        await firebase.auth().signOut();
        showNotification('Вы вышли из аккаунта', 'success');
        
        // Перенаправление на главную
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
        
        return true;
    } catch (error) {
        showNotification('Ошибка при выходе', 'error');
        console.error('Ошибка выхода:', error);
        return false;
    }
}

// Проверка, авторизован ли пользователь
function isUserLoggedIn() {
    return firebase.auth().currentUser !== null;
}

// Получение текущего пользователя
function getCurrentUser() {
    return firebase.auth().currentUser;
}

// Защита страницы - требует авторизации
function protectPage() {
    if (!isUserLoggedIn()) {
        // Перенаправление на логин если не авторизован
        showNotification('Вы должны войти, чтобы получить доступ к этой странице', 'error');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
        return false;
    }
    return true;
}

// Разблокировка защищённых страниц
function unblockProtectedPages() {
    // Удаление overlay блокировки
    const overlay = document.getElementById('authOverlay');
    if (overlay) {
        overlay.style.display = 'none';
    }

    // Разблокировка контента
    const mainContent = document.querySelector('.main-content');
    if (mainContent) {
        mainContent.style.pointerEvents = 'auto';
        mainContent.style.opacity = '1';
    }
}

// Блокировка защищённых страниц
function blockProtectedPages() {
    // Добавление overlay
    let overlay = document.getElementById('authOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'authOverlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.7);
            z-index: 1500;
            display: flex;
            align-items: center;
            justify-content: center;
        `;
        overlay.innerHTML = `
            <div style="background: white; padding: 2rem; border-radius: 10px; text-align: center;">
                <h2>Требуется вход</h2>
                <p>Пожалуйста, <a href="login.html" style="color: #e74c3c; text-decoration: underline;">войдите в аккаунт</a></p>
            </div>
        `;
        document.body.appendChild(overlay);
    }

    // Затемнение контента
    const mainContent = document.querySelector('.main-content');
    if (mainContent) {
        mainContent.style.pointerEvents = 'none';
        mainContent.style.opacity = '0.5';
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    // Инициализация Firebase
    if (typeof firebase !== 'undefined') {
        initializeFirebase();
    }
});

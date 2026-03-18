// 深色模式切换
function toggleDark(checkbox) {
    const isDark = checkbox.checked;
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// 字体大小切换
function changeFontSize(select) {
    const size = select.value;
    document.documentElement.style.fontSize =
        size === 'small' ? '14px' :
            size === 'large' ? '18px' : '16px';
    localStorage.setItem('fontSize', size);
}

// 退出登录
function logout() {
    if (confirm('确定要退出登录吗？')) {
        // 清除登录状态
        localStorage.removeItem('token');
        localStorage.removeItem('userInfo');
        // 跳转到登录页
        window.location.href = 'index.html';
    }
}

// 页面加载时恢复设置
document.addEventListener('DOMContentLoaded', function() {
    // 恢复主题设置
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    const darkModeCheckbox = document.getElementById('darkMode');
    if (darkModeCheckbox) {
        darkModeCheckbox.checked = savedTheme === 'dark';
    }

    // 恢复字体大小设置
    const savedFontSize = localStorage.getItem('fontSize') || 'medium';
    const fontSizeSelect = document.querySelector('.select-small');
    if (fontSizeSelect) {
        fontSizeSelect.value = savedFontSize;
        changeFontSize(fontSizeSelect);
    }
});
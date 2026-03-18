document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('registerForm');
    const errorMessage = document.getElementById('errorMessage');
    const loading = document.getElementById('loading');
    const backButton = document.getElementById('backButton');

    // 注册表单提交
    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const account = document.querySelector('[name=account]').value.trim();
        const pwd = document.querySelector('[name=pwd]').value.trim();
        const realName = document.querySelector('[name=realName]').value.trim();
        const sex = document.querySelector('[name=sex]:checked').value;
        const phone = document.querySelector('[name=phone]').value.trim();
        const role = document.querySelector('[name=role]:checked').value;

        // 简单验证
        if (!account || !pwd || !realName || !phone) {
            showError('请填写完整信息');
            return;
        }

        // 手机号验证
        const phoneRegex = /^1[3-9]\d{9}$/;
        if (!phoneRegex.test(phone)) {
            showError('请输入正确的手机号');
            return;
        }

        // 显示加载动画
        loading.style.display = 'block';
        errorMessage.style.display = 'none';

        try {
            // 准备请求数据
            const body = {
                username: account,
                password: pwd,
                name: realName,
                sex: sex,
                phone: phone,
                userType: role
            };

            // 发送注册请求
            const resp = await fetch('http://localhost:8080/insertUser', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(body)
            });

            // 根据后端返回的int值判断是否成功
            const rowsAffected = await resp.json();

            if (rowsAffected > 0) {
                alert('注册成功！');
                window.location.href = 'index.html';
            } else if (rowsAffected === 0) {
                showError('注册失败：未插入任何数据');
            } else if (rowsAffected === -1) {
                showError('注册失败：用户名已存在');
            } else {
                showError('注册失败：未知错误');
            }
        } catch (error) {
            console.error('注册请求失败:', error);
            showError('网络错误，请稍后重试');
        } finally {
            loading.style.display = 'none';
            loading.style.display = 'none';
        }
    });

    // 返回登录按钮点击
    backButton.addEventListener('click', function() {
        window.location.href = 'index.html';
    });

    // 显示错误信息
    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
    }
});
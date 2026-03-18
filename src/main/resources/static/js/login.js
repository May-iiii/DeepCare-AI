//获取登录表单ID，然后设置登录点击按钮事件监听
document.getElementById('loginForm').addEventListener('submit',
    function (event) {
        event.preventDefault();//阻止表单默认提交行为

        //获取到页面上输入的账号和密码
        var username = document.querySelector('input[type="text"]').value;
        var password = document.querySelector('input[type="password"]').value;
        //使用Fetch API发送AJAX请求
        fetch('http://localhost:8080/loginUser', {
            method: 'POST',
            // 显式设置 Accept 请求头
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            //账号密码做成json发给服务器
            body: JSON.stringify({username: username, password: password}),
        })
            //进行数据请求
            .then(response => response.json())
            .then(data => {
                console.log(data); // 打印后端返回的 JSON 数据
                if (data === true) {
                    /* ===== 关键：把用户名存起来 ===== */
                    //游览器内部自带的对象函数，它可以标记保存信息(相当于我们把用户名保存在游览器缓存里)
                    localStorage.setItem('loginUser', username);
                    console.log('保存用户名:'+username)
                    alert('登录成功');
                    //登录成功跳转到主页
                    window.location.href = 'main.html';
                } else {
                    alert('登录失败，请检查用户名和密码');
                }
            })
            .catch(error => {
                console.error('Error:', error);
            });
    });
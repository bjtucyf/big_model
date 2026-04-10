// 此脚本会在整个 HTML 页面加载完成后才执行，避免找不到元素
document.addEventListener('DOMContentLoaded', () => {

    /* =========================================
     * 功能一：大考倒计时动态管理（最多3个看板）
     * 负责人：徐上卿 / 蒋彦成
     * ========================================= */
    
    // 初始化倒计时数组（从 localStorage 读或使用默认倒计时）
    let countdowns = JSON.parse(localStorage.getItem('site_countdowns')) || [
        { id: 1, name: '全国大学英语四六级考试', date: '2026-06-14' }
    ];

    const cdListEl = document.getElementById('countdown-list');
    const cdNameInput = document.getElementById('new-cd-name');
    const cdDateInput = document.getElementById('new-cd-date');
    const addCdBtn = document.getElementById('add-cd-btn');

    // 保存倒计时数据
    function saveCountdowns() {
        localStorage.setItem('site_countdowns', JSON.stringify(countdowns));
    }

    // 渲染倒计时面板
    function renderCountdowns() {
        cdListEl.innerHTML = '';
        
        if (countdowns.length === 0) {
            cdListEl.innerHTML = '<div class="empty-message" style="width: 100%;">当前无重点倒计时，请在上方添加！</div>';
        } else {
            countdowns.forEach((cd, index) => {
                const item = document.createElement('div');
                item.className = 'countdown-item';
                
                // 计算剩余天数
                const targetDate = new Date(cd.date + 'T23:59:59'); 
                const today = new Date();
                const diff = targetDate - today;
                const daysLeft = diff > 0 ? Math.ceil(diff / (1000 * 60 * 60 * 24)) : 0;
                
                // 创建 HTML 内容结构
                item.innerHTML = `
                    <span class="delete-cd-btn" title="删除此倒计时">❌</span>
                    <h3>距 ${cd.name} 还有</h3>
                    <div class="days">${daysLeft}</div>
                    <div class="unit">天</div>
                `;

                // 监听该倒计时模块的删除点击
                item.querySelector('.delete-cd-btn').addEventListener('click', () => {
                    countdowns.splice(index, 1);
                    saveCountdowns();
                    renderCountdowns();
                });

                cdListEl.appendChild(item);
            });
        }
        updateCdInputsState();
    }

    // 检查倒计时数量，如果>=3就禁用输入
    function updateCdInputsState() {
        if (countdowns.length >= 3) {
            cdNameInput.disabled = true;
            cdDateInput.disabled = true;
            addCdBtn.disabled = true;
            addCdBtn.style.opacity = '0.5';
            cdNameInput.placeholder = "已满！最多只能展示 3 个重要倒计时";
        } else {
            cdNameInput.disabled = false;
            cdDateInput.disabled = false;
            addCdBtn.disabled = false;
            addCdBtn.style.opacity = '1';
            cdNameInput.placeholder = "倒计时事件(如:期末考试/计算机二级)";
        }
    }

    // 监听 "添加倒计时" 按钮点击
    addCdBtn.addEventListener('click', () => {
        const name = cdNameInput.value.trim();
        const date = cdDateInput.value;
        
        if (name === '' || date === '') {
            alert('请填写倒计时的考试名称并选择一个日期限制！');
            return;
        }

        if (countdowns.length < 3) {
            countdowns.push({ id: Date.now(), name: name, date: date });
            saveCountdowns();
            renderCountdowns();
            cdNameInput.value = '';
            cdDateInput.value = '';
        }
    });

    renderCountdowns(); // 初次加载时渲染展示
    

    /* =========================================
     * 功能二：打卡任务动态管理（增添与存储）
     * ========================================= */
     
    // 从 localStorage 读取旧任务列表数据，如果没有则使用默认初始数组
    let tasks = JSON.parse(localStorage.getItem('site_tasks')) || [
        { id: 1, text: '完成高等数学第一章作业', completed: false, deadline: null },
        { id: 2, text: '背诵英语六级核心词汇50个', completed: false, deadline: null },
        { id: 3, text: '阅读专业课参考书第三章', completed: false, deadline: null }
    ];

    const taskListEl = document.getElementById('task-list');
    const taskInput = document.getElementById('new-task-input');
    const taskDateInput = document.getElementById('new-task-date');
    const addTaskBtn = document.getElementById('add-task-btn');

    // 计算到指定日期的天数并格式化显示的辅助函数
    function formatDeadlineMsg(deadlineStr) {
        if (!deadlineStr) return null;
        const dDate = new Date(deadlineStr + 'T23:59:59'); // 当天结束前
        const today = new Date();
        const diff = dDate - today;
        const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
        
        if (days < 0) return '已逾期';
        if (days === 0) return '今天截止';
        return `剩 ${days} 天`;
    }

    // 将任务数组转换成字符串放入 localStorage 保存
    function saveTasks() {
        localStorage.setItem('site_tasks', JSON.stringify(tasks));
    }

    // 渲染任务列表页面
    function renderTasks() {
        taskListEl.innerHTML = ''; // 清空列表，准备重新填充
        
        if (tasks.length === 0) {
            taskListEl.innerHTML = '<li style="justify-content: center; color: #888;">太棒了，今天所有的任务都做完了！</li>';
            return;
        }

        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            
            // 1. 复选框
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = 'task-' + task.id;
            checkbox.checked = task.completed;  // 设定打勾状态
            
            // 每次点击复选框修改数据并重新保存和渲染
            checkbox.addEventListener('change', (e) => {
                tasks[index].completed = e.target.checked;
                saveTasks();
                renderTasks(); 
            });

            // 2. 文字和倒计时标签的包裹层
            const contentDiv = document.createElement('div');
            contentDiv.className = 'task-content';

            const label = document.createElement('label');
            label.htmlFor = 'task-' + task.id;
            label.textContent = task.text;
            contentDiv.appendChild(label);

            // 当有日期且未完成时，计算倒计时 badge 徽章显示
            if (task.deadline) {
                const badge = document.createElement('span');
                badge.className = 'task-deadline-badge';
                badge.textContent = formatDeadlineMsg(task.deadline);
                contentDiv.appendChild(badge);
            }

            // 3. 删除按钮 (点击 ❌ 即可删除该任务)
            const deleteBtn = document.createElement('span');
            deleteBtn.textContent = ' ❌';
            deleteBtn.style.cursor = 'pointer';
            deleteBtn.style.color = '#ccc';
            deleteBtn.style.marginLeft = 'auto'; // 推到最右侧
            deleteBtn.addEventListener('click', () => {
                tasks.splice(index, 1); // 删掉这个数组元素
                saveTasks();
                renderTasks();
            });

            li.appendChild(checkbox);
            li.appendChild(contentDiv);
            li.appendChild(deleteBtn);
            taskListEl.appendChild(li);
        });
    }

    // 点击按钮或按回车增加任务
    function addTask() {
        const text = taskInput.value.trim();
        const dDate = taskDateInput.value; // 如果用户没选就是空字符串 "" 
        
        if (text !== '') {
            // 给个独一无二的时间戳做ID
            tasks.push({ id: Date.now(), text: text, completed: false, deadline: dDate || null });
            saveTasks();
            renderTasks();
            taskInput.value = '';
            taskDateInput.value = '';
        }
    }

    addTaskBtn.addEventListener('click', addTask);
    // 按回车键也能添加
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });

    renderTasks(); // 网页打开时首次渲染列表


    /* =========================================
     * 功能三：留言板交流区 (localStorage 存储)
     * ========================================= */
     
    let comments = JSON.parse(localStorage.getItem('site_comments')) || [];
    
    const commentInput = document.getElementById('comment-input');
    const addCommentBtn = document.getElementById('add-comment-btn');
    const commentListEl = document.getElementById('comment-list');

    // 渲染留言列表
    function renderComments() {
        commentListEl.innerHTML = ''; 
        if (comments.length === 0) {
            commentListEl.innerHTML = '<div class="empty-message">暂无留言，快来抢占沙发留下第一句话吧！</div>';
            return;
        }

        comments.forEach(comment => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'comment-item';

            const dateDiv = document.createElement('div');
            dateDiv.className = 'comment-date';
            dateDiv.textContent = comment.date;

            const textDiv = document.createElement('div');
            textDiv.className = 'comment-text';
            textDiv.textContent = comment.text;

            itemDiv.appendChild(dateDiv);
            itemDiv.appendChild(textDiv);
            commentListEl.appendChild(itemDiv);
        });
    }

    // 保存并发布新留言
    addCommentBtn.addEventListener('click', () => {
        const text = commentInput.value.trim();
        if (text !== '') {
            const now = new Date();
            // 简易拼装日期字符串，比如 "4月10日 14:05"
            const dateStr = `${now.getMonth() + 1}月${now.getDate()}日 ${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
            
            // 数组 unshift: 后发的新留言放在最上面显示
            comments.unshift({ text: text, date: dateStr });
            localStorage.setItem('site_comments', JSON.stringify(comments));
            renderComments();
            commentInput.value = ''; // 清除多行文本框
        }
    });

    renderComments(); // 首次渲染留言

});

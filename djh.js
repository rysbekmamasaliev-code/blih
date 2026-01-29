// ===== ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ =====
let currentSection = 'home';
let isSystemActive = false;
let terminalHistory = [];
let terminalIndex = 0;
let notifications = [];
let particles = [];

// ===== ИНИЦИАЛИЗАЦИЯ =====
document.addEventListener('DOMContentLoaded', function() {
    initPreloader();
    initParticles();
    initNavigation();
    initDashboard();
    initTerminal();
    initLab();
    initNetwork();
    initClock();
    initNotifications();
    initModals();
    initEvents();
    
    // Запуск системы
    setTimeout(() => {
        startSystem();
    }, 1000);
});

// ===== ПРЕЛОАДЕР =====
function initPreloader() {
    const preloader = document.querySelector('.preloader');
    const progress = document.querySelector('.loading-progress');
    const percent = document.querySelector('.loading-percent');
    
    let width = 0;
    const interval = setInterval(() => {
        width += Math.random() * 10;
        if (width >= 100) {
            width = 100;
            clearInterval(interval);
            
            setTimeout(() => {
                preloader.classList.add('fade-out');
                setTimeout(() => {
                    preloader.style.display = 'none';
                    showNotification('Система инициализирована', 'success');
                }, 500);
            }, 500);
        }
        
        progress.style.width = width + '%';
        percent.textContent = Math.floor(width) + '%';
    }, 50);
}

// ===== ЧАСТИЦЫ НА КАНВАСЕ =====
function initParticles() {
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Создание частиц
    const particleCount = Math.min(100, Math.floor(window.innerWidth / 10));
    
    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2 + 1,
            speedX: (Math.random() - 0.5) * 0.5,
            speedY: (Math.random() - 0.5) * 0.5,
            color: `rgba(${Math.floor(Math.random() * 100 + 155)}, 
                       ${Math.floor(Math.random() * 100 + 155)}, 
                       255, 
                       ${Math.random() * 0.5 + 0.1})`
        });
    }
    
    // Анимация частиц
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Обновление и отрисовка частиц
        particles.forEach(particle => {
            particle.x += particle.speedX;
            particle.y += particle.speedY;
            
            // Возврат частиц при выходе за границы
            if (particle.x < 0 || particle.x > canvas.width) particle.speedX *= -1;
            if (particle.y < 0 || particle.y > canvas.height) particle.speedY *= -1;
            
            // Отрисовка частицы
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fillStyle = particle.color;
            ctx.fill();
            
            // Линии между близкими частицами
            particles.forEach(otherParticle => {
                const dx = particle.x - otherParticle.x;
                const dy = particle.y - otherParticle.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 100) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(15, 240, 252, ${0.1 * (1 - distance/100)})`;
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(particle.x, particle.y);
                    ctx.lineTo(otherParticle.x, otherParticle.y);
                    ctx.stroke();
                }
            });
        });
        
        requestAnimationFrame(animateParticles);
    }
    
    animateParticles();
}

// ===== НАВИГАЦИЯ =====
function initNavigation() {
    // Переключение секций
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            
            // Обновление активных элементов
            document.querySelectorAll('.nav-item').forEach(nav => {
                nav.classList.remove('active');
            });
            this.classList.add('active');
            
            // Скрытие всех секций
            document.querySelectorAll('.portal-section, .dashboard-section, .network-section, .lab-section, .terminal-section').forEach(sec => {
                sec.classList.remove('active');
            });
            
            // Показ выбранной секции
            document.getElementById(section).classList.add('active');
            currentSection = section;
            
            // Анимация перехода
            document.getElementById(section).style.animation = 'none';
            setTimeout(() => {
                document.getElementById(section).style.animation = 'fadeIn 0.5s ease';
            }, 10);
            
            // Обновление заголовка вкладки
            document.title = `Quantum Nexus | ${this.querySelector('span').textContent}`;
        });
    });
    
    // Мобильное меню
    document.querySelector('.nav-toggle').addEventListener('click', function() {
        document.querySelector('.quantum-nav').classList.toggle('active');
        this.classList.toggle('active');
    });
    
    // Кнопки управления
    document.getElementById('soundToggle').addEventListener('click', function() {
        const icon = this.querySelector('i');
        if (icon.classList.contains('fa-volume-up')) {
            icon.classList.remove('fa-volume-up');
            icon.classList.add('fa-volume-mute');
            showNotification('Звук отключен', 'info');
        } else {
            icon.classList.remove('fa-volume-mute');
            icon.classList.add('fa-volume-up');
            showNotification('Звук включен', 'success');
        }
    });
    
    document.getElementById('themeToggle').addEventListener('click', function() {
        document.body.classList.toggle('light-theme');
        const theme = document.body.classList.contains('light-theme') ? 'Светлая' : 'Тёмная';
        showNotification(`Тема изменена: ${theme}`, 'info');
    });
    
    document.getElementById('fullscreenToggle').addEventListener('click', function() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            showNotification('Полноэкранный режим', 'info');
        } else {
            document.exitFullscreen();
            showNotification('Обычный режим', 'info');
        }
    });
}

// ===== ПАНЕЛЬ УПРАВЛЕНИЯ =====
function initDashboard() {
    // Инициализация графиков
    initCharts();
    
    // Обновление данных
    document.getElementById('refreshData').addEventListener('click', function() {
        this.classList.add('rotating');
        setTimeout(() => {
            this.classList.remove('rotating');
            updateDashboardData();
            showNotification('Данные обновлены', 'success');
        }, 1000);
    });
    
    // Экспорт данных
    document.getElementById('exportData').addEventListener('click', function() {
        showNotification('Экспорт данных начат...', 'info');
        setTimeout(() => {
            showNotification('Данные экспортированы в CSV', 'success');
        }, 2000);
    });
    
    // Динамическое обновление серверов
    setInterval(() => {
        updateServerStatus();
    }, 5000);
}

function initCharts() {
    // График активности
    const activityCtx = document.getElementById('activityChart').getContext('2d');
    const activityChart = new Chart(activityCtx, {
        type: 'line',
        data: {
            labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '00:00'],
            datasets: [{
                label: 'Активность',
                data: [30, 45, 60, 75, 65, 50, 40],
                borderColor: '#0ff0fc',
                backgroundColor: 'rgba(15, 240, 252, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#0ff0fc',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#b8b8ff'
                    }
                },
                y: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#b8b8ff'
                    }
                }
            }
        }
    });
    
    // График для лаборатории
    const labCtx = document.getElementById('labChart').getContext('2d');
    const labChart = new Chart(labCtx, {
        type: 'radar',
        data: {
            labels: ['Энергия', 'Стабильность', 'Частота', 'Когерентность', 'Температура'],
            datasets: [{
                label: 'Параметры',
                data: [85, 70, 90, 65, 80],
                backgroundColor: 'rgba(15, 240, 252, 0.2)',
                borderColor: '#0ff0fc',
                borderWidth: 2,
                pointBackgroundColor: '#0ff0fc',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                r: {
                    angleLines: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    pointLabels: {
                        color: '#b8b8ff'
                    },
                    ticks: {
                        color: '#b8b8ff',
                        backdropColor: 'transparent'
                    }
                }
            }
        }
    });
    
    // Обновление графиков
    setInterval(() => {
        const newData = activityChart.data.datasets[0].data.map(value => {
            const change = (Math.random() - 0.5) * 10;
            return Math.max(0, Math.min(100, value + change));
        });
        activityChart.data.datasets[0].data = newData;
        activityChart.update();
    }, 5000);
}

function updateDashboardData() {
    // Обновление статуса серверов
    document.querySelectorAll('.server-load').forEach(load => {
        const current = parseInt(load.textContent);
        const change = (Math.random() - 0.5) * 10;
        const newValue = Math.max(0, Math.min(100, current + change));
        load.textContent = Math.round(newValue) + '%';
        
        // Обновление индикатора
        const indicator = load.nextElementSibling;
        if (newValue > 70) {
            indicator.style.background = 'var(--quantum-warning)';
            indicator.style.boxShadow = '0 0 10px var(--quantum-warning)';
        } else if (newValue < 30) {
            indicator.style.background = 'var(--quantum-success)';
            indicator.style.boxShadow = '0 0 10px var(--quantum-success)';
        } else {
            indicator.style.background = 'var(--quantum-primary)';
            indicator.style.boxShadow = '0 0 10px var(--quantum-primary)';
        }
    });
    
    // Обновление ресурсов
    document.querySelectorAll('.resource-fill').forEach(fill => {
        const current = parseInt(fill.style.width);
        const change = (Math.random() - 0.5) * 5;
        const newValue = Math.max(0, Math.min(100, current + change));
        fill.style.width = newValue + '%';
        fill.nextElementSibling.textContent = Math.round(newValue) + '%';
    });
}

function updateServerStatus() {
    // Случайное изменение статуса сервера
    const servers = document.querySelectorAll('.server-item');
    servers.forEach(server => {
        if (Math.random() > 0.7) { // 30% шанс изменения
            const loadElement = server.querySelector('.server-load');
            const currentLoad = parseInt(loadElement.textContent);
            const change = (Math.random() - 0.5) * 20;
            const newLoad = Math.max(0, Math.min(100, currentLoad + change));
            
            loadElement.textContent = Math.round(newLoad) + '%';
            
            // Обновление статуса
            if (newLoad > 90 && !server.classList.contains('warning')) {
                server.classList.add('warning');
                server.classList.remove('online');
                showNotification(`Высокая нагрузка на ${server.querySelector('.server-name').textContent}`, 'warning');
            } else if (newLoad <= 90 && server.classList.contains('warning')) {
                server.classList.remove('warning');
                server.classList.add('online');
            }
        }
    });
}

// ===== ТЕРМИНАЛ =====
function initTerminal() {
    const input = document.getElementById('terminalInput');
    const output = document.getElementById('consoleOutput');
    const sendBtn = document.getElementById('sendCommand');
    const currentCommand = document.getElementById('currentCommand');
    
    // Команды терминала
    const commands = {
        help: () => `
ДОСТУПНЫЕ КОМАНДЫ:
• help - Показать это сообщение
• system [status|restart|update] - Управление системой
• network [scan|ping|traceroute] - Сетевые утилиты
• lab [start|stop|monitor] - Управление лабораторией
• clear - Очистить терминал
• neofetch - Информация о системе
• date - Текущая дата и время
• users - Активные пользователи
• history - История команд
• theme [light|dark] - Сменить тему
        `,
        
        system: (args) => {
            switch (args[0]) {
                case 'status':
                    return `
СИСТЕМНЫЙ СТАТУС:
• ОС: Quantum Nexus v2.4.1
• Ядро: Linux 6.4.0-quantum
• Архитектура: x86_64
• Пользователи: 1,247 активных
• Загрузка: CPU 42% | RAM 58% | NET 34%
• Время работы: 14д 7ч 32м
• Обновления: Доступно 3 обновления
                    `;
                case 'restart':
                    showNotification('Перезагрузка системы...', 'warning');
                    setTimeout(() => {
                        showNotification('Система перезагружена', 'success');
                    }, 3000);
                    return 'Инициирование перезагрузки системы...';
                case 'update':
                    return 'Проверка обновлений...\nНайдено 3 обновления\nЗапуск процесса обновления...';
                default:
                    return 'Использование: system [status|restart|update]';
            }
        },
        
        network: (args) => {
            switch (args[0]) {
                case 'scan':
                    return `
Сканирование сети...
Найдено устройств: 24
Активные узлы: 18
Серверы: 4
Маршрутизаторы: 2
Время сканирования: 2.4s
                    `;
                case 'ping':
                    return `
PING quantum-core (192.168.1.1):
Пакетов отправлено: 4, получено: 4, потеряно: 0
Среднее время: 12ms
                    `;
                case 'traceroute':
                    return `
Трассировка до 8.8.8.8:
1: router (1ms)
2: isp-gateway (5ms)
3: backbone-node (12ms)
...
                    `;
                default:
                    return 'Использование: network [scan|ping|traceroute]';
            }
        },
        
        lab: (args) => {
            switch (args[0]) {
                case 'start':
                    document.querySelector('#runExperiment').click();
                    return 'Запуск эксперимента...';
                case 'stop':
                    return 'Остановка эксперимента...';
                case 'monitor':
                    return 'Мониторинг лаборатории...\nТемпература: 298.7K\nСтабильность: 87.3%\nЭнергия: 65%';
                default:
                    return 'Использование: lab [start|stop|monitor]';
            }
        },
        
        clear: () => {
            output.innerHTML = '';
            return '';
        },
        
        neofetch: () => `
██████╗ ██╗   ██╗ █████╗ ███╗   ██╗████████╗██╗   ██╗███╗   ███╗
██╔══██╗██║   ██║██╔══██╗████╗  ██║╚══██╔══╝██║   ██║████╗ ████║
██████╔╝██║   ██║███████║██╔██╗ ██║   ██║   ██║   ██║██╔████╔██║
██╔═══╝ ██║   ██║██╔══██║██║╚██╗██║   ██║   ██║   ██║██║╚██╔╝██║
██║     ╚██████╔╝██║  ██║██║ ╚████║   ██║   ╚██████╔╝██║ ╚═╝ ██║
╚═╝      ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═══╝   ╚═╝    ╚═════╝ ╚═╝     ╚═╝

ОС: Quantum Nexus v2.4.1
Ядро: 6.4.0-quantum
Оболочка: zsh 5.9
Тема: Quantum Dark
Разрешение: ${window.innerWidth}x${window.innerHeight}
Процессор: Quantum Q-10000 @ 4.2GHz
Память: 42% / 64GB
        `,
        
        date: () => {
            const now = new Date();
            return now.toLocaleString('ru-RU', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
        },
        
        users: () => {
            const userCount = Math.floor(Math.random() * 500) + 1000;
            return `Активные пользователи: ${userCount}\nЗа последний час: ${Math.floor(userCount * 0.1)}`;
        },
        
        history: () => {
            return terminalHistory.slice(-10).join('\n');
        },
        
        theme: (args) => {
            if (args[0] === 'light') {
                document.body.classList.add('light-theme');
                return 'Тема изменена на светлую';
            } else if (args[0] === 'dark') {
                document.body.classList.remove('light-theme');
                return 'Тема изменена на тёмную';
            } else {
                return 'Использование: theme [light|dark]';
            }
        }
    };
    
    // Обработка ввода
    function processCommand(command) {
        const trimmed = command.trim();
        if (!trimmed) return;
        
        // Сохранение в историю
        terminalHistory.push(trimmed);
        terminalIndex = terminalHistory.length;
        
        // Разбор команды
        const parts = trimmed.split(' ');
        const cmd = parts[0].toLowerCase();
        const args = parts.slice(1);
        
        // Выполнение команды
        let outputText = '';
        if (commands[cmd]) {
            outputText = commands[cmd](args);
        } else {
            outputText = `Команда не найдена: ${cmd}\nВведите 'help' для списка команд`;
        }
        
        // Вывод результата
        addOutputLine(trimmed, outputText);
    }
    
    // Добавление строки вывода
    function addOutputLine(command, response) {
        const line = document.createElement('div');
        line.className = 'output-line system';
        line.innerHTML = `
            <span class="prompt">quantum@nexus:~$</span>
            <span class="command">${command}</span>
        `;
        
        output.appendChild(line);
        
        if (response) {
            const responseLine = document.createElement('div');
            responseLine.className = 'output-line response';
            responseLine.textContent = response;
            output.appendChild(responseLine);
        }
        
        // Прокрутка вниз
        output.scrollTop = output.scrollHeight;
    }
    
    // Обработчик отправки
    function sendCommand() {
        const command = input.value.trim();
        if (command) {
            processCommand(command);
            input.value = '';
            currentCommand.textContent = '';
        }
    }
    
    // События
    sendBtn.addEventListener('click', sendCommand);
    
    input.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendCommand();
        }
    });
    
    input.addEventListener('input', function() {
        currentCommand.textContent = this.value;
    });
    
    // История команд
    input.addEventListener('keydown', function(e) {
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (terminalHistory.length > 0) {
                terminalIndex = Math.max(0, terminalIndex - 1);
                this.value = terminalHistory[terminalIndex] || '';
                currentCommand.textContent = this.value;
            }
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (terminalHistory.length > 0) {
                terminalIndex = Math.min(terminalHistory.length, terminalIndex + 1);
                this.value = terminalHistory[terminalIndex] || '';
                currentCommand.textContent = this.value;
            }
        }
    });
    
    // Вкладки терминала
    document.querySelectorAll('.tab-btn').forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Обновление активных вкладок
            document.querySelectorAll('.tab-btn').forEach(t => {
                t.classList.remove('active');
            });
            this.classList.add('active');
            
            // Показ выбранной вкладки
            document.querySelectorAll('.terminal-console, .terminal-scripts').forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(tabId + 'Tab').classList.add('active');
        });
    });
}

// ===== ЛАБОРАТОРИЯ =====
function initLab() {
    // Слайдеры
    const sliders = ['energy', 'stability', 'frequency'];
    sliders.forEach(sliderId => {
        const slider = document.getElementById(sliderId + 'Slider');
        const value = document.getElementById(sliderId + 'Value');
        
        slider.addEventListener('input', function() {
            value.textContent = sliderId === 'frequency' ? 
                this.value + ' Гц' : this.value + '%';
            
            // Обновление визуализации
            updateLabVisualization();
        });
    });
    
    // Запуск эксперимента
    document.getElementById('runExperiment').addEventListener('click', function() {
        if (!isSystemActive) {
            showNotification('Сначала инициализируйте систему', 'warning');
            return;
        }
        
        this.classList.add('running');
        this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ВЫПОЛНЕНИЕ...';
        
        // Эффекты запуска
        createParticleExplosion(this);
        
        setTimeout(() => {
            this.classList.remove('running');
            this.innerHTML = '<i class="fas fa-play"></i> ЗАПУСТИТЬ';
            showNotification('Эксперимент завершён успешно', 'success');
            
            // Обновление данных
            updateLabData();
        }, 3000);
    });
    
    // Сброс лаборатории
    document.getElementById('resetLab').addEventListener('click', function() {
        sliders.forEach(sliderId => {
            const slider = document.getElementById(sliderId + 'Slider');
            const value = document.getElementById(sliderId + 'Value');
            
            const defaultValue = sliderId === 'frequency' ? 42 : 
                               sliderId === 'stability' ? 75 : 50;
            
            slider.value = defaultValue;
            value.textContent = sliderId === 'frequency' ? 
                defaultValue + ' Гц' : defaultValue + '%';
        });
        
        document.getElementById('quantumEntanglement').checked = false;
        document.getElementById('aiAssistance').checked = true;
        
        updateLabVisualization();
        showNotification('Лаборатория сброшена', 'info');
    });
    
    // Управление частицами
    document.getElementById('addParticle').addEventListener('click', function() {
        const field = document.getElementById('quantumField');
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.cssText = `
            --x: ${Math.random() * 80 + 10}%;
            --y: ${Math.random() * 80 + 10}%;
            --size: ${Math.random() * 1.5 + 0.5};
        `;
        field.appendChild(particle);
    });
    
    document.getElementById('createWave').addEventListener('click', function() {
        const field = document.getElementById('quantumField');
        const wave = document.createElement('div');
        wave.className = 'wave';
        wave.style.cssText = `--delay: ${Math.random() * 3}s`;
        field.appendChild(wave);
        
        setTimeout(() => {
            wave.remove();
        }, 3000);
    });
    
    document.getElementById('clearField').addEventListener('click', function() {
        document.querySelectorAll('#quantumField .particle, #quantumField .wave').forEach(el => {
            el.remove();
        });
    });
}

function updateLabVisualization() {
    // Обновление статуса системы
    const energy = parseInt(document.getElementById('energySlider').value);
    const stability = parseInt(document.getElementById('stabilitySlider').value);
    
    document.querySelectorAll('.status-item').forEach(item => {
        const type = item.classList[1];
        const icon = item.querySelector('i');
        
        switch (type) {
            case 'ready':
                icon.style.color = energy > 80 ? 'var(--quantum-warning)' :
                                 energy < 20 ? 'var(--quantum-danger)' :
                                 'var(--quantum-success)';
                break;
            case 'stable':
                icon.style.color = stability > 80 ? 'var(--quantum-success)' :
                                  stability < 40 ? 'var(--quantum-danger)' :
                                  'var(--quantum-warning)';
                break;
            case 'power':
                const power = (energy + stability) / 2;
                icon.style.color = power > 80 ? 'var(--quantum-primary)' :
                                  power < 40 ? 'var(--quantum-accent)' :
                                  'var(--quantum-info)';
                break;
        }
    });
}

function updateLabData() {
    // Обновление показаний
    document.querySelectorAll('.data-value').forEach((value, index) => {
        const current = parseFloat(value.textContent);
        const change = (Math.random() - 0.5) * 10;
        const newValue = Math.max(0, current + change);
        
        switch (index) {
            case 0: // Температура
                value.textContent = newValue.toFixed(1) + ' ';
                break;
            case 1: // Давление
                value.textContent = newValue.toFixed(3) + ' ';
                break;
            case 2: // Энтропия
                value.textContent = newValue.toFixed(3) + ' ';
                break;
            case 3: // Когерентность
                value.textContent = Math.min(100, newValue).toFixed(1) + '%';
                break;
        }
    });
    
    // Обновление лога
    const log = document.querySelector('.log-content');
    const now = new Date();
    const time = `[${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}]`;
    const entry = document.createElement('div');
    entry.className = 'log-item';
    entry.textContent = `${time} Эксперимент выполнен успешно`;
    log.appendChild(entry);
    
    // Ограничение количества записей
    while (log.children.length > 4) {
        log.removeChild(log.firstChild);
    }
}

// ===== СЕТЬ =====
function initNetwork() {
    // Автоматическое расположение
    document.getElementById('autoArrange').addEventListener('click', function() {
        showNotification('Оптимизация расположения узлов...', 'info');
        setTimeout(() => {
            showNotification('Расположение оптимизировано', 'success');
        }, 1500);
    });
    
    // Добавление узла
    document.getElementById('addNode').addEventListener('click', function() {
        const network = document.querySelector('.network-visualization');
        const nodeCount = document.querySelectorAll('.network-node').length - 1;
        
        if (nodeCount >= 8) {
            showNotification('Достигнут лимит узлов', 'warning');
            return;
        }
        
        const node = document.createElement('div');
        node.className = 'network-node';
        node.setAttribute('data-node', `node${nodeCount + 1}`);
        node.innerHTML = `
            <i class="fas fa-desktop"></i>
            <span>УЗЕЛ ${nodeCount + 1}</span>
        `;
        
        // Случайное положение
        const left = Math.random() * 70 + 15;
        const top = Math.random() * 70 + 15;
        node.style.left = `${left}%`;
        node.style.top = `${top}%`;
        
        network.appendChild(node);
        showNotification(`Добавлен новый узел: NODE-${nodeCount + 1}`, 'success');
    });
    
    // Сканирование сети
    document.getElementById('scanNetwork').addEventListener('click', function() {
        this.classList.add('scanning');
        this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> СКАНИРОВАНИЕ...';
        
        setTimeout(() => {
            this.classList.remove('scanning');
            this.innerHTML = '<i class="fas fa-search"></i> СКАНИРОВАТЬ';
            
            const devices = Math.floor(Math.random() * 10) + 20;
            const active = Math.floor(devices * 0.8);
            
            showNotification(`Найдено ${devices} устройств, ${active} активных`, 'success');
            
            // Обновление лога
            const log = document.querySelector('.log-container');
            const now = new Date();
            const time = `[${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}]`;
            const entry = document.createElement('div');
            entry.className = 'log-entry';
            entry.innerHTML = `
                <span class="log-time">${time}</span>
                <span class="log-message">Сканирование сети завершено: ${devices} устройств</span>
                <span class="log-status success">УСПЕХ</span>
            `;
            log.appendChild(entry);
            
            // Ограничение количества записей
            while (log.children.length > 10) {
                log.removeChild(log.firstChild);
            }
        }, 2000);
    });
    
    // Анимация соединений
    setInterval(() => {
        document.querySelectorAll('.network-connection').forEach(conn => {
            conn.style.animation = 'none';
            setTimeout(() => {
                conn.style.animation = 'pulse 2s infinite';
            }, 10);
        });
    }, 4000);
}

// ===== ЧАСЫ =====
function initClock() {
    function updateClock() {
        const now = new Date();
        const clock = document.getElementById('quantumClock');
        const serverTime = document.getElementById('serverTime');
        
        if (clock) {
            const time = now.toLocaleTimeString('ru-RU', { 
                hour12: false,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                fractionalSecondDigits: 3
            });
            
            const date = now.toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            }).toUpperCase();
            
            clock.querySelector('.time-display').textContent = time;
            clock.querySelector('.date-display').textContent = date;
        }
        
        if (serverTime) {
            serverTime.textContent = now.toUTCString().split(' ')[4] + ' UTC';
        }
    }
    
    updateClock();
    setInterval(updateClock, 100);
}

// ===== УВЕДОМЛЕНИЯ =====
function initNotifications() {
    // Системные уведомления
    setInterval(() => {
        if (Math.random() > 0.7 && isSystemActive) {
            const messages = [
                'Проверка безопасности выполнена',
                'Обновление данных завершено',
                'Резервное копирование запущено',
                'Оптимизация памяти выполнена',
                'Новый пользователь подключился'
            ];
            
            const types = ['info', 'success'];
            const message = messages[Math.floor(Math.random() * messages.length)];
            const type = types[Math.floor(Math.random() * types.length)];
            
            showNotification(message, type);
        }
    }, 30000);
}

function showNotification(message, type = 'info') {
    // Создание уведомления
    const notification = document.createElement('div');
    notification.className = `notification-item ${type}`;
    notification.innerHTML = `
        <div class="notification-icon">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
        </div>
        <div class="notification-content">
            <div class="notification-title">${getNotificationTitle(type)}</div>
            <div class="notification-text">${message}</div>
            <div class="notification-time">Только что</div>
        </div>
    `;
    
    // Добавление в центр уведомлений
    const center = document.querySelector('.notification-list');
    if (center) {
        center.insertBefore(notification, center.firstChild);
        
        // Ограничение количества
        while (center.children.length > 5) {
            center.removeChild(center.lastChild);
        }
    }
    
    // Всплывающее уведомление
    createToastNotification(message, type);
    
    // Сохранение в массив
    notifications.push({
        message,
        type,
        timestamp: new Date()
    });
}

function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'check-circle';
        case 'warning': return 'exclamation-triangle';
        case 'danger': return 'exclamation-circle';
        case 'info': return 'info-circle';
        default: return 'bell';
    }
}

function getNotificationTitle(type) {
    switch (type) {
        case 'success': return 'УСПЕХ';
        case 'warning': return 'ПРЕДУПРЕЖДЕНИЕ';
        case 'danger': return 'ОШИБКА';
        case 'info': return 'ИНФОРМАЦИЯ';
        default: return 'УВЕДОМЛЕНИЕ';
    }
}

function createToastNotification(message, type) {
    const toast = document.createElement('div');
    toast.className = `toast-notification ${type}`;
    toast.textContent = message;
    
    // Стилизация
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 15px 25px;
        border-radius: var(--border-radius);
        z-index: 10000;
        transform: translateX(150%);
        transition: transform 0.3s ease;
        max-width: 300px;
        box-shadow: var(--shadow-deep);
    `;
    
    document.body.appendChild(toast);
    
    // Анимация появления
    setTimeout(() => {
        toast.style.transform = 'translateX(0)';
    }, 10);
    
    // Автоматическое скрытие
    setTimeout(() => {
        toast.style.transform = 'translateX(150%)';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 5000);
    
    // Закрытие по клику
    toast.addEventListener('click', () => {
        toast.style.transform = 'translateX(150%)';
        setTimeout(() => {
            toast.remove();
        }, 300);
    });
}

function getNotificationColor(type) {
    switch (type) {
        case 'success': return 'var(--quantum-success)';
        case 'warning': return 'var(--quantum-warning)';
        case 'danger': return 'var(--quantum-danger)';
        case 'info': return 'var(--quantum-info)';
        default: return 'var(--quantum-primary)';
    }
}

// ===== МОДАЛЬНЫЕ ОКНА =====
function initModals() {
    // Инициализация системы
    document.getElementById('initiateSystem').addEventListener('click', function() {
        if (isSystemActive) {
            showNotification('Система уже активна', 'info');
            return;
        }
        
        this.classList.add('activating');
        this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> АКТИВАЦИЯ...';
        
        // Эффекты активации
        createActivationEffects();
        
        setTimeout(() => {
            isSystemActive = true;
            this.classList.remove('activating');
            this.innerHTML = '<i class="fas fa-check-circle"></i> СИСТЕМА АКТИВНА';
            this.disabled = true;
            
            showNotification('Квантовая система активирована', 'success');
            
            // Включение всех модулей
            enableAllModules();
        }, 3000);
    });
    
    // Демо-режим
    document.getElementById('demoMode').addEventListener('click', function() {
        showNotification('Запуск демо-режима...', 'info');
        
        // Активация всех эффектов
        activateDemoMode();
        
        setTimeout(() => {
            showNotification('Демо-режим активирован', 'success');
        }, 1000);
    });
    
    // Быстрый тур
    document.getElementById('quickTour').addEventListener('click', function() {
        startTour();
    });
    
    // Настройки
    document.querySelectorAll('.settings-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Обновление активных вкладок
            document.querySelectorAll('.settings-tab').forEach(t => {
                t.classList.remove('active');
            });
            this.classList.add('active');
            
            // Показ выбранной панели
            document.querySelectorAll('.settings-panel').forEach(panel => {
                panel.classList.remove('active');
            });
            document.getElementById(tabId + 'Tab').classList.add('active');
        });
    });
    
    // Закрытие модальных окон
    document.querySelectorAll('.modal-close, .modal-btn.secondary').forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.modal-overlay').classList.remove('active');
        });
    });
    
    // Открытие настроек
    document.querySelectorAll('[data-action="settings"]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.getElementById('settingsModal').classList.add('active');
        });
    });
}

// ===== ЭФФЕКТЫ =====
function createParticleExplosion(element) {
    const rect = element.getBoundingClientRect();
    const colors = ['#0ff0fc', '#6c63ff', '#ff2e63', '#00ff9d'];
    
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: fixed;
            width: 8px;
            height: 8px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            border-radius: 50%;
            pointer-events: none;
            z-index: 1000;
            left: ${rect.left + rect.width / 2}px;
            top: ${rect.top + rect.height / 2}px;
        `;
        
        document.body.appendChild(particle);
        
        const angle = Math.random() * Math.PI * 2;
        const speed = 3 + Math.random() * 4;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        
        let x = 0;
        let y = 0;
        let opacity = 1;
        
        function animate() {
            x += vx;
            y += vy;
            opacity -= 0.03;
            
            particle.style.transform = `translate(${x}px, ${y}px)`;
            particle.style.opacity = opacity;
            
            if (opacity > 0) {
                requestAnimationFrame(animate);
            } else {
                particle.remove();
            }
        }
        
        animate();
    }
}

function createActivationEffects() {
    // Анимация голограммы
    const hologram = document.querySelector('.hologram-sphere');
    if (hologram) {
        hologram.style.animation = 'sphereRotate 5s linear infinite, glow 2s infinite alternate';
    }
    
    // Анимация узлов данных
    document.querySelectorAll('.data-node').forEach((node, index) => {
        node.style.animation = `nodeFloat 1s ease-in-out infinite`;
        node.style.animationDelay = `${index * 0.2}s`;
    });
    
    // Активация карточек доступа
    document.querySelectorAll('.access-card').forEach((card, index) => {
        setTimeout(() => {
            card.classList.add('activated');
            setTimeout(() => {
                card.classList.remove('activated');
            }, 1000);
        }, index * 300);
    });
}

function activateDemoMode() {
    // Включение всех интерактивных элементов
    document.querySelectorAll('.portal-btn, .dashboard-btn, .tool-btn, .lab-btn, .action-btn').forEach(btn => {
        btn.classList.add('demo-active');
        setTimeout(() => {
            btn.classList.remove('demo-active');
        }, 1000);
    });
    
    // Активация всех виджетов
    document.querySelectorAll('.widget').forEach((widget, index) => {
        setTimeout(() => {
            widget.classList.add('demo-highlight');
            setTimeout(() => {
                widget.classList.remove('demo-highlight');
            }, 500);
        }, index * 200);
    });
    
    // Случайные уведомления
    const demoMessages = [
        'Демо-режим активирован',
        'Все модули включены',
        'ИИ ассистент активен',
        'Сеть оптимизирована',
        'Лаборатория готова'
    ];
    
    demoMessages.forEach((msg, index) => {
        setTimeout(() => {
            showNotification(msg, ['info', 'success'][Math.floor(Math.random() * 2)]);
        }, index * 1000);
    });
}

function startTour() {
    let step = 0;
    const steps = [
        { element: '.portal-hero', text: 'Добро пожаловать в Quantum Nexus!', position: 'bottom' },
        { element: '.quick-access', text: 'Быстрый доступ ко всем модулям', position: 'top' },
        { element: '.dashboard-header', text: 'Панель управления системой', position: 'bottom' },
        { element: '.network-visualization', text: '3D визуализация сети', position: 'left' },
        { element: '.lab-visualization', text: 'Квантовая лаборатория', position: 'right' },
        { element: '.terminal-console', text: 'Интерактивный терминал', position: 'top' }
    ];
    
    function nextStep() {
        if (step >= steps.length) {
            document.querySelector('.tour-overlay')?.remove();
            showNotification('Экскурсия завершена', 'success');
            return;
        }
        
        const current = steps[step];
        const element = document.querySelector(current.element);
        
        if (element) {
            showTourStep(element, current.text, current.position);
        }
        
        step++;
    }
    
    function showTourStep(element, text, position) {
        // Удаление предыдущего шага
        document.querySelector('.tour-overlay')?.remove();
        
        // Создание оверлея
        const overlay = document.createElement('div');
        overlay.className = 'tour-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.7);
            z-index: 9999;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            backdrop-filter: blur(5px);
        `;
        
        // Подсветка элемента
        const rect = element.getBoundingClientRect();
        const highlight = document.createElement('div');
        highlight.className = 'tour-highlight';
        highlight.style.cssText = `
            position: absolute;
            left: ${rect.left}px;
            top: ${rect.top}px;
            width: ${rect.width}px;
            height: ${rect.height}px;
            border: 3px solid var(--quantum-primary);
            border-radius: 10px;
            box-shadow: 0 0 30px var(--quantum-primary);
            pointer-events: none;
            animation: pulse 2s infinite;
        `;
        
        // Текст подсказки
        const tooltip = document.createElement('div');
        tooltip.className = 'tour-tooltip';
        tooltip.style.cssText = `
            position: absolute;
            ${getPositionStyles(position, rect)};
            background: var(--gradient-dark);
            border: 2px solid var(--quantum-primary);
            border-radius: var(--border-radius);
            padding: 20px;
            max-width: 300px;
            color: var(--text-primary);
            z-index: 10000;
            box-shadow: var(--shadow-deep);
        `;
        
        tooltip.innerHTML = `
            <div style="margin-bottom: 10px; font-weight: 600;">${text}</div>
            <div style="display: flex; justify-content: space-between; margin-top: 15px;">
                <button class="tour-skip" style="
                    background: transparent;
                    border: 1px solid var(--border-color);
                    color: var(--text-secondary);
                    padding: 8px 20px;
                    border-radius: var(--border-radius);
                    cursor: pointer;
                ">Пропустить</button>
                <button class="tour-next" style="
                    background: var(--gradient-main);
                    border: none;
                    color: var(--bg-primary);
                    padding: 8px 20px;
                    border-radius: var(--border-radius);
                    cursor: pointer;
                    font-weight: 600;
                ">Далее</button>
            </div>
        `;
        
        overlay.appendChild(highlight);
        overlay.appendChild(tooltip);
        document.body.appendChild(overlay);
        
        // События кнопок
        tooltip.querySelector('.tour-skip').addEventListener('click', () => {
            overlay.remove();
        });
        
        tooltip.querySelector('.tour-next').addEventListener('click', nextStep);
        
        // Автоматическое продолжение через 10 секунд
        setTimeout(() => {
            if (document.body.contains(overlay)) {
                nextStep();
            }
        }, 10000);
    }
    
    function getPositionStyles(position, rect) {
        switch (position) {
            case 'top':
                return `
                    top: ${rect.top - 10}px;
                    left: ${rect.left + rect.width / 2}px;
                    transform: translate(-50%, -100%);
                `;
            case 'bottom':
                return `
                    top: ${rect.bottom + 10}px;
                    left: ${rect.left + rect.width / 2}px;
                    transform: translate(-50%, 0);
                `;
            case 'left':
                return `
                    top: ${rect.top + rect.height / 2}px;
                    left: ${rect.left - 10}px;
                    transform: translate(-100%, -50%);
                `;
            case 'right':
                return `
                    top: ${rect.top + rect.height / 2}px;
                    left: ${rect.right + 10}px;
                    transform: translate(0, -50%);
                `;
            default:
                return `
                    top: ${rect.bottom + 10}px;
                    left: ${rect.left}px;
                `;
        }
    }
    
    nextStep();
}

function enableAllModules() {
    // Активация всех карточек доступа
    document.querySelectorAll('.access-card').forEach(card => {
        const status = card.querySelector('.access-status');
        if (status) {
            status.textContent = 'ОНЛАЙН';
            status.className = 'access-status active';
        }
    });
    
    // Активация виджетов
    document.querySelectorAll('.widget').forEach(widget => {
        widget.classList.add('active');
    });
    
    // Активация лаборатории
    document.querySelectorAll('.lab-btn').forEach(btn => {
        btn.disabled = false;
    });
    
    // Обновление статуса ИИ
    const aiStatus = document.querySelector('.ai-status');
    if (aiStatus) {
        aiStatus.classList.add('online');
        aiStatus.querySelector('.ai-desc').textContent = 'Активен';
    }
}

// ===== СИСТЕМНЫЕ ФУНКЦИИ =====
function startSystem() {
    // Запуск системных процессов
    setInterval(() => {
        if (isSystemActive) {
            // Обновление системных показателей
            updateSystemMetrics();
        }
    }, 5000);
    
    // Инициализация всех модулей
    showNotification('Добро пожаловать в Quantum Nexus!', 'info');
}

function updateSystemMetrics() {
    // Обновление CPU
    const cpuBar = document.querySelector('.cpu-fill');
    if (cpuBar) {
        const current = parseInt(cpuBar.style.width);
        const change = (Math.random() - 0.5) * 5;
        const newValue = Math.max(0, Math.min(100, current + change));
        cpuBar.style.width = newValue + '%';
        cpuBar.parentElement.nextElementSibling.textContent = Math.round(newValue) + '%';
    }
    
    // Обновление статистики
    document.querySelectorAll('.stat-value').forEach(stat => {
        const type = stat.parentElement.parentElement.getAttribute('data-stat');
        let current = parseFloat(stat.textContent.replace(/[^\d.]/g, ''));
        
        switch (type) {
            case 'users':
                current += (Math.random() - 0.5) * 10;
                stat.textContent = Math.round(Math.max(1000, current)).toLocaleString() + '';
                break;
            case 'data':
                current += Math.random() * 0.1;
                stat.textContent = current.toFixed(1) + 'T';
                break;
            case 'uptime':
                // Аптайм должен быть около 99.9%
                stat.textContent = '99.' + Math.floor(Math.random() * 10) + '%';
                break;
        }
    });
}

// ===== ОБРАБОТЧИКИ СОБЫТИЙ =====
function initEvents() {
    // Глобальные обработчики
    window.addEventListener('keydown', (e) => {
        // Ctrl + S для сохранения
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            showNotification('Сохранение конфигурации...', 'info');
        }
        
        // Ctrl + Q для выхода
        if (e.ctrlKey && e.key === 'q') {
            e.preventDefault();
            if (confirm('Завершить работу системы?')) {
                showNotification('Завершение работы...', 'warning');
                setTimeout(() => {
                    document.body.innerHTML = `
                        <div style="
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            height: 100vh;
                            background: var(--bg-primary);
                            color: var(--quantum-primary);
                            font-family: 'Orbitron', sans-serif;
                            font-size: 2rem;
                        ">
                            <div style="text-align: center;">
                                <div style="margin-bottom: 20px;">SYSTEM SHUTDOWN</div>
                                <div style="font-size: 1rem; color: var(--text-muted);">
                                    Quantum Nexus v2.4.1
                                </div>
                            </div>
                        </div>
                    `;
                }, 1000);
            }
        }
    });
    
    // Загрузка файлов перетаскиванием
    document.addEventListener('dragover', (e) => {
        e.preventDefault();
        document.body.classList.add('drag-over');
    });
    
    document.addEventListener('dragleave', (e) => {
        if (!e.relatedTarget) {
            document.body.classList.remove('drag-over');
        }
    });
    
    document.addEventListener('drop', (e) => {
        e.preventDefault();
        document.body.classList.remove('drag-over');
        showNotification('Файл получен', 'info');
    });
    
    // События прокрутки для параллакса
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        const speed = 0.5;
        
        // Параллакс для фоновых элементов
        document.querySelectorAll('.floating-elements > *').forEach((el, index) => {
            const yPos = -(currentScroll * speed * (index + 1) / 10);
            el.style.transform = `translateY(${yPos}px)`;
        });
        
        // Эффект появления элементов при прокрутке
        document.querySelectorAll('.widget, .access-card, .network-node').forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.8) {
                el.classList.add('visible');
            }
        });
        
        lastScroll = currentScroll;
    });
    
    // Адаптивность
    window.addEventListener('resize', () => {
        // Пересчет размеров для адаптивных элементов
        document.querySelectorAll('.network-node').forEach(node => {
            if (window.innerWidth < 768) {
                node.style.transform = 'scale(0.8)';
            } else {
                node.style.transform = 'scale(1)';
            }
        });
    });
}

// ===== СЛУЖЕБНЫЕ ФУНКЦИИ =====
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ===== ЭКСПОРТ В ГЛОБАЛЬНУЮ ОБЛАСТЬ =====
window.QuantumNexus = {
    showNotification,
    activateDemoMode,
    startTour,
    updateSystemMetrics,
    getSystemStatus: () => ({ isSystemActive, currentSection })
};

// ===== ЗАПУСК СИСТЕМЫ =====
console.log('%c⚛️ Quantum Nexus v2.4.1', 'color: #0ff0fc; font-size: 24px; font-weight: bold;');
console.log('%c🚀 Система инициализирована', 'color: #6c63ff; font-size: 14px;');
console.log('%c💡 Используйте Ctrl+S для сохранения, Ctrl+Q для выхода', 'color: #00ff9d; font-size: 12px;');
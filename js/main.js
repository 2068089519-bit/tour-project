(function() {
    'use strict';

    const storage = {
        users: JSON.parse(localStorage.getItem('tour_users') || '[]'),
        currentUser: JSON.parse(localStorage.getItem('tour_current_user') || 'null'),
        
        save() {
            localStorage.setItem('tour_users', JSON.stringify(this.users));
            localStorage.setItem('tour_current_user', JSON.stringify(this.currentUser));
        },
        
        register(username, password, email) {
            if (this.users.find(u => u.username === username)) {
                return { success: false, message: '用户名已存在' };
            }
            if (this.users.find(u => u.email === email)) {
                return { success: false, message: '邮箱已被注册' };
            }
            const user = {
                id: Date.now(),
                username,
                password,
                email,
                createdAt: new Date().toISOString()
            };
            this.users.push(user);
            this.save();
            return { success: true, message: '注册成功', user };
        },
        
        login(username, password) {
            const user = this.users.find(u => u.username === username && u.password === password);
            if (user) {
                this.currentUser = { id: user.id, username: user.username, email: user.email };
                this.save();
                return { success: true, message: '登录成功', user: this.currentUser };
            }
            return { success: false, message: '用户名或密码错误' };
        },
        
        logout() {
            this.currentUser = null;
            this.save();
        },
        
        isLoggedIn() {
            return this.currentUser !== null;
        },
        
        getCurrentUser() {
            return this.currentUser;
        }
    };

    function initAuthButtons() {
        const loginBtn = document.getElementById('login-btn');
        const registerBtn = document.getElementById('register-btn');
        const userInfo = document.getElementById('user-info');
        const usernameSpan = document.getElementById('username');
        const logoutBtn = document.getElementById('logout-btn');

        function updateAuthUI() {
            if (storage.isLoggedIn()) {
                const user = storage.getCurrentUser();
                if (loginBtn) loginBtn.style.display = 'none';
                if (registerBtn) registerBtn.style.display = 'none';
                if (userInfo) userInfo.style.display = 'flex';
                if (usernameSpan) usernameSpan.textContent = user.username;
            } else {
                if (loginBtn) loginBtn.style.display = 'block';
                if (registerBtn) registerBtn.style.display = 'block';
                if (userInfo) userInfo.style.display = 'none';
            }
        }

        updateAuthUI();

        if (loginBtn) {
            loginBtn.addEventListener('click', function() {
                openModal('login');
            });
        }

        if (registerBtn) {
            registerBtn.addEventListener('click', function() {
                openModal('register');
            });
        }

        if (logoutBtn) {
            logoutBtn.addEventListener('click', function() {
                storage.logout();
                updateAuthUI();
                showToast('已退出登录', 'success');
            });
        }
    }

    function openModal(type) {
        const existingModal = document.querySelector('.auth-modal');
        if (existingModal) existingModal.remove();

        const modal = document.createElement('div');
        modal.className = 'auth-modal';
        
        if (type === 'login') {
            modal.innerHTML = `
                <div class="modal-overlay" id="modal-overlay"></div>
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>用户登录</h2>
                        <button class="modal-close" id="modal-close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="login-form">
                            <div class="form-group">
                                <label for="login-username">用户名</label>
                                <input type="text" id="login-username" name="username" placeholder="请输入用户名" required>
                            </div>
                            <div class="form-group">
                                <label for="login-password">密码</label>
                                <input type="password" id="login-password" name="password" placeholder="请输入密码" required>
                            </div>
                            <div class="form-error" id="login-error"></div>
                            <button type="submit" class="submit-btn">登录</button>
                        </form>
                        <div class="modal-footer">
                            <p>还没有账号？<a href="#" id="switch-to-register">立即注册</a></p>
                        </div>
                    </div>
                </div>
            `;
        } else {
            modal.innerHTML = `
                <div class="modal-overlay" id="modal-overlay"></div>
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>用户注册</h2>
                        <button class="modal-close" id="modal-close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="register-form">
                            <div class="form-group">
                                <label for="register-username">用户名</label>
                                <input type="text" id="register-username" name="username" placeholder="请输入用户名（4-20个字符）" required>
                            </div>
                            <div class="form-group">
                                <label for="register-email">邮箱</label>
                                <input type="email" id="register-email" name="email" placeholder="请输入邮箱地址" required>
                            </div>
                            <div class="form-group">
                                <label for="register-password">密码</label>
                                <input type="password" id="register-password" name="password" placeholder="请输入密码（6-20个字符）" required>
                            </div>
                            <div class="form-group">
                                <label for="register-confirm">确认密码</label>
                                <input type="password" id="register-confirm" name="confirm" placeholder="请再次输入密码" required>
                            </div>
                            <div class="form-error" id="register-error"></div>
                            <button type="submit" class="submit-btn">注册</button>
                        </form>
                        <div class="modal-footer">
                            <p>已有账号？<a href="#" id="switch-to-login">立即登录</a></p>
                        </div>
                    </div>
                </div>
            `;
        }

        document.body.appendChild(modal);
        document.body.style.overflow = 'hidden';

        const overlay = document.getElementById('modal-overlay');
        const closeBtn = document.getElementById('modal-close');

        function closeModal() {
            modal.remove();
            document.body.style.overflow = '';
        }

        overlay.addEventListener('click', closeModal);
        closeBtn.addEventListener('click', closeModal);

        const switchToRegister = document.getElementById('switch-to-register');
        const switchToLogin = document.getElementById('switch-to-login');

        if (switchToRegister) {
            switchToRegister.addEventListener('click', function(e) {
                e.preventDefault();
                closeModal();
                openModal('register');
            });
        }

        if (switchToLogin) {
            switchToLogin.addEventListener('click', function(e) {
                e.preventDefault();
                closeModal();
                openModal('login');
            });
        }

        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');

        if (loginForm) {
            loginForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const username = document.getElementById('login-username').value.trim();
                const password = document.getElementById('login-password').value;
                const errorEl = document.getElementById('login-error');

                const result = storage.login(username, password);
                if (result.success) {
                    closeModal();
                    initAuthButtons();
                    showToast('登录成功，欢迎回来！', 'success');
                } else {
                    errorEl.textContent = result.message;
                    errorEl.style.display = 'block';
                }
            });
        }

        if (registerForm) {
            registerForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const username = document.getElementById('register-username').value.trim();
                const email = document.getElementById('register-email').value.trim();
                const password = document.getElementById('register-password').value;
                const confirm = document.getElementById('register-confirm').value;
                const errorEl = document.getElementById('register-error');

                if (username.length < 4 || username.length > 20) {
                    errorEl.textContent = '用户名需要4-20个字符';
                    errorEl.style.display = 'block';
                    return;
                }

                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(email)) {
                    errorEl.textContent = '请输入有效的邮箱地址';
                    errorEl.style.display = 'block';
                    return;
                }

                if (password.length < 6 || password.length > 20) {
                    errorEl.textContent = '密码需要6-20个字符';
                    errorEl.style.display = 'block';
                    return;
                }

                if (password !== confirm) {
                    errorEl.textContent = '两次输入的密码不一致';
                    errorEl.style.display = 'block';
                    return;
                }

                const result = storage.register(username, password, email);
                if (result.success) {
                    closeModal();
                    storage.login(username, password);
                    initAuthButtons();
                    showToast('注册成功，已自动登录！', 'success');
                } else {
                    errorEl.textContent = result.message;
                    errorEl.style.display = 'block';
                }
            });
        }
    }

    function showToast(message, type = 'info') {
        const existingToast = document.querySelector('.toast');
        if (existingToast) existingToast.remove();

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => toast.classList.add('show'), 10);

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    function initFlightTypeToggle() {
        const typeSpan = document.querySelector('.ticket form .type span');
        if (!typeSpan) return;

        const单程 = typeSpan.querySelector('strong');
        const往返 = typeSpan.childNodes[typeSpan.childNodes.length - 1];

        if (!单程 || !往返) return;

        let is单程 = true;

        单程.addEventListener('click', function() {
            is单程 = true;
            单程.style.background = '#458b00';
            单程.style.color = '#fff';
        });

        往返.addEventListener('click', function() {
            is单程 = false;
            单程.style.background = '#eee';
            单程.style.color = '#666';
        });
    }

    function initSearchFunction() {
        const searchInput = document.querySelector('.search .input');
        const searchButton = document.querySelector('.search .button');
        const tourPackages = document.querySelectorAll('.tour-package');
        const tourSection = document.querySelector('.tour');

        let noResultMessage = null;

        function showNoResultMessage(query) {
            if (noResultMessage) {
                noResultMessage.remove();
            }
            noResultMessage = document.createElement('div');
            noResultMessage.className = 'search-no-result';
            noResultMessage.innerHTML = `
                <div class="no-result-icon">
                    <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="30" cy="30" r="25" stroke="#64748b" stroke-width="2" fill="none" opacity="0.5"/>
                        <circle cx="30" cy="30" r="18" stroke="#64748b" stroke-width="1.5" fill="none" opacity="0.3"/>
                        <path d="M40 40 L52 52" stroke="#64748b" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
                        <circle cx="30" cy="30" r="8" fill="#64748b" opacity="0.2"/>
                    </svg>
                </div>
                <h3>未找到相关旅游套餐</h3>
                <p>没有找到与 "<span class="highlight">${query}</span>" 相关的旅游套餐</p>
                <p class="suggestion">试试搜索：三亚、日本、欧洲、云南、海岛</p>
            `;
            tourSection.appendChild(noResultMessage);
        }

        function hideNoResultMessage() {
            if (noResultMessage) {
                noResultMessage.remove();
                noResultMessage = null;
            }
        }

        function performSearch(query) {
            if (!query) {
                tourPackages.forEach(pkg => {
                    pkg.style.display = 'block';
                    pkg.style.animation = 'fadeIn 0.5s ease';
                });
                hideNoResultMessage();
                return;
            }

            const lowerQuery = query.toLowerCase();
            let foundResults = false;

            tourPackages.forEach(pkg => {
                const keywords = pkg.dataset.keywords || '';
                const title = pkg.querySelector('.title')?.textContent || '';
                const desc = pkg.querySelector('.desc')?.textContent || '';

                const searchText = (keywords + ' ' + title + ' ' + desc).toLowerCase();
                
                if (searchText.includes(lowerQuery)) {
                    pkg.style.display = 'block';
                    pkg.style.animation = 'fadeIn 0.5s ease';
                    foundResults = true;
                } else {
                    pkg.style.display = 'none';
                }
            });

            if (foundResults) {
                hideNoResultMessage();
                showToast(`找到 ${document.querySelectorAll('.tour-package[style*="display: block"]').length} 个相关套餐`, 'success');
            } else {
                showNoResultMessage(query);
                showToast('未找到相关旅游套餐', 'warning');
            }
        }

        if (searchInput && searchButton) {
            searchButton.addEventListener('click', function() {
                const query = searchInput.value.trim();
                if (query) {
                    performSearch(query);
                } else {
                    showToast('请输入搜索内容', 'warning');
                    performSearch('');
                }
            });

            searchInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    searchButton.click();
                }
            });

            searchInput.addEventListener('input', function() {
                const query = this.value.trim();
                if (!query) {
                    performSearch('');
                }
            });
        }
    }

    function initCarousel() {
        const slides = document.querySelectorAll('.carousel-slide');
        const dots = document.querySelectorAll('.carousel-dot');
        const prevBtn = document.querySelector('.carousel-prev');
        const nextBtn = document.querySelector('.carousel-next');
        
        let currentIndex = 0;
        const totalSlides = slides.length;
        const autoPlayInterval = 3000;
        let autoPlayTimer = null;

        function goToSlide(index) {
            if (index < 0) {
                index = totalSlides - 1;
            } else if (index >= totalSlides) {
                index = 0;
            }

            slides.forEach((slide, i) => {
                slide.classList.remove('active');
                if (i === index) {
                    slide.classList.add('active');
                }
            });

            dots.forEach((dot, i) => {
                dot.classList.remove('active');
                if (i === index) {
                    dot.classList.add('active');
                }
            });

            currentIndex = index;
        }

        function nextSlide() {
            goToSlide(currentIndex + 1);
        }

        function prevSlide() {
            goToSlide(currentIndex - 1);
        }

        function startAutoPlay() {
            autoPlayTimer = setInterval(nextSlide, autoPlayInterval);
        }

        function stopAutoPlay() {
            if (autoPlayTimer) {
                clearInterval(autoPlayTimer);
                autoPlayTimer = null;
            }
        }

        function resetAutoPlay() {
            stopAutoPlay();
            startAutoPlay();
        }

        if (slides.length > 0) {
            goToSlide(0);
            startAutoPlay();

            if (prevBtn) {
                prevBtn.addEventListener('click', function() {
                    prevSlide();
                    resetAutoPlay();
                });
            }

            if (nextBtn) {
                nextBtn.addEventListener('click', function() {
                    nextSlide();
                    resetAutoPlay();
                });
            }

            dots.forEach((dot, index) => {
                dot.addEventListener('click', function() {
                    goToSlide(index);
                    resetAutoPlay();
                });
            });

            const carousel = document.querySelector('.carousel');
            if (carousel) {
                carousel.addEventListener('mouseenter', stopAutoPlay);
                carousel.addEventListener('mouseleave', startAutoPlay);
            }
        }
    }

    function initInformationFilters() {
        const infosLeft = document.querySelector('.infos_left');
        const infosRight = document.querySelector('.infos_right');
        const tourFigures = document.querySelectorAll('.tour');
        
        if (!infosLeft || !infosRight || tourFigures.length === 0) return;

        let currentCategory = 'limited';
        let currentSort = 'recommend';

        function parsePrice(priceStr) {
            const match = priceStr.match(/[\d,]+/);
            if (match) {
                return parseInt(match[0].replace(/,/g, ''), 10);
            }
            return 0;
        }

        function parseDiscount(discountStr) {
            const match = discountStr.match(/[\d.]+/);
            if (match) {
                return parseFloat(match[0]);
            }
            return 10;
        }

        function prepareTourData() {
            tourFigures.forEach((figure, index) => {
                const priceEl = figure.querySelector('.buy .price strong');
                const discEl = figure.querySelector('.disc span');
                
                const price = priceEl ? parsePrice(priceEl.textContent) : 0;
                const discount = discEl ? parseDiscount(discEl.textContent) : 10;
                
                figure.dataset.price = price;
                figure.dataset.discount = discount;
                figure.dataset.index = index;
                
                figure.dataset.category = 'all';
                if (discount < 7) {
                    figure.dataset.category = 'hot';
                }
                if (discount < 5) {
                    figure.dataset.category = 'limited';
                }
            });
        }

        function filterAndSortTours() {
            let filteredTours = Array.from(tourFigures);
            
            if (currentCategory === 'limited') {
                filteredTours = filteredTours.filter(f => f.dataset.category === 'limited' || f.dataset.category === 'hot');
            } else if (currentCategory === 'hot') {
                filteredTours = filteredTours.filter(f => f.dataset.category === 'hot' || f.dataset.category === 'all');
            }
            
            if (currentSort === 'discount') {
                filteredTours.sort((a, b) => parseFloat(a.dataset.discount) - parseFloat(b.dataset.discount));
            } else if (currentSort === 'price') {
                filteredTours.sort((a, b) => parseInt(a.dataset.price) - parseInt(b.dataset.price));
            } else {
                filteredTours.sort((a, b) => parseInt(a.dataset.index) - parseInt(b.dataset.index));
            }
            
            const parent = tourFigures[0].parentNode;
            filteredTours.forEach(figure => {
                parent.appendChild(figure);
                figure.style.display = 'block';
            });
            
            if (filteredTours.length === 0) {
                showToast('暂无符合条件的旅游套餐', 'info');
            } else {
                showToast(`已筛选 ${filteredTours.length} 个旅游套餐`, 'success');
            }
        }

        function updateLeftButtons(activeIndex) {
            const leftLinks = infosLeft.querySelectorAll('a');
            leftLinks.forEach((link, index) => {
                if (index === activeIndex) {
                    link.parentNode.style.background = '#fff';
                    link.parentNode.style.borderTop = '2px solid #458b00';
                    link.style.color = '#458b00';
                } else {
                    link.parentNode.style.background = '#eee';
                    link.parentNode.style.borderTop = 'none';
                    link.style.color = '#666';
                }
            });
        }

        function updateRightButtons(activeClass) {
            const rightLinks = infosRight.querySelectorAll('a');
            rightLinks.forEach(link => {
                if (link.classList.contains(activeClass)) {
                    link.classList.add('selected');
                } else {
                    link.classList.remove('selected');
                }
            });
        }

        const leftLinks = infosLeft.querySelectorAll('a');
        leftLinks.forEach((link, index) => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                if (index === 0) {
                    currentCategory = 'limited';
                } else {
                    currentCategory = 'hot';
                }
                updateLeftButtons(index);
                filterAndSortTours();
            });
        });

        const rightLinks = infosRight.querySelectorAll('a');
        rightLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const text = link.textContent.trim();
                if (text === '推荐') {
                    currentSort = 'recommend';
                } else if (text === '折扣') {
                    currentSort = 'discount';
                } else if (text === '价格') {
                    currentSort = 'price';
                }
                
                rightLinks.forEach(l => l.classList.remove('selected'));
                link.classList.add('selected');
                filterAndSortTours();
            });
        });

        prepareTourData();
    }

    function initTicketBooking() {
        const ticketForms = document.querySelectorAll('.ticket form');
        const reserveButtons = document.querySelectorAll('.reserve');
        const ticketMoreLinks = document.querySelectorAll('.ticket_more');
        const typeToggles = document.querySelectorAll('.ticket form .type');

        typeToggles.forEach(toggle => {
            const strong = toggle.querySelector('strong');
            const span = toggle.querySelector('span');
            if (!strong || !span) return;

            const originalHTML = span.innerHTML;
            let isOneWay = true;

            function updateToggleUI() {
                if (isOneWay) {
                    strong.textContent = '单程';
                    strong.style.background = 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)';
                    strong.style.color = '#fff';
                } else {
                    strong.textContent = '往返';
                    strong.style.background = 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)';
                    strong.style.color = '#fff';
                }
            }

            strong.addEventListener('click', function() {
                isOneWay = !isOneWay;
                updateToggleUI();
                showToast(isOneWay ? '已切换为单程' : '已切换为往返', 'info');
            });
        });

        ticketForms.forEach(form => {
            const submitBtn = form.querySelector('.submit');
            if (!submitBtn) return;

            submitBtn.addEventListener('click', function() {
                const inputs = form.querySelectorAll('input');
                let allFilled = true;
                let query = '';

                inputs.forEach((input, index) => {
                    const value = input.value.trim();
                    if (index < 3 && !value) {
                        allFilled = false;
                    }
                    if (value) {
                        query += value + ' ';
                    }
                });

                if (!allFilled) {
                    showToast('请填写出发地、目的地和日期', 'warning');
                    return;
                }

                showToast(`正在查询: ${query.trim()}`, 'info');
                
                setTimeout(() => {
                    showToast('查询成功！已为您找到合适的班次', 'success');
                }, 800);
            });

            inputs.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    submitBtn.click();
                }
            });
        });

        reserveButtons.forEach(btn => {
            if (btn.textContent === '已满' || btn.style.cursor === 'not-allowed') {
                btn.addEventListener('click', function(e) {
                    e.preventDefault();
                    showToast('该班次已满，请选择其他班次', 'warning');
                });
            } else {
                btn.addEventListener('click', function(e) {
                    e.preventDefault();
                    
                    if (!storage.isLoggedIn()) {
                        showToast('请先登录后再预订', 'warning');
                        setTimeout(() => {
                            openModal('login');
                        }, 1000);
                        return;
                    }

                    const row = btn.closest('tr');
                    let details = '';
                    
                    const cells = row.querySelectorAll('td');
                    if (cells.length > 0) {
                        details = Array.from(cells).slice(0, -1).map(cell => cell.textContent.trim()).join(' | ');
                    }

                    showToast(`预订成功！\n${details}\n订单已发送至您的邮箱`, 'success');
                });
            }
        });

        ticketMoreLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                showToast('正在加载更多班次...', 'info');
                
                setTimeout(() => {
                    showToast('已加载全部班次', 'success');
                }, 1000);
            });
        });

        const hotCityLinks = document.querySelectorAll('.list_news ul li a');
        hotCityLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const cityName = this.textContent.trim();
                
                const fromInput = document.querySelector('.ticket form input[placeholder*="车站"], .ticket form input[placeholder*="城市"]');
                if (fromInput && cityName !== '热门路线：' && cityName !== '热门城市：') {
                    fromInput.value = cityName;
                    showToast(`已选择城市: ${cityName}`, 'info');
                }
            });
        });
    }

    document.addEventListener('DOMContentLoaded', function() {
        initAuthButtons();
        initFlightTypeToggle();
        initSearchFunction();
        initCarousel();
        initInformationFilters();
        initTicketBooking();
    });

    window.TourApp = {
        storage,
        openModal,
        showToast
    };
})();

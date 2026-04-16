// group.js - Premium SkillSwap Hub Skill Circles Page
// Handles circle creation, filtering, sidebar, and UI interactions

document.addEventListener("DOMContentLoaded", function() {
    "use strict";

    // ========================
    // 1. SIDEBAR TOGGLE (Mobile)
    // ========================
    const mobileToggle = document.getElementById("mobile-menu-toggle");
    const sidebar = document.getElementById("mobile-sidebar");
    let sidebarOverlay = document.getElementById("sidebar-overlay");
    
    if (!sidebarOverlay && sidebar) {
        const newOverlay = document.createElement("div");
        newOverlay.id = "sidebar-overlay";
        newOverlay.className = "sidebar-overlay";
        document.body.appendChild(newOverlay);
        sidebarOverlay = newOverlay;
    }
    
    function openSidebar() {
        if (sidebar) {
            sidebar.classList.add("open");
            if (sidebarOverlay) sidebarOverlay.classList.add("active");
            document.body.style.overflow = "hidden";
        }
    }
    
    function closeSidebar() {
        if (sidebar) {
            sidebar.classList.remove("open");
            if (sidebarOverlay) sidebarOverlay.classList.remove("active");
            document.body.style.overflow = "";
        }
    }
    
    if (mobileToggle) {
        mobileToggle.addEventListener("click", openSidebar);
    }
    if (sidebarOverlay) {
        sidebarOverlay.addEventListener("click", closeSidebar);
    }
    
    document.addEventListener("keydown", function(e) {
        if (e.key === "Escape" && sidebar && sidebar.classList.contains("open")) {
            closeSidebar();
        }
    });
    
    window.addEventListener("resize", function() {
        if (window.innerWidth >= 768) {
            if (sidebar) sidebar.classList.remove("open");
            if (sidebarOverlay) sidebarOverlay.classList.remove("active");
            document.body.style.overflow = "";
        }
    });
    
    // ========================
    // 2. CREATE CIRCLE FORM HANDLER
    // ========================
    const createForm = document.getElementById("create-circle-form");
    const groupNameInput = document.getElementById("group_name");
    const createBtn = document.getElementById("create-btn");
    
    if (createForm && groupNameInput) {
        // Auto-focus the input
        groupNameInput.focus();
        
        // Character counter for circle name
        const maxNameLength = 50;
        const nameHint = document.querySelector(".input-hint");
        
        groupNameInput.addEventListener("input", function() {
            const length = this.value.length;
            if (length > maxNameLength) {
                this.value = this.value.slice(0, maxNameLength);
            }
            if (nameHint) {
                const remaining = maxNameLength - this.value.length;
                if (remaining < 10) {
                    nameHint.style.color = "#eab308";
                } else {
                    nameHint.style.color = "";
                }
            }
        });
        
        createForm.addEventListener("submit", function(e) {
            const name = groupNameInput.value.trim();
            if (!name) {
                e.preventDefault();
                showToast("✨ Please enter a circle name", "warning");
                groupNameInput.style.borderColor = "#f43f5e";
                setTimeout(() => {
                    groupNameInput.style.borderColor = "";
                }, 1000);
                return;
            }
            
            if (name.length < 3) {
                e.preventDefault();
                showToast("📝 Circle name must be at least 3 characters", "warning");
                return;
            }
            
            // Show loading state
            if (createBtn) {
                createBtn.disabled = true;
                createBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>Creating...</span>';
            }
            
            // Form will submit normally - loading state shows
            setTimeout(() => {
                // Re-enable after 5 seconds in case of slow network
                if (createBtn && createBtn.disabled) {
                    createBtn.disabled = false;
                    createBtn.innerHTML = '<i class="fas fa-plus-circle"></i><span>Create Circle</span>';
                }
            }, 5000);
        });
    }
    
    // ========================
    // 3. CIRCLE FILTER / SEARCH
    // ========================
    const filterInput = document.getElementById("circle-filter");
    const circlesContainer = document.getElementById("circles-container");
    
    if (filterInput && circlesContainer) {
        filterInput.addEventListener("input", function(e) {
            const searchTerm = e.target.value.toLowerCase().trim();
            const circleCards = document.querySelectorAll(".circle-card");
            let visibleCount = 0;
            
            circleCards.forEach(card => {
                const circleName = card.getAttribute("data-circle-name") || 
                                  card.querySelector(".circle-name")?.innerText.toLowerCase() || "";
                const matches = circleName.includes(searchTerm) || searchTerm === "";
                
                if (matches) {
                    card.style.display = "block";
                    visibleCount++;
                    card.style.animation = "fadeInUp 0.3s ease-out";
                    setTimeout(() => {
                        card.style.animation = "";
                    }, 300);
                } else {
                    card.style.display = "none";
                }
            });
            
            // Show/hide empty search state
            let searchEmpty = document.getElementById("search-empty-state");
            if (visibleCount === 0 && circleCards.length > 0) {
                if (!searchEmpty) {
                    searchEmpty = document.createElement("div");
                    searchEmpty.id = "search-empty-state";
                    searchEmpty.className = "text-center py-8 bg-white rounded-2xl border border-dashed border-gray-200";
                    searchEmpty.innerHTML = `
                        <i class="fas fa-search text-gray-300 text-3xl mb-3 block"></i>
                        <p class="text-gray-500 text-sm">No circles match "${escapeHtml(searchTerm)}"</p>
                    `;
                    circlesContainer.appendChild(searchEmpty);
                } else {
                    searchEmpty.style.display = "block";
                }
            } else if (searchEmpty) {
                searchEmpty.style.display = "none";
            }
        });
    }
    
    // Helper function to escape HTML
    function escapeHtml(str) {
        if (!str) return "";
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }
    
    // ========================
    // 4. TOAST NOTIFICATION SYSTEM
    // ========================
    function showToast(message, type = "info") {
        const container = document.getElementById("toast-container");
        if (!container) return;
        
        const toast = document.createElement("div");
        toast.className = "custom-toast";
        
        let icon = '<i class="fas fa-check-circle mr-2 text-indigo-400"></i>';
        if (type === "error") icon = '<i class="fas fa-exclamation-circle mr-2 text-rose-400"></i>';
        if (type === "warning") icon = '<i class="fas fa-clock mr-2 text-amber-400"></i>';
        
        toast.innerHTML = `${icon}${message}`;
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = "0";
            toast.style.transform = "translateX(30px)";
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
    
    // Expose toast for potential external calls
    window.showCircleToast = showToast;
    
    // ========================
    // 5. CHECK URL PARAMETERS (success/error messages)
    // ========================
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('created') === '1') {
        showToast("🎉 Circle created successfully!", "success");
        window.history.replaceState({}, document.title, window.location.pathname);
    }
    
    if (urlParams.get('error') === '1') {
        showToast("⚠️ Failed to create circle. Please try again.", "error");
        window.history.replaceState({}, document.title, window.location.pathname);
    }
    
    if (urlParams.get('joined') === '1') {
        showToast("✨ You've joined the circle!", "success");
    }
    
    // ========================
    // 6. ANIMATE CIRCLE CARDS ON LOAD
    // ========================
    const circleCards = document.querySelectorAll(".circle-card");
    circleCards.forEach((card, index) => {
        card.style.opacity = "0";
        setTimeout(() => {
            card.style.opacity = "1";
        }, index * 50);
    });
    
    // ========================
    // 7. KEYBOARD SHORTCUTS
    // ========================
    document.addEventListener("keydown", function(e) {
        // Cmd/Ctrl + K to focus search
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            if (filterInput) {
                filterInput.focus();
                showToast("🔍 Search activated", "info");
            }
        }
        
        // Cmd/Ctrl + N to focus create circle name
        if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
            e.preventDefault();
            if (groupNameInput) {
                groupNameInput.focus();
                showToast("✏️ Creating new circle", "info");
            }
        }
        
        // Escape to clear search
        if (e.key === 'Escape' && filterInput && document.activeElement === filterInput) {
            filterInput.value = '';
            filterInput.dispatchEvent(new Event('input'));
            filterInput.blur();
        }
    });
    
    // ========================
    // 8. TOOLTIP INITIALIZATION
    // ========================
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    tooltipElements.forEach(el => {
        let tooltipTimeout;
        el.addEventListener('mouseenter', function(e) {
            const text = this.getAttribute('data-tooltip');
            if (!text) return;
            
            const tooltip = document.createElement('div');
            tooltip.className = 'fixed z-50 bg-gray-900 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap';
            tooltip.textContent = text;
            tooltip.style.top = `${e.clientY - 35}px`;
            tooltip.style.left = `${e.clientX}px`;
            tooltip.id = 'dynamic-tooltip';
            document.body.appendChild(tooltip);
            
            el.addEventListener('mouseleave', function removeTooltip() {
                const tt = document.getElementById('dynamic-tooltip');
                if (tt) tt.remove();
                el.removeEventListener('mouseleave', removeTooltip);
            });
        });
    });
    
    // ========================
    // 9. WELCOME TOAST FOR NEW USERS (optional)
    // ========================
    const hasSeenWelcome = sessionStorage.getItem('circles_welcome_shown');
    if (!hasSeenWelcome && circleCards.length === 0) {
        setTimeout(() => {
            showToast("🌟 Create your first skill circle to start collaborating!", "info");
            sessionStorage.setItem('circles_welcome_shown', 'true');
        }, 1000);
    }
    
    // ========================
    // 10. DOUBLE-CLICK ON CARD (quick action)
    // ========================
    circleCards.forEach(card => {
        card.addEventListener('dblclick', function(e) {
            e.preventDefault();
            const href = this.getAttribute('href');
            if (href) {
                window.location.href = href;
            }
        });
    });
    
    console.log("SkillSwap Hub Skill Circles — Fully Loaded ✨");
});
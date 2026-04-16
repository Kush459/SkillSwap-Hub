// client_chat.js - Premium SkillSwap Hub Direct Messages Page
// Handles sidebar toggle, live search, animations, and toast notifications

document.addEventListener("DOMContentLoaded", function() {
    "use strict";

    // ========================
    // 1. SIDEBAR TOGGLE (Mobile) - Matches dashboard behavior
    // ========================
    const mobileToggle = document.getElementById("mobile-menu-toggle");
    const sidebar = document.getElementById("mobile-sidebar");
    
    // Create overlay if needed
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

    // Close sidebar on escape key
    document.addEventListener("keydown", function(e) {
        if (e.key === "Escape" && sidebar && sidebar.classList.contains("open")) {
            closeSidebar();
        }
    });

    // Auto-close on resize (desktop)
    window.addEventListener("resize", function() {
        if (window.innerWidth >= 768) {
            if (sidebar) sidebar.classList.remove("open");
            if (sidebarOverlay) sidebarOverlay.classList.remove("active");
            document.body.style.overflow = "";
        }
    });

    // ========================
    // 2. LIVE SEARCH FOR DIRECT MESSAGES
    // ========================
    const dmSearch = document.getElementById("dm-search");
    const chatListContainer = document.getElementById("chat-list-container");
    
    if (dmSearch && chatListContainer) {
        dmSearch.addEventListener("input", function(e) {
            const searchTerm = e.target.value.toLowerCase().trim();
            const chatCards = document.querySelectorAll(".chat-card-modern");
            let visibleCount = 0;
            
            chatCards.forEach(card => {
                const name = card.getAttribute("data-name") || "";
                const username = card.getAttribute("data-username") || "";
                const matches = name.includes(searchTerm) || username.includes(searchTerm) || searchTerm === "";
                
                if (matches) {
                    card.style.display = "flex";
                    visibleCount++;
                    // Add subtle animation for appearing
                    card.style.animation = "fadeInUp 0.3s ease-out";
                    setTimeout(() => {
                        card.style.animation = "";
                    }, 300);
                } else {
                    card.style.display = "none";
                }
            });
            
            // Show/hide empty state message for search
            let searchEmptyState = document.getElementById("search-empty-state");
            if (visibleCount === 0 && chatCards.length > 0) {
                if (!searchEmptyState) {
                    searchEmptyState = document.createElement("div");
                    searchEmptyState.id = "search-empty-state";
                    searchEmptyState.className = "text-center py-8 bg-white rounded-2xl border border-dashed border-gray-200";
                    searchEmptyState.innerHTML = `
                        <i class="fas fa-search text-gray-300 text-3xl mb-3 block"></i>
                        <p class="text-gray-500 text-sm">No conversations match "${escapeHtml(searchTerm)}"</p>
                    `;
                    chatListContainer.appendChild(searchEmptyState);
                } else {
                    searchEmptyState.style.display = "block";
                }
            } else if (searchEmptyState) {
                searchEmptyState.style.display = "none";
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
    // 3. TOAST NOTIFICATION SYSTEM
    // ========================
    function showToast(message, type = "info") {
        const container = document.getElementById("toast-container");
        if (!container) return;
        
        const toast = document.createElement("div");
        toast.className = "custom-toast";
        toast.style.background = type === "error" ? "#1e293b" : "#0f172a";
        toast.style.borderLeftColor = type === "error" ? "#f43f5e" : "#4f46e5";
        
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
    window.showChatToast = showToast;
    
    // ========================
    // 4. CHECK FOR URL PARAMETERS (message sent status)
    // ========================
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('sent') === '1') {
        showToast("✨ Message sent successfully!", "success");
        // Clean URL without reloading
        const newUrl = window.location.pathname;
        window.history.replaceState({}, document.title, newUrl);
    }
    
    if (urlParams.get('error') === '1') {
        showToast("⚠️ Failed to send message. Please try again.", "error");
        window.history.replaceState({}, document.title, window.location.pathname);
    }
    
    // ========================
    // 5. ANIMATE CHAT CARDS ON LOAD (staggered)
    // ========================
    const chatCards = document.querySelectorAll(".chat-card-modern");
    chatCards.forEach((card, index) => {
        card.style.opacity = "0";
        card.style.transform = "translateY(20px)";
        setTimeout(() => {
            card.style.transition = "all 0.4s ease-out";
            card.style.opacity = "1";
            card.style.transform = "translateY(0)";
        }, index * 50);
    });
    
    // ========================
    // 6. ADD HOVER SOUND EFFECT (optional subtle - disabled by default)
    // ========================
    // Uncomment if you want subtle hover sound effects
    
    // ========================
    // 7. UPDATE LAST SEEN / ONLINE INDICATORS (dynamic)
    // ========================
    function updateOnlineIndicators() {
        // This would typically connect to a WebSocket or polling endpoint
        // For now, we keep the visual indicators as static (green dot)
        // The green dot is already present in the HTML
        console.log("Online indicators ready");
    }
    
    updateOnlineIndicators();
    
    // ========================
    // 8. KEYBOARD SHORTCUTS
    // ========================
    document.addEventListener("keydown", function(e) {
        // Cmd/Ctrl + K to focus search
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            if (dmSearch) {
                dmSearch.focus();
                showToast("🔍 Search activated", "info");
            }
        }
        
        // Escape to clear search
        if (e.key === 'Escape' && dmSearch && document.activeElement === dmSearch) {
            dmSearch.value = '';
            dmSearch.dispatchEvent(new Event('input'));
            dmSearch.blur();
        }
    });
    
    // ========================
    // 9. LAZY LOAD AVATAR IMAGES (performance)
    // ========================
    const avatarImages = document.querySelectorAll('.chat-card-modern img');
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.classList.add('loaded');
                    imageObserver.unobserve(img);
                }
            });
        });
        avatarImages.forEach(img => imageObserver.observe(img));
    }
    
    // ========================
    // 10. INITIALIZE ANY TOOLTIPS (optional)
    // ========================
    function initTooltips() {
        const itemsWithTooltip = document.querySelectorAll('[data-tooltip]');
        itemsWithTooltip.forEach(el => {
            el.addEventListener('mouseenter', (e) => {
                const tooltipText = el.getAttribute('data-tooltip');
                if (!tooltipText) return;
                
                const tooltip = document.createElement('div');
                tooltip.className = 'absolute z-50 bg-gray-900 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap';
                tooltip.textContent = tooltipText;
                tooltip.style.top = `${e.clientY - 40}px`;
                tooltip.style.left = `${e.clientX}px`;
                tooltip.id = 'dynamic-tooltip';
                document.body.appendChild(tooltip);
                
                el.addEventListener('mouseleave', () => {
                    const tt = document.getElementById('dynamic-tooltip');
                    if (tt) tt.remove();
                }, { once: true });
            });
        });
    }
    
    initTooltips();
    
    // Log initialization
    console.log("SkillSwap Hub Direct Messages — Fully Loaded ✨");
    
    // Add a small welcome toast for first-time users (optional)
    const hasSeenWelcome = sessionStorage.getItem('dm_welcome_shown');
    if (!hasSeenWelcome && chatCards.length === 0) {
        setTimeout(() => {
            showToast("💬 Connect with others to start messaging!", "info");
            sessionStorage.setItem('dm_welcome_shown', 'true');
        }, 1000);
    }
});
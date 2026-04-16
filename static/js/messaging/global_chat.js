// global_chat.js - Premium SkillSwap Hub Community Chat
// Handles sidebar, auto-scroll, message enhancements, and modern UI interactions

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
    // 2. AUTO-SCROLL TO LATEST MESSAGE
    // ========================
    const messagesContainer = document.getElementById("messages-container");
    if (messagesContainer) {
        // Scroll to bottom on load
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        // MutationObserver for new messages (auto-scroll)
        const observer = new MutationObserver(function(mutations) {
            let shouldScroll = false;
            const isNearBottom = messagesContainer.scrollHeight - messagesContainer.scrollTop - messagesContainer.clientHeight < 100;
            
            mutations.forEach(function(mutation) {
                if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                    shouldScroll = true;
                    // Add animation class to new messages
                    mutation.addedNodes.forEach(node => {
                        if (node.nodeType === 1 && node.classList && node.classList.contains('message-item')) {
                            node.classList.add('new-message');
                            setTimeout(() => node.classList.remove('new-message'), 600);
                        }
                    });
                }
            });
            
            if (shouldScroll && isNearBottom) {
                messagesContainer.scrollTo({
                    top: messagesContainer.scrollHeight,
                    behavior: 'smooth'
                });
            } else if (shouldScroll) {
                // Show "new message" indicator could be added here
                console.log("New messages available");
            }
        });
        
        observer.observe(messagesContainer, { childList: true, subtree: true });
    }

    // ========================
    // 3. MESSAGE INPUT ENHANCEMENTS
    // ========================
    const messageInput = document.getElementById("message-input");
    const sendBtn = document.getElementById("send-btn");
    const messageForm = document.getElementById("message-form");
    const charCounterSpan = document.querySelector("#char-counter span");

    if (messageInput) {
        // Auto-resize textarea
        function autoResizeTextarea() {
            messageInput.style.height = 'auto';
            const newHeight = Math.min(messageInput.scrollHeight, 120);
            messageInput.style.height = newHeight + 'px';
        }
        
        messageInput.addEventListener('input', function() {
            autoResizeTextarea();
            // Update character counter
            if (charCounterSpan) {
                const currentLength = messageInput.value.length;
                const maxLength = parseInt(messageInput.getAttribute('maxlength') || '500');
                charCounterSpan.textContent = `${currentLength}/${maxLength}`;
                const counterParent = document.getElementById("char-counter");
                if (counterParent) {
                    if (currentLength > maxLength * 0.9) {
                        counterParent.style.color = '#e11d48';
                    } else {
                        counterParent.style.color = '#64748b';
                    }
                }
            }
        });
        
        // Initial resize
        autoResizeTextarea();
        
        // Focus the input field
        messageInput.focus();
        
        // Enter to submit, Shift+Enter for new line
        messageInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (messageForm && messageInput.value.trim().length > 0) {
                    messageForm.submit();
                } else if (messageInput.value.trim().length === 0) {
                    showToast("✨ Message cannot be empty", "warning");
                    messageInput.style.borderColor = "#f43f5e";
                    setTimeout(() => {
                        messageInput.style.borderColor = "";
                    }, 1000);
                }
            }
        });
    }
    
    // ========================
    // 4. FORM SUBMIT VALIDATION with loading state
    // ========================
    if (messageForm) {
        messageForm.addEventListener('submit', function(e) {
            const msgValue = messageInput ? messageInput.value.trim() : '';
            if (!msgValue) {
                e.preventDefault();
                showToast("💬 Please type a message before sending", "error");
                if (messageInput) {
                    messageInput.style.border = "1px solid #f43f5e";
                    setTimeout(() => {
                        if (messageInput) messageInput.style.border = "";
                    }, 1000);
                }
                return false;
            }
            
            // Disable send button to prevent double submit
            if (sendBtn) {
                sendBtn.disabled = true;
                const originalHTML = sendBtn.innerHTML;
                sendBtn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Sending...';
                setTimeout(() => {
                    if (sendBtn && !sendBtn.disabled) {
                        sendBtn.disabled = false;
                        sendBtn.innerHTML = originalHTML;
                    }
                }, 3000);
            }
            return true;
        });
    }
    
    // ========================
    // 5. TOAST NOTIFICATION SYSTEM (matches dashboard style)
    // ========================
    function showToast(message, type = "info") {
        const container = document.getElementById("toast-container");
        if (!container) return;
        
        const toast = document.createElement("div");
        toast.className = "custom-toast-global";
        toast.style.background = type === "error" ? "#1e293b" : "#0f172a";
        toast.style.borderLeftColor = type === "error" ? "#f43f5e" : "#4f46e5";
        toast.innerHTML = `<i class="fas ${type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle'} mr-2 text-indigo-400"></i>${message}`;
        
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
    // 6. CHECK FOR URL PARAMETERS (success message)
    // ========================
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('sent') === '1') {
        showToast("✨ Message sent successfully to community!", "success");
        // Clean URL
        const newUrl = window.location.pathname;
        window.history.replaceState({}, document.title, newUrl);
    }
    
    // ========================
    // 7. ADD TIMESTAMP RELATIVE UPDATE (optional)
    // ========================
    function updateRelativeTimes() {
        // Simple placeholder - keeps UI fresh
        const timeElements = document.querySelectorAll('.message-time');
        // Just for visual consistency
    }
    setInterval(updateRelativeTimes, 60000);
    
    // ========================
    // 8. SCROLL TO BOTTOM WHEN PAGE FULLY LOADED
    // ========================
    window.addEventListener('load', function() {
        if (messagesContainer) {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
    });
    
    // ========================
    // 9. PREVENT EMPTY SUBMISSIONS ON BLUR
    // ========================
    if (messageInput) {
        messageInput.addEventListener('blur', function() {
            if (this.value.trim() === '') {
                this.value = '';
            }
        });
    }
    
    // ========================
    // 10. ANIMATE EXISTING MESSAGES ON LOAD
    // ========================
    const existingMessages = document.querySelectorAll('.message-item');
    existingMessages.forEach((msg, idx) => {
        msg.style.animation = `fadeSlideUp 0.3s ease-out ${idx * 0.05}s backwards`;
    });
    
    console.log("SkillSwap Hub Community Chat — Fully Loaded ✨");
});
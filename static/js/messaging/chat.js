// chat.js - Premium SkillSwap Hub Chat Page
// Handles messaging, real-time updates, typing indicators, and UI interactions

document.addEventListener("DOMContentLoaded", function() {
    "use strict";

    // DOM Elements
    const messageForm = document.getElementById("message-form");
    const messageInput = document.getElementById("message-input");
    const sendBtn = document.getElementById("send-btn");
    const chatBox = document.getElementById("chat-box");
    const charCounterSpan = document.getElementById("char-counter");
    const typingIndicator = document.getElementById("typing-indicator");
    
    // Storage key for draft messages
    const storageKey = 'chat_draft_' + window.location.pathname;
    
    // Typing timeout reference
    let typingTimeout = null;
    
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
    // 2. SCROLL TO BOTTOM ON LOAD
    // ========================
    if (chatBox) {
        chatBox.scrollTop = chatBox.scrollHeight;
    }
    
    // ========================
    // 3. TEXTAREA AUTO-RESIZE & CHARACTER COUNTER
    // ========================
    if (messageInput) {
        function autoResizeTextarea() {
            messageInput.style.height = 'auto';
            const newHeight = Math.min(messageInput.scrollHeight, 120);
            messageInput.style.height = newHeight + 'px';
        }
        
        function updateCharCounter() {
            const length = messageInput.value.length;
            if (charCounterSpan) {
                charCounterSpan.textContent = length;
                if (length > 1900) {
                    charCounterSpan.style.color = '#ef4444';
                } else if (length > 1500) {
                    charCounterSpan.style.color = '#f59e0b';
                } else {
                    charCounterSpan.style.color = '#94a3b8';
                }
            }
        }
        
        messageInput.addEventListener('input', function() {
            autoResizeTextarea();
            updateCharCounter();
            // Save draft to localStorage
            localStorage.setItem(storageKey, messageInput.value);
            
            // Simulate typing indicator (in real app, send to WebSocket)
            if (typingIndicator && !typingIndicator.classList.contains('hidden')) {
                // Already showing
            } else if (typingIndicator && messageInput.value.length > 0) {
                showTypingIndicator();
            }
        });
        
        // Load saved draft
        const savedDraft = localStorage.getItem(storageKey);
        if (savedDraft && savedDraft.trim()) {
            messageInput.value = savedDraft;
            autoResizeTextarea();
            updateCharCounter();
        }
        
        // Initial resize
        autoResizeTextarea();
        updateCharCounter();
        
        // Focus input
        messageInput.focus();
        
        // Enter to send, Shift+Enter for new line
        messageInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                const text = messageInput.value.trim();
                if (text !== '' && text.length <= 2000) {
                    sendMessage(text);
                } else if (text.length > 2000) {
                    showToast("⚠️ Message exceeds 2000 characters", "error");
                }
            }
        });
    }
    
    // ========================
    // 4. SEND MESSAGE FUNCTION
    // ========================
    function sendMessage(messageText) {
        if (!messageForm) return;
        
        // Disable send button
        if (sendBtn) {
            sendBtn.disabled = true;
            const originalHTML = sendBtn.innerHTML;
            sendBtn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i>';
            
            // Re-enable after timeout
            setTimeout(() => {
                if (sendBtn) {
                    sendBtn.disabled = false;
                    sendBtn.innerHTML = originalHTML;
                }
            }, 2000);
        }
        
        // Send via fetch
        fetch(messageForm.action, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'X-Requested-With': 'XMLHttpRequest'
            },
            body: new URLSearchParams({ message: messageText })
        })
        .then(response => {
            if (response.ok) {
                // Clear input and draft
                if (messageInput) {
                    messageInput.value = '';
                    messageInput.style.height = 'auto';
                    updateCharCounter();
                    localStorage.removeItem(storageKey);
                }
                // Reload chat messages
                reloadChatMessages();
                showToast("✨ Message sent!", "success");
            } else {
                showToast("❌ Failed to send message", "error");
            }
        })
        .catch(err => {
            console.error('Send error:', err);
            showToast("❌ Network error. Please try again.", "error");
        })
        .finally(() => {
            if (sendBtn) sendBtn.disabled = false;
            if (messageInput) messageInput.focus();
        });
    }
    
    // ========================
    // 5. RELOAD CHAT MESSAGES (AJAX)
    // ========================
    function reloadChatMessages() {
        fetch(window.location.href, {
            headers: { 'X-Requested-With': 'XMLHttpRequest' }
        })
        .then(res => res.text())
        .then(html => {
            const temp = document.createElement('div');
            temp.innerHTML = html;
            const newChatBox = temp.querySelector('#chat-box');
            if (newChatBox && chatBox) {
                const oldScrollHeight = chatBox.scrollHeight;
                chatBox.innerHTML = newChatBox.innerHTML;
                
                // Scroll to bottom if user was near bottom
                const isNearBottom = (chatBox.scrollHeight - oldScrollHeight) < 100;
                if (isNearBottom) {
                    chatBox.scrollTop = chatBox.scrollHeight;
                }
            }
        })
        .catch(err => console.error('Reload error:', err));
    }
    
    // ========================
    // 6. FORM SUBMIT HANDLER
    // ========================
    if (messageForm) {
        messageForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const text = messageInput ? messageInput.value.trim() : '';
            if (text !== '' && text.length <= 2000) {
                sendMessage(text);
            } else if (text.length > 2000) {
                showToast("📝 Message is too long (max 2000 chars)", "error");
            }
        });
    }
    
    // ========================
    // 7. TYPING INDICATOR (Simulated)
    // ========================
    function showTypingIndicator() {
        if (!typingIndicator) return;
        typingIndicator.classList.remove('hidden');
        if (typingTimeout) clearTimeout(typingTimeout);
        typingTimeout = setTimeout(() => {
            if (typingIndicator) typingIndicator.classList.add('hidden');
        }, 1500);
    }
    
    // ========================
    // 8. TOAST NOTIFICATION SYSTEM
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
    
    // ========================
    // 9. EMOJI BUTTON (Simple emoji picker simulation)
    // ========================
    const emojiBtn = document.getElementById("emoji-btn");
    if (emojiBtn && messageInput) {
        const emojis = ['😊', '👍', '❤️', '😂', '🎉', '🔥', '✨', '💪', '🤝', '🎯'];
        let emojiPicker = null;
        
        emojiBtn.addEventListener('click', function() {
            if (emojiPicker) {
                emojiPicker.remove();
                emojiPicker = null;
                return;
            }
            
            emojiPicker = document.createElement('div');
            emojiPicker.className = 'fixed bottom-24 left-4 md:left-auto md:right-8 bg-white rounded-2xl shadow-xl p-3 z-50 border border-gray-100';
            emojiPicker.style.display = 'grid';
            emojiPicker.style.gridTemplateColumns = 'repeat(5, 1fr)';
            emojiPicker.style.gap = '0.5rem';
            
            emojis.forEach(emoji => {
                const btn = document.createElement('button');
                btn.textContent = emoji;
                btn.className = 'text-xl p-2 hover:bg-gray-100 rounded-lg transition';
                btn.onclick = () => {
                    const cursorPos = messageInput.selectionStart;
                    const text = messageInput.value;
                    messageInput.value = text.slice(0, cursorPos) + emoji + text.slice(cursorPos);
                    messageInput.focus();
                    messageInput.dispatchEvent(new Event('input'));
                    emojiPicker.remove();
                    emojiPicker = null;
                };
                emojiPicker.appendChild(btn);
            });
            
            document.body.appendChild(emojiPicker);
            
            // Click outside to close
            setTimeout(() => {
                document.addEventListener('click', function closePicker(e) {
                    if (emojiPicker && !emojiPicker.contains(e.target) && e.target !== emojiBtn) {
                        emojiPicker.remove();
                        emojiPicker = null;
                        document.removeEventListener('click', closePicker);
                    }
                });
            }, 10);
        });
    }
    
    // ========================
    // 10. ATTACH BUTTON (Placeholder)
    // ========================
    const attachBtn = document.getElementById("attach-btn");
    if (attachBtn) {
        attachBtn.addEventListener('click', function() {
            showToast("📎 File sharing coming soon!", "info");
        });
    }
    
    // ========================
    // 11. CHAT OPTIONS MENU
    // ========================
    const chatOptionsBtn = document.getElementById("chat-options-btn");
    if (chatOptionsBtn) {
        let optionsMenu = null;
        
        chatOptionsBtn.addEventListener('click', function() {
            if (optionsMenu) {
                optionsMenu.remove();
                optionsMenu = null;
                return;
            }
            
            optionsMenu = document.createElement('div');
            optionsMenu.className = 'absolute right-6 top-20 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-40 w-48';
            optionsMenu.innerHTML = `
                <button class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50 transition flex items-center gap-2"><i class="fas fa-trash-alt text-red-400"></i> Clear Chat</button>
                <button class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50 transition flex items-center gap-2"><i class="fas fa-ban text-orange-400"></i> Block User</button>
                <button class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50 transition flex items-center gap-2"><i class="fas fa-flag text-gray-400"></i> Report</button>
            `;
            
            optionsMenu.querySelectorAll('button').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const action = btn.innerText.trim();
                    showToast(`🔧 "${action}" feature coming soon`, "info");
                    optionsMenu.remove();
                    optionsMenu = null;
                });
            });
            
            document.body.appendChild(optionsMenu);
            
            document.addEventListener('click', function closeMenu(e) {
                if (optionsMenu && !optionsMenu.contains(e.target) && e.target !== chatOptionsBtn) {
                    optionsMenu.remove();
                    optionsMenu = null;
                    document.removeEventListener('click', closeMenu);
                }
            });
        });
    }
    
    // ========================
    // 12. ANIMATE NEW MESSAGES
    // ========================
    const messageWrappers = document.querySelectorAll('.message-wrapper');
    messageWrappers.forEach((wrapper, idx) => {
        wrapper.style.animationDelay = `${idx * 0.03}s`;
    });
    
    // ========================
    // 13. CHECK URL PARAMETERS
    // ========================
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('sent') === '1') {
        showToast("✨ Message sent!", "success");
        window.history.replaceState({}, document.title, window.location.pathname);
    }
    
    console.log("SkillSwap Hub Chat — Fully Loaded ✨");
});
// === Admin Support Panel - SkillSwap Hub Premium Theme ===

// Mobile menu functionality
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('overlay');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');

if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        sidebar.classList.add('mobile-open');
        overlay.classList.add('show');
        document.body.style.overflow = 'hidden';
    });
}

if (overlay) {
    overlay.addEventListener('click', () => {
        sidebar.classList.remove('mobile-open');
        overlay.classList.remove('show');
        document.body.style.overflow = '';
    });
}

// Close sidebar on window resize
window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        sidebar.classList.remove('mobile-open');
        overlay.classList.remove('show');
        document.body.style.overflow = '';
    }
});

// Toast notification function
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');

function showToast(message, isError = false) {
    toastMessage.textContent = message;
    toast.classList.remove('hidden');
    
    if (isError) {
        toast.style.borderLeftColor = '#ef4444';
        toast.querySelector('i').className = 'fas fa-exclamation-circle';
        toast.querySelector('i').style.color = '#ef4444';
    } else {
        toast.style.borderLeftColor = '#10b981';
        toast.querySelector('i').className = 'fas fa-check-circle';
        toast.querySelector('i').style.color = '#10b981';
    }
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

// Toggle chat sections
document.addEventListener('DOMContentLoaded', () => {
    const buttons = document.querySelectorAll('.toggle-chat-btn');
    
    buttons.forEach((btn, index) => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const threadCard = btn.closest('.thread-card');
            const chatContainer = threadCard.querySelector('.chat-container');
            const icon = btn.querySelector('i');
            
            // Close all other chats
            document.querySelectorAll('.chat-container').forEach(container => {
                if (container !== chatContainer) {
                    container.classList.remove('active');
                }
            });
            
            document.querySelectorAll('.toggle-chat-btn').forEach(otherBtn => {
                if (otherBtn !== btn) {
                    otherBtn.classList.remove('rotated');
                }
            });
            
            // Toggle current chat
            chatContainer.classList.toggle('active');
            btn.classList.toggle('rotated');
            
            // Scroll to bottom of messages
            if (chatContainer.classList.contains('active')) {
                const messagesList = chatContainer.querySelector('.messages-list');
                if (messagesList) {
                    setTimeout(() => {
                        messagesList.scrollTop = messagesList.scrollHeight;
                    }, 100);
                }
            }
        });
    });
    
    // Auto-expand chat if there are unread messages (if needed)
    // You can add logic here to auto-expand chats with new messages
});

// Handle reply form submission with AJAX
document.querySelectorAll('.reply-form').forEach(form => {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(form);
        const submitBtn = form.querySelector('.send-btn');
        const originalBtnText = submitBtn.innerHTML;
        
        // Show loading state
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitBtn.disabled = true;
        
        try {
            const response = await fetch(window.location.href, {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            
            if (result.success) {
                showToast('Reply sent successfully!');
                
                // Add message to chat immediately
                const threadCard = form.closest('.thread-card');
                const messagesList = threadCard.querySelector('.messages-list');
                const sender = form.querySelector('input[name="sender"]').value;
                const message = form.querySelector('textarea[name="message"]').value;
                const timestamp = new Date().toLocaleString();
                
                const newMessage = document.createElement('div');
                newMessage.className = 'message-item admin-message';
                newMessage.innerHTML = `
                    <div class="message-bubble">
                        <div class="message-sender">
                            <i class="fas fa-user-shield"></i>
                            <strong>Admin</strong>
                        </div>
                        <p class="message-text">${escapeHtml(message)}</p>
                        <span class="message-time">
                            <i class="far fa-clock"></i>
                            ${timestamp}
                        </span>
                    </div>
                `;
                newMessage.style.animation = 'fadeInUp 0.3s ease-out';
                messagesList.appendChild(newMessage);
                
                // Clear textarea
                form.querySelector('textarea[name="message"]').value = '';
                
                // Scroll to bottom
                messagesList.scrollTop = messagesList.scrollHeight;
                
                // Update message count
                const messageCount = threadCard.querySelector('.message-count');
                const currentCount = parseInt(messageCount.textContent) || 0;
                messageCount.textContent = `${currentCount + 1} messages`;
            } else {
                showToast(result.error || 'Failed to send reply', true);
            }
        } catch (error) {
            console.error('Error:', error);
            showToast('Network error. Please try again.', true);
        } finally {
            submitBtn.innerHTML = originalBtnText;
            submitBtn.disabled = false;
        }
    });
});

// Helper function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Auto-refresh support inbox every 30 seconds
let refreshInterval = setInterval(() => {
    if (!document.hidden) {
        fetch(window.location.href, {
            headers: {
                'X-Requested-With': 'XMLHttpRequest'
            }
        })
        .then(response => response.text())
        .then(html => {
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            const newThreadsContainer = doc.querySelector('#chat-list');
            const currentThreadsContainer = document.querySelector('#chat-list');
            
            if (newThreadsContainer && currentThreadsContainer) {
                const newThreadsCount = newThreadsContainer.querySelectorAll('.thread-card').length;
                const currentThreadsCount = currentThreadsContainer.querySelectorAll('.thread-card').length;
                
                if (newThreadsCount !== currentThreadsCount) {
                    location.reload();
                }
            }
        })
        .catch(err => console.log('Auto-refresh error:', err));
    }
}, 30000);

// Stop interval on page unload
window.addEventListener('beforeunload', () => {
    if (refreshInterval) {
        clearInterval(refreshInterval);
    }
});

// Animation on page load
document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.thread-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'all 0.5s ease';
        
        setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
    
    console.log('Admin Support Panel loaded successfully!');
});

// Keyboard shortcut: Ctrl+Enter to send message
document.querySelectorAll('.reply-input').forEach(textarea => {
    textarea.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            const form = textarea.closest('.reply-form');
            const submitBtn = form.querySelector('.send-btn');
            submitBtn.click();
        }
    });
});
// === View Client Page - SkillSwap Hub Premium Theme ===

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

// Copy functionality for cards
document.querySelectorAll('.copy-card').forEach(card => {
    card.addEventListener('click', async (e) => {
        // Don't trigger if clicking on edit/delete buttons inside
        if (e.target.closest('.btn-edit') || e.target.closest('.btn-back')) {
            return;
        }
        
        const textToCopy = card.getAttribute('data-copy');
        if (!textToCopy) return;
        
        try {
            await navigator.clipboard.writeText(textToCopy);
            
            // Determine what was copied based on the icon or label
            let label = 'Information';
            const labelSpan = card.querySelector('.info-label span');
            if (labelSpan) {
                label = labelSpan.textContent;
            } else {
                if (textToCopy.includes('@') || (textToCopy.length < 20 && !textToCopy.match(/^\d+$/))) {
                    label = 'Username';
                } else if (textToCopy.match(/^\d+$/) && textToCopy.length === 12) {
                    label = 'Aadhar';
                } else if (textToCopy.match(/^\d+$/) && textToCopy.length === 10) {
                    label = 'Phone';
                }
            }
            
            showToast(`${label} copied to clipboard!`);
            
            // Visual feedback - flash effect
            card.style.transition = 'all 0.2s ease';
            card.style.backgroundColor = '#eef2ff';
            setTimeout(() => {
                card.style.backgroundColor = '';
            }, 200);
            
        } catch (err) {
            showToast('Failed to copy', true);
        }
    });
});

// Add ripple effect to buttons
document.querySelectorAll('.btn-edit, .btn-back').forEach(button => {
    button.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        ripple.classList.add('ripple');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        ripple.style.position = 'absolute';
        ripple.style.borderRadius = '50%';
        ripple.style.background = 'rgba(255, 255, 255, 0.5)';
        ripple.style.transform = 'scale(0)';
        ripple.style.animation = 'ripple 0.6s linear';
        ripple.style.pointerEvents = 'none';
        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    });
});

// Add ripple animation to styles
const style = document.createElement('style');
style.innerHTML = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Animation on page load
document.addEventListener('DOMContentLoaded', () => {
    // Animate info cards
    const cards = document.querySelectorAll('.info-card, .skills-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'all 0.4s ease';
        
        setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 50);
    });
    
    // Animate skill tags
    const skillTags = document.querySelectorAll('.skill-tag');
    skillTags.forEach((tag, index) => {
        tag.style.opacity = '0';
        tag.style.transform = 'scale(0.8)';
        tag.style.transition = 'all 0.3s ease';
        
        setTimeout(() => {
            tag.style.opacity = '1';
            tag.style.transform = 'scale(1)';
        }, index * 30);
    });
    
    console.log('View Client page loaded successfully!');
});

// Tooltip for copy cards
document.querySelectorAll('.copy-card').forEach(card => {
    let tooltipTimeout;
    
    card.addEventListener('mouseenter', () => {
        const tooltip = document.createElement('div');
        tooltip.className = 'copy-tooltip';
        tooltip.textContent = 'Click to copy';
        tooltip.style.position = 'absolute';
        tooltip.style.background = '#1e293b';
        tooltip.style.color = 'white';
        tooltip.style.padding = '4px 10px';
        tooltip.style.borderRadius = '6px';
        tooltip.style.fontSize = '0.7rem';
        tooltip.style.zIndex = '1000';
        tooltip.style.whiteSpace = 'nowrap';
        tooltip.style.pointerEvents = 'none';
        
        const rect = card.getBoundingClientRect();
        tooltip.style.top = `${rect.top - 30 + window.scrollY}px`;
        tooltip.style.left = `${rect.left + rect.width / 2 - 30}px`;
        
        document.body.appendChild(tooltip);
        
        card.addEventListener('mouseleave', () => {
            tooltip.remove();
        }, { once: true });
    });
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Press 'B' to go back
    if (e.key === 'b' || e.key === 'B') {
        if (!e.target.matches('input, textarea')) {
            const backBtn = document.querySelector('.btn-back');
            if (backBtn) {
                backBtn.click();
            }
        }
    }
    
    // Press 'E' to edit
    if (e.key === 'e' || e.key === 'E') {
        if (!e.target.matches('input, textarea')) {
            const editBtn = document.querySelector('.btn-edit');
            if (editBtn) {
                editBtn.click();
            }
        }
    }
});

// Add a subtle pulse animation to copy cards on load to indicate they're clickable
setTimeout(() => {
    document.querySelectorAll('.copy-card').forEach(card => {
        card.style.animation = 'pulse 0.5s ease';
        setTimeout(() => {
            card.style.animation = '';
        }, 500);
    });
}, 1000);

// Add pulse animation to styles
const pulseStyle = document.createElement('style');
pulseStyle.innerHTML = `
    @keyframes pulse {
        0% {
            box-shadow: 0 0 0 0 rgba(79, 70, 229, 0.4);
        }
        70% {
            box-shadow: 0 0 0 10px rgba(79, 70, 229, 0);
        }
        100% {
            box-shadow: 0 0 0 0 rgba(79, 70, 229, 0);
        }
    }
`;
document.head.appendChild(pulseStyle);
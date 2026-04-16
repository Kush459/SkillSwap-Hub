// ========== SKILLSWAP HUB - SKILL MATCHES PAGE JS ==========

document.addEventListener("DOMContentLoaded", () => {
    initializeNavigation();
    initializeSearchAndFilter();
    initializeRequestButtons();
    initializeSidebarToggle();
    initializeMessageButtons();
    initializeProfileButtons();
});

// ========== NAVIGATION & SCROLL ==========
function initializeNavigation() {
    window.scrollTo({ top: 0, behavior: "smooth" });
    
    // Page fade navigation
    document.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", (e) => {
            const targetUrl = link.getAttribute("data-url") || link.getAttribute("href");
            if (targetUrl && targetUrl !== "#" && !targetUrl.startsWith("javascript")) {
                e.preventDefault();
                const body = document.getElementById("main-body");
                if (body) {
                    body.style.transition = "opacity 0.3s ease";
                    body.style.opacity = "0";
                    setTimeout(() => {
                        window.location.href = targetUrl;
                    }, 300);
                } else {
                    window.location.href = targetUrl;
                }
            }
        });
    });
}

// ========== SEARCH AND FILTER FUNCTIONALITY ==========
function initializeSearchAndFilter() {
    const skillSearch = document.getElementById("skillSearch");
    const matchCountSpan = document.getElementById("matchCountValue");
    const filterChips = document.querySelectorAll(".filter-chip");
    let currentFilter = "all";
    
    function updateMatchCount() {
        const visible = document.querySelectorAll(".match-card:not(.hidden-card)").length;
        if (matchCountSpan) {
            matchCountSpan.textContent = visible;
        }
    }
    
    function filterMatches() {
        const searchTerm = skillSearch?.value.toLowerCase() || "";
        const matches = document.querySelectorAll(".match-card");
        
        matches.forEach(card => {
            const name = card.querySelector(".match-name")?.textContent.toLowerCase() || "";
            const username = card.querySelector(".match-username")?.textContent.toLowerCase() || "";
            const teachSkills = card.getAttribute("data-teach-skills")?.toLowerCase() || "";
            const cardStatus = card.getAttribute("data-status");
            
            const matchesSearch = searchTerm === "" || 
                name.includes(searchTerm) || 
                username.includes(searchTerm) || 
                teachSkills.includes(searchTerm);
            
            const matchesFilter = currentFilter === "all" || cardStatus === currentFilter;
            
            if (matchesSearch && matchesFilter) {
                card.classList.remove("hidden-card");
                card.style.display = "block";
            } else {
                card.classList.add("hidden-card");
                card.style.display = "none";
            }
        });
        
        updateMatchCount();
        checkEmptyState();
    }
    
    function checkEmptyState() {
        const visible = document.querySelectorAll(".match-card:not(.hidden-card)").length;
        const emptyMessage = document.querySelector(".empty-state");
        const matchesGrid = document.querySelector(".matches-grid");
        
        if (visible === 0 && matchesGrid && !emptyMessage) {
            // Create empty state if none exists
            const existingEmpty = document.querySelector(".dynamic-empty");
            if (!existingEmpty) {
                const emptyDiv = document.createElement("div");
                emptyDiv.className = "empty-state dynamic-empty";
                emptyDiv.innerHTML = `
                    <div class="empty-icon">
                        <i data-lucide="search" class="w-16 h-16 text-gray-300"></i>
                    </div>
                    <h3 class="empty-title">No matches found</h3>
                    <p class="empty-text">Try adjusting your search or filter criteria.</p>
                `;
                matchesGrid.parentNode.insertBefore(emptyDiv, matchesGrid.nextSibling);
                matchesGrid.style.display = "none";
                lucide.createIcons();
            }
        } else {
            const dynamicEmpty = document.querySelector(".dynamic-empty");
            if (dynamicEmpty) {
                dynamicEmpty.remove();
            }
            if (matchesGrid) {
                matchesGrid.style.display = "grid";
            }
        }
    }
    
    // Search input event
    skillSearch?.addEventListener("input", filterMatches);
    
    // Filter chips
    filterChips.forEach(chip => {
        chip.addEventListener("click", () => {
            filterChips.forEach(c => c.classList.remove("active"));
            chip.classList.add("active");
            currentFilter = chip.getAttribute("data-filter");
            filterMatches();
        });
    });
    
    updateMatchCount();
}

// ========== SEND REQUEST BUTTONS ==========
function initializeRequestButtons() {
    document.querySelectorAll(".send-request-btn").forEach(btn => {
        btn.addEventListener("click", async (e) => {
            e.preventDefault();
            const username = btn.getAttribute("data-username");
            const originalText = btn.innerHTML;
            
            // Show loading state
            btn.innerHTML = '<i data-lucide="loader" class="w-4 h-4 animate-spin"></i> Sending...';
            btn.disabled = true;
            lucide.createIcons();
            
            try {
                const response = await fetch(`/send_request/${username}`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-Requested-With": "XMLHttpRequest",
                    },
                    body: JSON.stringify({}),
                });
                
                const result = await response.json();
                
                if (response.ok && result.success) {
                    // Update button to pending state
                    btn.innerHTML = '<i data-lucide="clock" class="w-4 h-4"></i> Request Sent';
                    btn.classList.remove("connect-btn");
                    btn.classList.add("pending-btn");
                    btn.disabled = true;
                    
                    // Update card status attribute
                    const card = btn.closest(".match-card");
                    if (card) {
                        card.setAttribute("data-status", "pending");
                    }
                    
                    showToast("Connection request sent successfully!");
                } else {
                    showErrorModal(result.message || "Failed to send request.");
                    btn.innerHTML = originalText;
                    btn.disabled = false;
                    lucide.createIcons();
                }
            } catch (err) {
                console.error("Error:", err);
                showErrorModal("Something went wrong. Please try again.");
                btn.innerHTML = originalText;
                btn.disabled = false;
                lucide.createIcons();
            }
        });
    });
}

// ========== MESSAGE BUTTONS ==========
function initializeMessageButtons() {
    document.querySelectorAll(".message-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const username = btn.getAttribute("data-username");
            if (username) {
                window.location.href = `/client_chat?user=${encodeURIComponent(username)}`;
            }
        });
    });
}

// ========== PROFILE BUTTONS ==========
function initializeProfileButtons() {
    document.querySelectorAll(".profile-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const username = btn.getAttribute("data-username");
            if (username) {
                window.location.href = `/view_profile/${username}`;
            }
        });
    });
}

// ========== SIDEBAR TOGGLE FOR MOBILE ==========
function initializeSidebarToggle() {
    const mobileToggle = document.getElementById("mobile-menu-toggle");
    const sidebar = document.getElementById("mobile-sidebar");
    
    if (mobileToggle && sidebar) {
        mobileToggle.addEventListener("click", () => {
            sidebar.classList.toggle("-translate-x-full");
        });
        
        document.addEventListener("click", (e) => {
            if (window.innerWidth < 768 && 
                !sidebar.contains(e.target) && 
                !mobileToggle.contains(e.target) &&
                !sidebar.classList.contains("-translate-x-full")) {
                sidebar.classList.add("-translate-x-full");
            }
        });
    }
}

// ========== TOAST NOTIFICATION ==========
function showToast(message) {
    const toast = document.getElementById("success-toast");
    const toastMessage = document.getElementById("toast-message");
    
    if (toast && toastMessage) {
        toastMessage.textContent = message;
        toast.classList.remove("hidden");
        
        setTimeout(() => {
            toast.classList.add("hidden");
        }, 3000);
    }
}

// ========== ERROR MODAL ==========
function showErrorModal(message) {
    const modal = document.getElementById("error-modal");
    const modalMessage = document.getElementById("error-modal-message");
    const closeBtn = document.getElementById("close-error-modal");
    
    if (modal && modalMessage) {
        modalMessage.textContent = message;
        modal.classList.remove("hidden");
        
        const closeModal = () => {
            modal.classList.add("hidden");
        };
        
        closeBtn?.addEventListener("click", closeModal, { once: true });
        
        // Close on outside click
        modal.addEventListener("click", (e) => {
            if (e.target === modal) {
                closeModal();
            }
        }, { once: true });
    }
}
// ========== SKILLSWAP HUB - CLIENT DASHBOARD JS ==========
// Initialization
document.addEventListener('DOMContentLoaded', function() {
  lucide.createIcons();
  initializeUserDropdown();
  initializeButtonAnimations();
  initializeTooltips();
  initializeUnreadCounter();
  initializeTypewriter();
  initializeSidebarToggle();
  initializeLazyLoading();
  initializePageNavigation();
  initializeCalendar();
  initializeTodoList();
  initializeAICardEffects();
  initializePasswordModal();
});

// ========== USER DROPDOWN TOGGLE ==========
function initializeUserDropdown() {
  const toggleBtn = document.getElementById("user-dropdown-toggle");
  const dropdown = document.getElementById("user-dropdown");
  const chevron = document.getElementById("dropdown-chevron");
  let justToggled = false;

  if (toggleBtn && dropdown) {
    toggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      dropdown.classList.toggle("open");
      if (chevron) {
        chevron.style.transform = dropdown.classList.contains("open") ? "rotate(180deg)" : "";
      }
      justToggled = true;
      setTimeout(() => (justToggled = false), 150);
    });

    document.addEventListener("click", (e) => {
      const isInside = dropdown.contains(e.target) || toggleBtn.contains(e.target);
      if (!isInside && !justToggled) {
        dropdown.classList.remove("open");
        if (chevron) chevron.style.transform = "";
      }
    });
  }
}

// ========== BUTTON HOVER ANIMATION ==========
function initializeButtonAnimations() {
  document.querySelectorAll(".btn, .btn-danger").forEach((btn) => {
    btn.addEventListener("mouseenter", () => {
      btn.style.transform = "scale(1.02)";
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "scale(1)";
    });
  });
}

// ========== TOOLTIP ON HOVER ==========
function initializeTooltips() {
  document.querySelectorAll(".hover-card-target").forEach((el) => {
    el.addEventListener("mouseenter", (e) => {
      const tooltip = document.createElement("div");
      tooltip.className = "profile-tooltip";
      tooltip.innerText = el.dataset.info || "Info";
      tooltip.style.cssText = `
        position: fixed;
        background: #1e293b;
        color: white;
        padding: 4px 12px;
        border-radius: 8px;
        font-size: 12px;
        z-index: 1000;
        white-space: nowrap;
        pointer-events: none;
        animation: fadeInUp 0.2s ease-out;
      `;
      document.body.appendChild(tooltip);

      const moveTooltip = (e) => {
        tooltip.style.left = e.pageX + 15 + "px";
        tooltip.style.top = e.pageY + 15 + "px";
      };
      moveTooltip(e);

      document.addEventListener("mousemove", moveTooltip);
      el.addEventListener("mouseleave", () => {
        tooltip.remove();
        document.removeEventListener("mousemove", moveTooltip);
      }, { once: true });
    });
  });
}

// ========== UNREAD COUNTER ANIMATION ==========
function initializeUnreadCounter() {
  document.querySelectorAll(".unread-counter").forEach((counter) => {
    counter.classList.add("animate-pulse");
    setTimeout(() => {
      counter.classList.remove("animate-pulse");
    }, 1000);
  });
}

// ========== TYPEWRITER HEADER ANIMATION ==========
function initializeTypewriter() {
  const typewriterEl = document.querySelector(".typewriter");
  if (typewriterEl) {
    typewriterEl.style.opacity = "0";
    typewriterEl.style.transform = "translateY(10px)";
    setTimeout(() => {
      typewriterEl.style.transition = "all 0.5s ease-out";
      typewriterEl.style.opacity = "1";
      typewriterEl.style.transform = "translateY(0)";
    }, 100);
  }
}

// ========== RESPONSIVE SIDEBAR TOGGLE ==========
function initializeSidebarToggle() {
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const sidebar = document.getElementById('mobile-sidebar');

  if (mobileToggle && sidebar) {
    mobileToggle.addEventListener('click', () => {
      sidebar.classList.toggle('-translate-x-full');
    });
    
    document.addEventListener('click', (e) => {
      if (window.innerWidth < 768 && !sidebar.contains(e.target) && !mobileToggle.contains(e.target)) {
        sidebar.classList.add('-translate-x-full');
      }
    });
  }
}

// ========== LAZY LOAD GROUPS ==========
function initializeLazyLoading() {
  const lazyGroups = document.querySelectorAll(".lazy-group");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.remove("opacity-0");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  lazyGroups.forEach((el) => observer.observe(el));
}

// ========== PAGE FADE NAVIGATION ==========
function initializePageNavigation() {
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

// ========== CALENDAR + REMINDERS ==========
function initializeCalendar() {
  const calendarEl = document.getElementById("calendar");
  const modal = document.getElementById("reminder-modal");
  const selectedDateEl = document.getElementById("selected-date");
  const reminderInput = document.getElementById("reminder-text");
  const saveBtn = document.getElementById("save-reminder");
  const cancelBtn = document.getElementById("cancel-reminder");
  const username = document.getElementById("client-info")?.dataset.username || "guest";
  let selectedDate = null;

  function renderCalendar() {
    if (!calendarEl) return;
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
    
    let html = weekdays.map(day => `<div class="text-xs font-semibold text-gray-400 py-1">${day}</div>`).join('');
    
    for (let i = 0; i < firstDay; i++) {
      html += `<div class="p-1 text-gray-300"></div>`;
    }

    const userReminders = JSON.parse(localStorage.getItem(`reminders_${username}`)) || {};

    for (let i = 1; i <= daysInMonth; i++) {
      const dateKey = `${year}-${month + 1}-${i}`;
      const hasReminder = userReminders[dateKey];
      const reminderClass = hasReminder ? 'has-reminder' : '';
      html += `
        <div class="calendar-day ${reminderClass} text-sm font-medium py-2 px-1 cursor-pointer hover:bg-indigo-100 rounded-xl transition" data-date="${dateKey}" title="${hasReminder ? userReminders[dateKey] : ''}">
          ${i}
        </div>
      `;
    }
    
    calendarEl.innerHTML = html;
    
    document.querySelectorAll('.calendar-day').forEach(el => {
      el.addEventListener('click', () => {
        const date = el.getAttribute('data-date');
        if (date) {
          selectedDate = date;
          selectedDateEl.textContent = date;
          reminderInput.value = userReminders[date] || "";
          modal.classList.remove("hidden");
        }
      });
    });
  }

  renderCalendar();

  saveBtn?.addEventListener("click", () => {
    if (!selectedDate) return;
    const remindersKey = `reminders_${username}`;
    const allReminders = JSON.parse(localStorage.getItem(remindersKey)) || {};
    if (reminderInput.value.trim() === "") {
      delete allReminders[selectedDate];
    } else {
      allReminders[selectedDate] = reminderInput.value.trim();
    }
    localStorage.setItem(remindersKey, JSON.stringify(allReminders));
    modal.classList.add("hidden");
    renderCalendar();
  });

  cancelBtn?.addEventListener("click", () => {
    modal.classList.add("hidden");
  });
  
  // Close modal on outside click
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.classList.add("hidden");
    }
  });
}

// ========== TO-DO LIST ==========
function initializeTodoList() {
  const todoInput = document.getElementById("todo-input");
  const todoBtn = document.getElementById("todo-add");
  const todoList = document.getElementById("todo-list");
  const username = document.getElementById("client-info")?.dataset.username || "guest";
  const todoKey = `todo_${username}`;

  function escapeHtml(str) {
    return str.replace(/[&<>]/g, function(m) {
      if (m === '&') return '&amp;';
      if (m === '<') return '&lt;';
      if (m === '>') return '&gt;';
      return m;
    });
  }

  function renderTodos() {
    if (!todoList) return;
    const todos = JSON.parse(localStorage.getItem(todoKey)) || [];
    if (todos.length === 0) {
      todoList.innerHTML = '<li class="text-gray-400 text-sm text-center py-4">✨ No tasks — stay productive</li>';
      return;
    }
    
    todoList.innerHTML = todos.map((item, index) => `
      <li class="todo-item" data-index="${index}">
        <span class="flex-1 text-gray-700">${escapeHtml(item)}</span>
        <button class="delete-todo text-gray-400 hover:text-red-500 transition" data-index="${index}">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </li>
    `).join('');
    lucide.createIcons();
  }

  renderTodos();

  todoBtn?.addEventListener("click", () => {
    const val = todoInput.value.trim();
    if (!val) return;
    const todos = JSON.parse(localStorage.getItem(todoKey)) || [];
    todos.push(val);
    localStorage.setItem(todoKey, JSON.stringify(todos));
    todoInput.value = "";
    renderTodos();
  });

  todoInput?.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      todoBtn.click();
    }
  });

  todoList?.addEventListener("click", (e) => {
    const deleteBtn = e.target.closest(".delete-todo");
    if (deleteBtn) {
      const index = deleteBtn.dataset.index;
      const todos = JSON.parse(localStorage.getItem(todoKey)) || [];
      todos.splice(index, 1);
      localStorage.setItem(todoKey, JSON.stringify(todos));
      renderTodos();
    }
  });
}

// ========== AI BUTTON INTERACTIONS ==========
function initializeAICardEffects() {
  const aiCard = document.querySelector('.border-accent-5');
  if (aiCard) {
    aiCard.addEventListener('mouseenter', function(e) {
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          createSparkle(e.clientX, e.clientY);
        }, i * 100);
      }
    });
    
    aiCard.addEventListener('click', function(e) {
      if (e.target.tagName === 'A' || e.target.tagName === 'BUTTON') return;
      const url = this.getAttribute('data-url') || "{{ url_for('learning_path_generator') }}";
      const body = document.getElementById("main-body");
      if (body) {
        body.style.transition = "opacity 0.3s ease";
        body.style.opacity = "0";
        setTimeout(() => {
          window.location.href = url;
        }, 300);
      } else {
        window.location.href = url;
      }
    });
  }
  
  const newBadge = document.querySelector('.bg-indigo-100');
  if (newBadge) {
    setInterval(() => {
      newBadge.style.transform = 'scale(1.1)';
      setTimeout(() => {
        newBadge.style.transform = 'scale(1)';
      }, 200);
    }, 3000);
  }
}

// Sparkle effect function
function createSparkle(x, y) {
  const sparkle = document.createElement('div');
  sparkle.innerHTML = '✨';
  sparkle.style.cssText = `
    position: fixed;
    left: ${x}px;
    top: ${y}px;
    pointer-events: none;
    z-index: 9999;
    font-size: 20px;
    animation: sparkleFloat 1s ease-out forwards;
  `;
  document.body.appendChild(sparkle);
  
  setTimeout(() => {
    sparkle.remove();
  }, 1000);
}

// Add keyframe animation for sparkles
const style = document.createElement('style');
style.textContent = `
  @keyframes sparkleFloat {
    0% {
      opacity: 1;
      transform: translateY(0) rotate(0deg);
    }
    100% {
      opacity: 0;
      transform: translateY(-50px) rotate(20deg);
    }
  }
  .calendar-day {
    background: #f8fafc;
    padding: 0.5rem 0;
    border-radius: 0.75rem;
    font-weight: 500;
    transition: all 0.2s ease;
    cursor: pointer;
  }
  .calendar-day:hover {
    background: #e0e7ff;
    transform: scale(0.96);
  }
  .has-reminder {
    background: #ede9fe;
    color: #6d28d9;
    font-weight: 600;
    position: relative;
  }
  .has-reminder::after {
    content: "●";
    position: absolute;
    font-size: 0.5rem;
    top: 2px;
    right: 6px;
    color: #8b5cf6;
  }
  .todo-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.6rem 0.75rem;
    background: #f9fafc;
    margin-bottom: 0.5rem;
    border-radius: 1rem;
    transition: all 0.2s;
  }
  .todo-item:hover {
    background: #f3f4f6;
  }
`;
document.head.appendChild(style);

// ========== PASSWORD CHANGE MODAL ==========
function initializePasswordModal() {
  const openBtn = document.getElementById("change-password-trigger");
  const modal = document.getElementById("password-modal");
  const cancelBtn = document.getElementById("cancel-password");
  const submitBtn = document.getElementById("submit-password");
  const currentInput = document.getElementById("current-password");
  const newInput = document.getElementById("new-password");
  const confirmInput = document.getElementById("confirm-password");
  const errorBox = document.getElementById("password-error");
  const successBox = document.getElementById("password-success");

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.classList.remove("hidden");
  }

  function showSuccess(message) {
    successBox.textContent = message;
    successBox.classList.remove("hidden");
    setTimeout(() => {
      successBox.classList.add("hidden");
    }, 3000);
  }

  function resetFields() {
    if (currentInput) currentInput.value = "";
    if (newInput) newInput.value = "";
    if (confirmInput) confirmInput.value = "";
    if (errorBox) errorBox.classList.add("hidden");
  }

  openBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    if (modal) modal.classList.remove("hidden");
  });

  cancelBtn?.addEventListener("click", () => {
    if (modal) modal.classList.add("hidden");
    resetFields();
  });

  modal?.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.classList.add("hidden");
      resetFields();
    }
  });

  submitBtn?.addEventListener("click", async () => {
    const current = currentInput?.value.trim() || "";
    const next = newInput?.value.trim() || "";
    const confirm = confirmInput?.value.trim() || "";

    if (!current || !next || !confirm) {
      showError("All fields are required.");
      return;
    }

    if (next !== confirm) {
      showError("New passwords do not match.");
      return;
    }

    if (next.length < 6) {
      showError("Password must be at least 6 characters.");
      return;
    }

    try {
      const response = await fetch("/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ current_password: current, new_password: next }),
      });

      const result = await response.json();
      if (result.success) {
        showSuccess("✓ Password updated successfully!");
        modal.classList.add("hidden");
        resetFields();
      } else {
        showError(result.message || "Invalid current password.");
      }
    } catch (err) {
      showError("Something went wrong. Try again later.");
    }
  });
}
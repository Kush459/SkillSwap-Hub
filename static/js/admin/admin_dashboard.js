// === Admin Dashboard - SkillSwap Hub Premium Theme ===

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
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}" style="color: ${type === 'success' ? '#10b981' : '#ef4444'};"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// === User Activity Chart (Bar Chart) ===
document.addEventListener("DOMContentLoaded", function () {
    const ctx = document.getElementById('userActivityChart');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: window.chartLabels || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [
                {
                    label: 'Registered',
                    data: window.chartRegistered || [12, 19, 15, 17, 14, 18],
                    backgroundColor: 'rgba(79, 70, 229, 0.7)',
                    borderRadius: 8
                },
                {
                    label: 'Active',
                    data: window.chartActive || [8, 12, 10, 13, 11, 15],
                    backgroundColor: 'rgba(16, 185, 129, 0.7)',
                    borderRadius: 8
                },
                {
                    label: 'Inactive',
                    data: window.chartInactive || [4, 7, 5, 4, 3, 3],
                    backgroundColor: 'rgba(239, 68, 68, 0.7)',
                    borderRadius: 8
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        font: { family: 'Inter', size: 12 }
                    }
                },
                tooltip: {
                    backgroundColor: '#1e293b',
                    titleColor: '#f1f5f9',
                    bodyColor: '#cbd5e1'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: '#e2e8f0' },
                    ticks: { stepSize: 1, font: { family: 'Inter', size: 11 } }
                },
                x: {
                    grid: { display: false },
                    ticks: { font: { family: 'Inter', size: 11 } }
                }
            }
        }
    });
});

// === Skill Trend Chart (Line Chart) ===
document.addEventListener("DOMContentLoaded", function () {
    const ctx = document.getElementById("skillTrendChart");
    if (!ctx) return;

    const labels = window.monthLabels || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const trends = window.skillTrends || {};

    const colors = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
    const datasets = Object.entries(trends).map(([skill, data], index) => ({
        label: skill.charAt(0).toUpperCase() + skill.slice(1),
        data: data,
        fill: false,
        borderColor: colors[index % colors.length],
        backgroundColor: colors[index % colors.length] + '20',
        tension: 0.3,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: colors[index % colors.length]
    }));

    new Chart(ctx, {
        type: 'line',
        data: { labels: labels, datasets: datasets },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'top',
                    labels: { font: { family: 'Inter', size: 12 } }
                },
                tooltip: {
                    backgroundColor: '#1e293b',
                    titleColor: '#f1f5f9',
                    bodyColor: '#cbd5e1'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { precision: 0, font: { family: 'Inter', size: 11 } },
                    grid: { color: '#e2e8f0' }
                },
                x: {
                    grid: { display: false },
                    ticks: { font: { family: 'Inter', size: 11 } }
                }
            }
        }
    });
});

// === Login Heatmap Chart ===
document.addEventListener("DOMContentLoaded", function () {
    const ctx = document.getElementById("loginHeatmapChart");
    if (!ctx || !window.heatmapData) return;

    const data = window.heatmapData;
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const matrixData = [];

    for (let day = 0; day < 7; day++) {
        for (let hour = 0; hour < 24; hour++) {
            matrixData.push({
                x: hour,
                y: day,
                v: data && data[day] ? data[day][hour] || 0 : Math.floor(Math.random() * 15)
            });
        }
    }

    new Chart(ctx, {
        type: 'matrix',
        data: {
            datasets: [{
                label: 'Login Activity',
                data: matrixData,
                backgroundColor(context) {
                    const value = context.dataset.data[context.dataIndex].v;
                    if (value > 10) return '#1e3a8a';
                    if (value > 5) return '#3b82f6';
                    if (value > 0) return '#93c5fd';
                    return '#e5e7eb';
                },
                borderWidth: 1,
                borderColor: '#ffffff',
                width: ({ chart }) => (chart.chartArea?.width / 24) - 2,
                height: ({ chart }) => (chart.chartArea?.height / 7) - 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        title: (context) => {
                            const dataPoint = context[0].raw;
                            return `Day: ${days[dataPoint.y]}, Hour: ${dataPoint.x}:00`;
                        },
                        label: (context) => `Logins: ${context.raw.v}`
                    },
                    backgroundColor: '#1e293b',
                    titleColor: '#f1f5f9',
                    bodyColor: '#cbd5e1'
                }
            },
            scales: {
                x: {
                    type: 'linear',
                    position: 'bottom',
                    ticks: {
                        stepSize: 2,
                        callback: (val) => `${val}:00`,
                        font: { family: 'Inter', size: 10 }
                    },
                    title: {
                        display: true,
                        text: 'Hour of Day',
                        font: { family: 'Inter', size: 11, weight: 'bold' },
                        color: '#64748b'
                    },
                    grid: { display: false }
                },
                y: {
                    type: 'linear',
                    ticks: {
                        callback: (val) => days[val],
                        font: { family: 'Inter', size: 10 }
                    },
                    title: {
                        display: true,
                        text: 'Day of Week',
                        font: { family: 'Inter', size: 11, weight: 'bold' },
                        color: '#64748b'
                    },
                    grid: { display: false }
                }
            }
        }
    });
});

// === Top Clients Pie Chart ===
document.addEventListener("DOMContentLoaded", function () {
    const pieCtx = document.getElementById("topClientsPieChart");
    if (!pieCtx) return;

    const pieLabels = window.pieLabels || ['Client A', 'Client B', 'Client C', 'Client D', 'Client E'];
    const pieValues = window.pieValues || [25, 20, 15, 12, 10];

    new Chart(pieCtx, {
        type: "doughnut",
        data: {
            labels: pieLabels,
            datasets: [{
                data: pieValues,
                backgroundColor: ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
                borderWidth: 2,
                borderColor: '#ffffff',
                borderRadius: 8,
                spacing: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            cutout: '60%',
            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        font: { family: 'Inter', size: 11 },
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    backgroundColor: '#1e293b',
                    titleColor: '#f1f5f9',
                    bodyColor: '#cbd5e1',
                    callbacks: {
                        label: (context) => `${context.label}: ${context.raw} logins`
                    }
                }
            }
        }
    });
});

// Add animation keyframes for toast
const style = document.createElement('style');
style.innerHTML = `
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100px);
        }
    }
    
    .toast-notification {
        position: fixed;
        bottom: 24px;
        right: 24px;
        background: #1e293b;
        border-left: 4px solid #4f46e5;
        padding: 14px 20px;
        border-radius: 12px;
        color: white;
        display: flex;
        align-items: center;
        gap: 12px;
        z-index: 1000;
        animation: slideInRight 0.3s ease-out;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        font-family: 'Inter', sans-serif;
        font-size: 0.875rem;
    }
    
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
`;
document.head.appendChild(style);

console.log('Admin Dashboard loaded successfully!');
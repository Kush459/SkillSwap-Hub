document.addEventListener('DOMContentLoaded', () => {

    // =========================
    // 1. Auto-scroll chat preview
    // =========================
    const chatBox = document.querySelector('.chat-box');
    if (chatBox) {
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    // =========================
    // 2. Confirm before removing member
    // =========================
    const kickForms = document.querySelectorAll('form[action*="remove_group_member"]');
    kickForms.forEach(form => {
        form.addEventListener('submit', (e) => {
            const confirmed = confirm("Are you sure you want to kick this member?");
            if (!confirmed) {
                e.preventDefault();
            }
        });
    });

    // =========================
    // 3. Highlight latest message
    // =========================
    const messages = document.querySelectorAll('.message-block');
    if (messages.length > 0) {
        const last = messages[messages.length - 1];
        last.classList.add('animate-highlight');

        setTimeout(() => {
            last.classList.remove('animate-highlight');
        }, 1500);
    }


});
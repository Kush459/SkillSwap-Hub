document.addEventListener("DOMContentLoaded", function () {

    feather.replace(); // ✅ ADD THIS HERE

    const form = document.querySelector("form");
    const username = document.querySelector("input[name='username']");
    const toggleBtn = document.querySelector("#togglePin");
    const pin = document.querySelector("#pinInput");

    let isVisible = false;

    form.addEventListener("submit", function (e) {
        let hasError = false;

        [username, pin].forEach((input) => {
            input.classList.remove("input-error");
            if (!input.value.trim()) {
                input.classList.add("input-error");
                hasError = true;
            }
        });

        if (hasError) e.preventDefault();
    });

    toggleBtn.addEventListener("click", () => {
        isVisible = !isVisible;
        pin.type = isVisible ? "text" : "password";

        toggleBtn.innerHTML = `<i data-feather="${isVisible ? 'eye-off' : 'eye'}"></i>`;
        feather.replace();
    });
});
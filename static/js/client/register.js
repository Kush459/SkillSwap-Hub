// === Client Registration Page - SkillSwap Hub Premium Theme ===

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById('registerForm');
    const submitBtn = document.getElementById('submitBtn');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');

    // Get all input elements
    const nameInput = document.getElementById('nameInput');
    const ageInput = document.getElementById('ageInput');
    const genderSelect = document.getElementById('genderSelect');
    const aadharInput = document.getElementById('aadharInput');
    const phoneInput = document.getElementById('phoneInput');
    const addressInput = document.getElementById('addressInput');
    const usernameInput = document.getElementById('usernameInput');
    const pinInput = document.getElementById('pinInput');
    const teachSkillsInput = document.getElementById('teachSkillsInput');
    const learnSkillsInput = document.getElementById('learnSkillsInput');

    // PIN strength bar
    const pinStrengthBar = document.getElementById('pinStrengthBar');

    // Show toast function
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

    // Validation functions
    function validateName(name) {
        if (!name.trim()) return 'Name is required';
        if (name.length < 2) return 'Name must be at least 2 characters';
        if (name.length > 50) return 'Name must be less than 50 characters';
        if (!/^[a-zA-Z\s\-']+$/.test(name)) return 'Name can only contain letters, spaces, hyphens, and apostrophes';
        return '';
    }

    function validateAge(age) {
        const ageNum = parseInt(age);
        if (!age) return 'Age is required';
        if (isNaN(ageNum)) return 'Age must be a number';
        if (ageNum < 18) return 'You must be at least 18 years old';
        if (ageNum > 100) return 'Age must be less than 100';
        return '';
    }

    function validateGender(gender) {
        if (!gender) return 'Please select a gender';
        return '';
    }

    function validateAadhar(aadhar) {
        if (!aadhar) return 'Aadhar number is required';
        if (!/^\d{12}$/.test(aadhar)) return 'Aadhar must be a 12-digit number';
        return '';
    }

    function validatePhone(phone) {
        if (!phone) return 'Phone number is required';
        if (!/^\d{10}$/.test(phone)) return 'Phone must be a 10-digit number';
        return '';
    }

    function validateAddress(address) {
        if (!address.trim()) return 'Address is required';
        if (address.length < 5) return 'Address must be at least 5 characters';
        if (address.length > 200) return 'Address must be less than 200 characters';
        return '';
    }

    function validateUsername(username) {
        if (!username.trim()) return 'Username is required';
        if (username.length < 3) return 'Username must be at least 3 characters';
        if (username.length > 30) return 'Username must be less than 30 characters';
        if (!/^[a-zA-Z0-9_]+$/.test(username)) return 'Username can only contain letters, numbers, and underscores';
        return '';
    }

    function validatePin(pin) {
        if (!pin) return 'PIN is required';
        if (!/^\d{4,8}$/.test(pin)) return 'PIN must be 4-8 digits long';
        return '';
    }

    // Real-time validation
    function validateField(field, validator, errorElement) {
        const value = field.value;
        const error = validator(value);
        if (error) {
            errorElement.textContent = error;
            field.classList.add('error');
            return false;
        } else {
            errorElement.textContent = '';
            field.classList.remove('error');
            return true;
        }
    }

    // PIN strength indicator
    function updatePinStrength() {
        const pin = pinInput.value;
        const length = pin.length;
        
        if (length === 0) {
            pinStrengthBar.className = 'pin-strength-bar';
        } else if (length < 4) {
            pinStrengthBar.className = 'pin-strength-bar weak';
        } else if (length <= 6) {
            pinStrengthBar.className = 'pin-strength-bar medium';
        } else {
            pinStrengthBar.className = 'pin-strength-bar strong';
        }
    }

    // Add real-time validation listeners
    nameInput.addEventListener('input', () => {
        validateField(nameInput, validateName, document.getElementById('nameError'));
    });

    ageInput.addEventListener('input', () => {
        validateField(ageInput, validateAge, document.getElementById('ageError'));
    });

    genderSelect.addEventListener('change', () => {
        validateField(genderSelect, validateGender, document.getElementById('genderError'));
    });

    aadharInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 12) value = value.slice(0, 12);
        e.target.value = value;
        validateField(aadharInput, validateAadhar, document.getElementById('aadharError'));
    });

    phoneInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 10) value = value.slice(0, 10);
        e.target.value = value;
        validateField(phoneInput, validatePhone, document.getElementById('phoneError'));
    });

    addressInput.addEventListener('input', () => {
        validateField(addressInput, validateAddress, document.getElementById('addressError'));
    });

    usernameInput.addEventListener('input', () => {
        validateField(usernameInput, validateUsername, document.getElementById('usernameError'));
    });

    pinInput.addEventListener('input', () => {
        let value = pinInput.value.replace(/\D/g, '');
        if (value.length > 8) value = value.slice(0, 8);
        pinInput.value = value;
        validateField(pinInput, validatePin, document.getElementById('pinError'));
        updatePinStrength();
    });

    // Format name on blur (capitalize)
    nameInput.addEventListener('blur', () => {
        let value = nameInput.value;
        if (value) {
            value = value.split(' ').map(word => 
                word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
            ).join(' ');
            nameInput.value = value;
        }
    });

    // Form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Validate all fields
        const isNameValid = validateField(nameInput, validateName, document.getElementById('nameError'));
        const isAgeValid = validateField(ageInput, validateAge, document.getElementById('ageError'));
        const isGenderValid = validateField(genderSelect, validateGender, document.getElementById('genderError'));
        const isAadharValid = validateField(aadharInput, validateAadhar, document.getElementById('aadharError'));
        const isPhoneValid = validateField(phoneInput, validatePhone, document.getElementById('phoneError'));
        const isAddressValid = validateField(addressInput, validateAddress, document.getElementById('addressError'));
        const isUsernameValid = validateField(usernameInput, validateUsername, document.getElementById('usernameError'));
        const isPinValid = validateField(pinInput, validatePin, document.getElementById('pinError'));
        
        if (!isNameValid || !isAgeValid || !isGenderValid || !isAadharValid || 
            !isPhoneValid || !isAddressValid || !isUsernameValid || !isPinValid) {
            showToast('Please fix the errors before submitting', true);
            return;
        }
        
        // Show loading state
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Registering...';
        submitBtn.disabled = true;
        
        // Submit form data
        const formData = new FormData(form);
        
        try {
            const response = await fetch(window.location.href, {
                method: 'POST',
                body: formData,
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });
            
            const result = await response.json();
            
            if (result.success) {
                showToast('Registration successful! Redirecting to login...');
                setTimeout(() => {
                    window.location.href = result.redirect || '/client_login';
                }, 1500);
            } else {
                showToast(result.error || 'Registration failed. Please try again.', true);
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        } catch (error) {
            console.error('Error:', error);
            showToast('Network error. Please try again.', true);
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });

    // Animation on load
    const container = document.querySelector('.register-container');
    if (container) {
        container.style.opacity = '0';
        container.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            container.style.opacity = '1';
            container.style.transform = 'translateY(0)';
        }, 100);
    }
    
    console.log('Client Registration page loaded successfully!');
});

const API_BASE = "/api/v1";
let verificationId = null;

document.addEventListener("DOMContentLoaded", () => {

    const loginSection = document.getElementById("loginSection");
    const verifySection = document.getElementById("verifySection");

    const loginForm = document.getElementById("loginOtpForm");
    const verifyForm = document.getElementById("verifyOtpForm");

    const mobileInput = document.getElementById("mobile");
    const passwordInput = document.getElementById("password");

    const togglePassword = document.getElementById("togglePassword");
    const otpInputs = document.querySelectorAll(".otp-input");

    const maskedMobile = document.getElementById("maskedMobile");
    const otpMessage = document.getElementById("otpMessage");

    const resendOtp = document.getElementById("resendOtp");
    const timerDisplay = document.getElementById("timer");

    const changeNumber = document.getElementById("changeNumber");

    const mobileError = document.getElementById("mobileError");
    const passwordError = document.getElementById("passwordError");

    let countdown;
    let remainingSeconds = 60;
    let isSending = false;
    let isVerifying = false;

    // Mobile input
    mobileInput.addEventListener("input", () => {

        mobileInput.value = mobileInput.value
            .replace(/\D/g, "")
            .slice(0, 10);

        clearFieldError(mobileInput, mobileError);

    });

    // Password input
    passwordInput.addEventListener("input", () => {
        clearFieldError(passwordInput, passwordError);
    });

    // Show / Hide Password
    togglePassword.addEventListener("click", () => {

        const isPassword = passwordInput.type === "password";

        passwordInput.type = isPassword ? "text" : "password";

        togglePassword.innerHTML = isPassword
            ? '<i class="bi bi-eye-slash"></i>'
            : '<i class="bi bi-eye"></i>';

    });

    // Inline field validation
    function showFieldError(input, errorElement, message) {

        input.classList.add("input-invalid");
        errorElement.textContent = message;

    }

    function clearFieldError(input, errorElement) {

        input.classList.remove("input-invalid");
        errorElement.textContent = "";

    }

    function clearLoginErrors() {

        clearFieldError(mobileInput, mobileError);
        clearFieldError(passwordInput, passwordError);

    }

    // OTP message
    function showMessage(message, isError = true) {

        otpMessage.textContent = message;
        otpMessage.style.color = isError ? "#dc3545" : "#198754";

    }

    // Start OTP timer
    function startTimer() {

        clearInterval(countdown);

        remainingSeconds = 60;
        resendOtp.disabled = true;

        updateTimer();

        countdown = setInterval(() => {

            remainingSeconds--;
            updateTimer();

            if (remainingSeconds <= 0) {

                clearInterval(countdown);

                resendOtp.disabled = false;
                resendOtp.textContent = "Resend OTP";

            }

        }, 1000);

    }

    // Update timer
    function updateTimer() {

        timerDisplay.textContent = remainingSeconds;

        resendOtp.innerHTML =
            `Resend in <span id="timer">${remainingSeconds}</span>s`;

    }

    // Send OTP
    async function sendOTP() {

        const mobile = mobileInput.value.trim();
        const password = passwordInput.value;

        clearLoginErrors();

        if (!/^[6-9]\d{9}$/.test(mobile)) {

            showFieldError(
                mobileInput,
                mobileError,
                "Enter a valid 10-digit mobile number."
            );

            mobileInput.focus();
            return false;

        }

        if (!password.trim()) {

            showFieldError(
                passwordInput,
                passwordError,
                "Please enter your password."
            );

            passwordInput.focus();
            return false;

        }

        if (isSending) return false;

        isSending = true;

        const submitButton = loginForm.querySelector('[type="submit"]');

        if (submitButton) submitButton.disabled = true;

        try {

            const response = await fetch(`${API_BASE}/otp/send`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                credentials: "include",

                body: JSON.stringify({
                    phone: mobile,
                    password: password
                })

            });

            const data = await response.json();

            // Backend returns status, not success
            if (!response.ok || !data.status) {

                throw new Error(
                    data.message || "Unable to send OTP."
                );

            }

            if (!data.verificationId) {

                throw new Error(
                    "Verification ID was not received from server."
                );

            }

            verificationId = data.verificationId;

            maskedMobile.textContent =
                `+91 ${mobile.slice(0, 2)}XXXXXX${mobile.slice(-2)}`;

            // Switch to OTP section
            loginSection.classList.add("d-none");

            verifySection.classList.remove("d-none");

            otpInputs.forEach(input => input.value = "");

            showMessage("OTP sent successfully.", false);

            startTimer();

            otpInputs[0].focus();

            return true;

        } catch (error) {

            console.error("Send OTP error:", error);

            showFieldError(
                mobileInput,
                mobileError,
                error.message || "Unable to send OTP."
            );

            return false;

        } finally {

            isSending = false;

            if (submitButton) submitButton.disabled = false;

        }

    }

    // Login form submission
    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        await sendOTP();

    });

    // OTP input navigation
    otpInputs.forEach((input, index) => {

        input.addEventListener("input", () => {

            input.value = input.value
                .replace(/\D/g, "")
                .slice(0, 1);

            if (input.value && index < otpInputs.length - 1) {

                otpInputs[index + 1].focus();

            }

        });

        // Backspace and arrow navigation
        input.addEventListener("keydown", (event) => {

            if (
                event.key === "Backspace" &&
                !input.value &&
                index > 0
            ) {

                otpInputs[index - 1].focus();

            }

            if (event.key === "ArrowLeft" && index > 0) {

                otpInputs[index - 1].focus();

            }

            if (
                event.key === "ArrowRight" &&
                index < otpInputs.length - 1
            ) {

                otpInputs[index + 1].focus();

            }

        });

        // Paste complete OTP
        input.addEventListener("paste", (event) => {

            event.preventDefault();

            const pastedData = event.clipboardData
                .getData("text")
                .replace(/\D/g, "")
                .slice(0, 6);

            pastedData.split("").forEach((digit, i) => {

                otpInputs[i].value = digit;

            });

            if (pastedData.length === 6) {

                otpInputs[5].focus();

            } else {

                otpInputs[pastedData.length]?.focus();

            }

        });

    });

    // Verify OTP
    async function verifyOTP() {

        const otp = Array.from(otpInputs)
            .map(input => input.value)
            .join("");

        if (!verificationId) {

            showMessage("Please request a new OTP.");
            return;

        }

        if (!/^\d{6}$/.test(otp)) {

            showMessage("Please enter the complete 6-digit OTP.");
            return;

        }

        if (isVerifying) return;

        isVerifying = true;

        const submitButton = verifyForm.querySelector('[type="submit"]');

        if (submitButton) submitButton.disabled = true;

        try {

            const response = await fetch(`${API_BASE}/otp/verify`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                credentials: "include",

                body: JSON.stringify({
                    verificationId: verificationId,
                    code: otp
                })

            });

            const data = await response.json();

            // Backend returns status, not success
            if (!response.ok || !data.status) {

                throw new Error(
                    data.message || "OTP verification failed."
                );

            }

            verificationId = null;

            clearInterval(countdown);

            showMessage("Login successful.", false);

            // Role-based dashboard redirect
            if (data.role === "admin") {

                window.location.href = "/admin.html";

            } else if (data.role === "faculty") {

                window.location.href = "/faculty.html";

            } else if (data.role === "user") {

                window.location.href = "/users.html";

            } else {

                throw new Error("Invalid account role received.");

            }

        } catch (error) {

            console.error("OTP verification error:", error);

            showMessage(
                error.message || "OTP verification failed."
            );

        } finally {

            isVerifying = false;

            if (submitButton) submitButton.disabled = false;

        }

    }

    // Verify form submission
    verifyForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        await verifyOTP();

    });

    // Resend OTP
    resendOtp.addEventListener("click", async () => {

        if (resendOtp.disabled || isSending) return;

        otpInputs.forEach(input => input.value = "");

        showMessage("");

        const sent = await sendOTP();

        if (sent) {

            otpInputs[0].focus();

        }

    });

    // Change mobile number
    changeNumber.addEventListener("click", () => {

        clearInterval(countdown);

        verificationId = null;

        verifySection.classList.add("d-none");

        loginSection.classList.remove("d-none");

        otpInputs.forEach(input => input.value = "");

        showMessage("");

        clearLoginErrors();

        resendOtp.disabled = true;

        mobileInput.focus();

    });

});

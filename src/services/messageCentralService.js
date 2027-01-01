
const BASE_URL = "https://cpaas.messagecentral.com";

async function sendOTP(mobileNumber) {
    const params = new URLSearchParams({
        countryCode: "91",
        customerId: process.env.MESSAGE_CENTRAL_CUSTOMER_ID,
        flowType: "SMS",
        mobileNumber,
        otpLength: "6"
    });

    const response = await fetch(
        `${BASE_URL}/verification/v3/send?${params}`,
        {
            method: "POST",
            headers: {
                authToken: process.env.MESSAGE_CENTRAL_AUTH_TOKEN
            }
        }
    );

    const data = await response.json();

    if (!response.ok || Number(data.responseCode) !== 200) {
        const error = new Error(
            data.message || "OTP sending failed."
        );

        error.responseCode = Number(data.responseCode);
        error.responseData = data;
        error.httpStatus = response.status;

        throw error;
    }

    return data;
}

async function verifyOTP(verificationId, code) {
    const params = new URLSearchParams({
        verificationId,
        code
    });

    const response = await fetch(
        `${BASE_URL}/verification/v3/validateOtp?${params}`,
        {
            method: "GET",
            headers: {
                authToken: process.env.MESSAGE_CENTRAL_AUTH_TOKEN
            }
        }
    );

    const data = await response.json();

    if (!response.ok || Number(data.responseCode) !== 200) {
        const error = new Error(
            data.message || "OTP verification failed."
        );

        error.responseCode = Number(data.responseCode);
        error.responseData = data;
        error.httpStatus = response.status;

        throw error;
    }

    return data;
}

module.exports = {
    sendOTP,
    verifyOTP
};

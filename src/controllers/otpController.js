const User = require("../models/userModel");
const Faculty = require("../models/faculty.js");
const Admin = require("../models/adminModel");

const bcrypt = require("bcrypt");
const {
    sendOTP,
    verifyOTP
} = require("../services/messageCentralService");

const { redisClient } = require("../utils/redis.js");

// Find account using the unique phone number.
const findAccountByPhone = async (phone) => {
    const models = [User, Faculty, Admin];

    for (const Model of models) {
        const account = await Model.findOne({ phone });

        if (account) {
            return account;
        }
    }

    return null;
};

// Send OTP after validating phone number and password.

const sendLoginOTP = async (req, res) => {
    try {
        const { phone, password } = req.body;

        if (!phone || !password) {
            return res.status(400).json({
                status: false,
                message: "Phone number and password are required."
            });
        }

        const account = await findAccountByPhone(phone);

        if (!account) {
            return res.status(400).json({
                status: false,
                message: "Account not found."
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            account.password
        );

        if (!passwordMatch) {
            return res.status(400).json({
                status: false,
                message: "Incorrect password."
            });
        }

        const phoneKey = `edunest:otp:phone:${phone}`;

        let verificationId;

        try {
            const otpResponse = await sendOTP(phone);
            verificationId = otpResponse.data?.verificationId;

        } catch (error) {

            // Reuse the existing verification request if one is active.
            if (error.responseCode === 506) {
                verificationId = await redisClient.get(phoneKey);

                if (!verificationId) {
                    return res.status(409).json({
                        status: false,
                        message: "An OTP request already exists. Please use the previously sent OTP or wait before requesting another."
                    });
                }
            } else {
                throw error;
            }
        }

        if (!verificationId) {
            return res.status(502).json({
                status: false,
                message: "Verification ID was not received."
            });
        }

        await redisClient.set(
            `edunest:otp:${verificationId}`,
            JSON.stringify({
                userId: account._id.toString(),
                phone
            }),
            { EX: 300 }
        );

        // Keep the verification ID associated with the phone temporarily.
        await redisClient.set(
            phoneKey,
            verificationId,
            { EX: 300 }
        );

        return res.status(200).json({
            status: true,
            message: "OTP sent successfully. Please check your phone.",
            verificationId
        });

    } catch (error) {
        console.error("Send login OTP error:", error);

        return res.status(500).json({
            status: false,
            message: "Unable to send OTP. Please try again."
        });
    }
};


// Verify OTP and create the same session used by normal login.
const verifyLoginOTP = async (req, res) => {
    try {
        const { verificationId, code } = req.body;

        if (!verificationId || !code) {
            return res.status(400).json({
                status: false,
                message: "Verification ID and OTP are required."
            });
        }

        const storedData = await redisClient.get(
            `edunest:otp:${verificationId}`
        );

        if (!storedData) {
            return res.status(400).json({
                status: false,
                message: "OTP session expired. Please request a new OTP."
            });
        }

        const { userId, phone } = JSON.parse(storedData);

        const otpResponse = await verifyOTP(verificationId, code);

        /*
          IMPORTANT:
          This status check must match the actual response returned
          by your Message Central verifyOTP() service.
        */
        const isVerified =
            otpResponse.data?.verificationStatus === "VERIFICATION_COMPLETED";

        if (!isVerified) {
            return res.status(400).json({
                status: false,
                message: "Invalid or expired OTP."
            });
        }

        const models = [User, Faculty, Admin];
        let account = null;

        for (const Model of models) {
            account = await Model.findById(userId);

            if (account) break;
        }

        if (!account || account.phone !== phone) {
            await redisClient.del(`edunest:otp:${verificationId}`);

            return res.status(401).json({
                status: false,
                message: "Account verification failed."
            });
        }

        req.session.regenerate((error) => {
            if (error) {
                console.error("OTP session regenerate error:", error);

                return res.status(500).json({
                    status: false,
                    message: "Unable to create session."
                });
            }

            req.session.user = {
                id: account._id.toString(),
                name: account.name,
                email: account.email,
                role: account.role
            };

            req.session.save(async (error) => {
                if (error) {
                    console.error("OTP session save error:", error);

                    return res.status(500).json({
                        status: false,
                        message: "Unable to save session."
                    });
                }

                await redisClient.del(
    `edunest:otp:${verificationId}`,
    `edunest:otp:phone:${phone}`
);

                return res.status(200).json({
                    status: true,
                    message: "Login successful.",
                    role: account.role
                });
            });
        });

    } catch (error) {
        console.error("Verify login OTP error:", error);

        return res.status(500).json({
            status: false,
            message: "Unable to verify OTP."
        });
    }
};

module.exports = {
    sendLoginOTP,
    verifyLoginOTP
};
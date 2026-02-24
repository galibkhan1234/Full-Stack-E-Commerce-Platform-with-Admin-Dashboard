import crypto from "crypto";
import { generateOtp } from "../utils/generateOtp.js";
import { sendEmail } from "../utils/sendEmail.js";

export const sendEmailOtp = async (req, res) => {
  const user = req.user;

  const otp = generateOtp();

  const hashedOtp = crypto
    .createHash("sha256")
    .update(otp)
    .digest("hex");

  user.emailOtp = hashedOtp;
  user.emailOtpExpires = Date.now() + 10 * 60 * 1000; // 10 min

  await user.save();

  await sendEmail(
    user.email,
    "Email Verification OTP",
    `<h2>Your OTP is ${otp}</h2><p>Valid for 10 minutes</p>`
  );

  res.status(200).json({ message: "OTP sent to email" });
};

export const verifyEmailOtp = async (req, res) => {
  const { otp } = req.body;
  const user = req.user;

  const hashedOtp = crypto
    .createHash("sha256")
    .update(otp)
    .digest("hex");

  if (
    user.emailOtp !== hashedOtp ||
    user.emailOtpExpires < Date.now()
  ) {
    return res.status(400).json({ message: "Invalid or expired OTP" });
  }

  user.emailVerified = true;
  user.emailOtp = undefined;
  user.emailOtpExpires = undefined;

  await user.save();

  res.status(200).json({ message: "Email verified successfully" });
};

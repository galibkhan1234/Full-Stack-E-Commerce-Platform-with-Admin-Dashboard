import crypto from "crypto";
import twilio from "twilio";
import { generateOtp } from "../utils/generateOtp.js";

const client = twilio(
  process.env.TWILIO_SID,
  process.env.TWILIO_AUTH_TOKEN
);

export const sendPhoneOtp = async (req, res) => {
  const { phone } = req.body;
  const user = req.user;

  const otp = generateOtp();

  const hashedOtp = crypto
    .createHash("sha256")
    .update(otp)
    .digest("hex");

  user.phone = phone;
  user.phoneOtp = hashedOtp;
  user.phoneOtpExpires = Date.now() + 5 * 60 * 1000;

  await user.save();

  await client.messages.create({
    body: `Your OTP is ${otp}`,
    from: process.env.TWILIO_PHONE,
    to: phone
  });

  res.json({ message: "OTP sent to phone" });
};

export const verifyPhoneOtp = async (req, res) => {
  const { otp } = req.body;
  const user = req.user;

  const hashedOtp = crypto
    .createHash("sha256")
    .update(otp)
    .digest("hex");

  if (
    user.phoneOtp !== hashedOtp ||
    user.phoneOtpExpires < Date.now()
  ) {
    return res.status(400).json({ message: "Invalid or expired OTP" });
  }

  user.phoneVerified = true;
  user.phoneOtp = undefined;
  user.phoneOtpExpires = undefined;

  await user.save();

  res.json({ message: "Phone verified successfully" });
};

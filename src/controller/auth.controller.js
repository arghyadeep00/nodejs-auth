import jwt from "jsonwebtoken";
import userModel from "../model/user.model.js";
import config from "../config/config.js";
import bcrypt from "bcrypt";
import { generateOtp } from "../utils/generateOtp.js";
import { otpFormat } from "../utils/otpFormat.js";
import sessionModel from "../model/session.model.js";
import crypto from "crypto";
import otpModel from "../model/otp.model.js";
import { sendEmail } from "../services/email.service.js";

export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const chekUser = await userModel.findOne({
      $or: [{ username, email }],
    });

    if (chekUser) {
      return res.status(409).json({
        success: false,
        message: "User alrady exist",
      });
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const user = await userModel.create({
      username,
      email,
      password: hashPassword,
    });

    const otp = generateOtp();
    const html = otpFormat(otp);

    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

    await otpModel.create({
      email,
      user: user._id,
      otpHash
    });
    await sendEmail(email, "OTP verification", `Your otp code is ${otp}`, html);

    return res.status(201).json({
      success: true,
      message: "User register successfylly",
      user: {
        username: user.username,
        email: user.email,
        verified: user.verified,
      },
    });
  } catch (error) {}
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }
    // if (!user.verified) {
    //   return res.status(401).json({
    //     success: false,
    //     message: "Email not verified",
    //   });
    // }
    const comparePassword = await bcrypt.compare(password, user.password);
    if (!comparePassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const refreshToken = jwt.sign(
      {
        id: user.id,
      },
      config.JWT_SECRET,
      {
        expiresIn: "7d",
      },
    );

    const refreshTokenHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    const session = await sessionModel.create({
      userId: user.id,
      refreshTokenHash,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    });

    const accessToken = jwt.sign(
      {
        id: user.id,
        sessionId: session._id,
      },
      config.JWT_SECRET,

      {
        expiresIn: "15m",
      },
    );

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 100,
    });

    return res.status(200).json({
      message: "Logged in successfylly",
      user: {
        username: user.username,
        email: user.email,
      },
      accessToken,
    });
  } catch (error) {}
};

export const getMe = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(400).json({
        success: false,
        message: "token not provided",
      });
    }

    const decoded = jwt.verify(token, config.JWT_SECRET);
    const user = await userModel.findById(decoded.id);

    return res.status(200).json({
      success: true,
      message: "User fetch success",
      user: {
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {}
};

export const refreshToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: "Invalid token generation",
      });
    }

    const decoded = jwt.verify(refreshToken, config.JWT_SECRET);

    const refreshTokenHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    const session = await sessionModel.findOne({
      refreshTokenHash,
      revoked: false,
    });

    if (!session) {
      return res.status(400).json({
        success: false,
        message: "Invalid refresh token",
      });
    }

    const accessToken = jwt.sign({ id: decoded.id }, config.JWT_SECRET, {
      expiresIn: "15m",
    });

    const newRefreshToken = jwt.sign({ id: decoded.id }, config.JWT_SECRET, {
      expiresIn: "7d",
    });

    const newRefreshTokenHash = crypto
      .createHash("sha256")
      .update(newRefreshToken)
      .digest("hex");

    session.refreshTokenHash = newRefreshTokenHash;
    await session.save();

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res.status(200).json({
      message: "Access token refresh successfully",
      accessToken,
    });
  } catch (error) {}
};

export const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: "Refresh token not found",
      });
    }

    const refreshTokenHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    const session = await sessionModel.findOne({
      refreshTokenHash,
      revoked: false,
    });

    if (!session) {
      return res.status(400).json({
        success: false,
        message: "Invalid refresh token",
      });
    }

    session.revoked = true;
    await session.save();

    res.clearCookie("refreshToken");

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {}
};

export const logoutAll = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(400).json({
        message: "Refresh token not found",
      });
    }
    const decoded = jwt.verify(refreshToken, config.JWT_SECRET);

    await sessionModel.updateMany(
      {
        userId: decoded.id,
        revoked: false,
      },
      {
        revoked: true,
      },
    );
    res.clearCookie("refreshToken");
    res.status(200).json({
      success: true,
      message: "Logged out from all devices successfylly",
    });
  } catch (error) {}
};

export const verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
    const otpUser = await otpModel.findOne({ email, otpHash });

    if (!otpUser) {
      return res.status(400).json({
        success: false,
        message: "Invalid otp",
      });
    }

    const updateUser = await userModel.findByIdAndUpdate(otpUser.user, {
      verified: true,
    });

    await otpModel.deleteMany({
      user: otpUser.user,
    });

    return res.status(200).json({
      success: true,
      message: "OTP verified",
      user: {
        username: updateUser.username,
        email: updateUser.email,
      },
    });
  } catch (error) {}
};

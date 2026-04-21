import {prisma} from "../utils/prisma.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export async function registerUser(data: any) {
  const { name, email, password } = data;

  // cek user sudah ada
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    throw new Error("Email already registered");
  }

  // hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // simpan ke DB
  const user = await prisma.user.create({
    data: {
        name,
        email,
        password: hashedPassword
    }
  });

  return {
    message: "Register success",
    user: {
      id: user.id,
      email: user.email
    }
  };
}

export async function loginUser(data: any) {
  const { email, password } = data;

  // 1. cek user
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    throw new Error("Invalid email or password");
  }

  // 2. cek password
  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    throw new Error("Invalid email or password");
  }

  // 3. generate access token
  const accessToken = jwt.sign({ userId: user.id }, process.env.JWT_ACCESS_SECRET as string,{ expiresIn: "15m" });

  // 4. generate refresh token
  const refreshToken = jwt.sign(
    { userId: user.id },
    process.env.JWT_REFRESH_SECRET as string,
    { expiresIn: "7d" }
  );

  // 5. simpan refresh token ke DB
  const expiredAt = new Date();
  expiredAt.setDate(expiredAt.getDate() + 7);

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiredAt
    }
  });

  return {
    message: "Login success",
    accessToken,
    refreshToken
  };
}

export async function refreshAccessToken(token: string) {
  try {
    // 1. verifikasi refresh token
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET as string) as { userId: number };

    // 2. cek di database
    const storedToken = await prisma.refreshToken.findUnique({
      where: { token }
    });

    if (!storedToken) {
      throw new Error("Invalid refresh token");
    }

    // 3. cek expired di DB
    if (new Date() > storedToken.expiredAt) {
        await prisma.refreshToken.delete({ where: { token }});
        throw new Error("Refresh token expired");
    }

    // 4. generate access token baru
    const newAccessToken = jwt.sign({ userId: decoded.userId }, process.env.JWT_ACCESS_SECRET as string, { expiresIn: "15m" });

    return {
      accessToken: newAccessToken
    };

  } catch (err) {
    throw new Error("Invalid refresh token");
  }
}
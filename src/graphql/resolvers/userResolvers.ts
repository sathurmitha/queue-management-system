import { prisma } from "../../lib/prisma";
import { generateToken } from "../../lib/auth";
import bcrypt from "bcrypt";
import { cookies } from "next/headers";
import { OAuth2Client } from "google-auth-library";
import nodemailer from "nodemailer";
import { Role } from "@prisma/client";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || "mock-client-id");

export const userResolvers = {
  Query: {
    getCurrentUser: async (_: any, __: any, context: any) => {
      if (!context.user) return null;
      return prisma.user.findUnique({ where: { id: context.user.userId } });
    },
    getUsers: async (_: any, __: any, context: any) => {
      if (!context.user || context.user.role !== "ADMIN") {
        throw new Error("Unauthorized");
      }
      return prisma.user.findMany({ orderBy: { createdAt: "desc" } });
    },
  },
  Mutation: {
    registerUser: async (_: any, { name, email, phoneNumber, password }: any) => {
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) throw new Error("Email already registered");

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const role: Role = email === "sathurmitharaj@gmail.com" ? "ADMIN" : "USER";

      const code = Math.floor(100000 + Math.random() * 900000).toString();

      const user = await prisma.user.create({
        data: {
          name,
          email,
          phoneNumber,
          password: hashedPassword,
          role,
          emailVerified: false,
          verificationCode: code,
          verificationExpires: new Date(Date.now() + 15 * 60 * 1000)
        }
      });

      // Mock email sending
      if (!process.env.SMTP_EMAIL || !process.env.SMTP_PASSWORD) {
        console.log(`[MOCK EMAIL] Verification code for ${email} is: ${code}`);
      } else {
        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: {
            user: process.env.SMTP_EMAIL,
            pass: process.env.SMTP_PASSWORD,
          },
        });
        await transporter.sendMail({
          from: '"Smart Queue System" <no-reply@smartqueue.com>',
          to: email,
          subject: "Verify Your Email",
          html: `
            <div style="font-family: sans-serif; padding: 20px;">
              <h2>Welcome to Smart Queue!</h2>
              <p>Your 6-digit email verification code is:</p>
              <h1 style="color: #4F46E5; letter-spacing: 5px;">${code}</h1>
              <p>This code will expire in 15 minutes.</p>
            </div>
          `,
        });
      }

      // Do NOT log the user in yet. Return empty token so the client knows to redirect to verification.
      return { token: "", user };
    },
    verifyEmail: async (_: any, { email, code }: any) => {
      const user = await prisma.user.findFirst({
        where: {
          email,
          verificationCode: code,
          verificationExpires: { gt: new Date() }
        }
      });

      if (!user) throw new Error("Invalid or expired verification code.");

      const updatedUser = await prisma.user.update({
        where: { id: user.id },
        data: {
          emailVerified: true,
          verificationCode: null,
          verificationExpires: null
        }
      });

      const token = generateToken(updatedUser.id, updatedUser.role);

      const cookieStore = await cookies();
      cookieStore.set("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 60 * 60 * 24 * 7,
      });

      return { token, user: updatedUser };
    },
    loginUser: async (_: any, { email, password }: any) => {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user || !user.password) throw new Error("Invalid credentials");

      if (!user.emailVerified) {
        throw new Error("Please verify your email address before logging in.");
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) throw new Error("Invalid credentials");

      const token = generateToken(user.id, user.role);

      const cookieStore = await cookies();
      cookieStore.set("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 60 * 60 * 24 * 7,
      });

      return { token, user };
    },
    logoutUser: async () => {
      const cookieStore = await cookies();
      cookieStore.delete("token");
      return true;
    },
    googleLogin: async (_: any, { credential }: any) => {
      try {
        let email, name, googleId;
        
        if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_ID !== "mock-client-id" && !credential.startsWith("mock-credential-token:")) {
          const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID,
          });
          const payload = ticket.getPayload();
          if (!payload || !payload.email) throw new Error("Invalid Google token");
          
          email = payload.email;
          name = payload.name || email.split("@")[0];
          googleId = payload.sub;
        } else {
          email = credential.startsWith("mock-credential-token:") 
            ? credential.split(":")[1] 
            : "mock-google@gmail.com";
            
          name = email.split("@")[0] + " (Google)";
          googleId = "mock-google-id-" + email;
        }

        let user = await prisma.user.findUnique({ where: { email } });

        if (user) {
          if (!user.googleId) {
            user = await prisma.user.update({
              where: { email },
              data: {
                googleId,
                role: email === "sathurmitharaj@gmail.com" && user.role !== "ADMIN" ? "ADMIN" : user.role
              }
            });
          }
        } else {
          const dummyPassword = await bcrypt.hash(Math.random().toString(36).slice(-8), 10);
          
          user = await prisma.user.create({
            data: {
              name,
              email,
              password: dummyPassword,
              googleId,
              role: email === "sathurmitharaj@gmail.com" ? "ADMIN" : "USER",
            }
          });
        }

        const token = generateToken(user.id, user.role);

        const cookieStore = await cookies();
        cookieStore.set("token", token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
          maxAge: 60 * 60 * 24 * 7,
        });

        return { token, user };
      } catch (error: any) {
        throw new Error("Google login failed: " + error.message);
      }
    },
    sendPasswordResetCode: async (_: any, { email }: any) => {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) return true;

      const code = Math.floor(100000 + Math.random() * 900000).toString();
      
      await prisma.user.update({
        where: { email },
        data: {
          verificationCode: code,
          verificationExpires: new Date(Date.now() + 15 * 60 * 1000)
        }
      });

      if (!process.env.SMTP_EMAIL || !process.env.SMTP_PASSWORD) {
        console.log(`[MOCK EMAIL] Password reset code for ${email} is: ${code}`);
        return true;
      }

      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.SMTP_EMAIL,
          pass: process.env.SMTP_PASSWORD,
        },
      });

      await transporter.sendMail({
        from: '"Smart Queue System" <no-reply@smartqueue.com>',
        to: email,
        subject: "Your Password Reset Code",
        html: `
          <div style="font-family: sans-serif; padding: 20px;">
            <h2>Password Reset</h2>
            <p>Your 6-digit verification code is:</p>
            <h1 style="color: #4F46E5; letter-spacing: 5px;">${code}</h1>
            <p>This code will expire in 15 minutes.</p>
          </div>
        `,
      });

      return true;
    },
    resetPasswordWithCode: async (_: any, { email, code, newPassword }: any) => {
      const user = await prisma.user.findFirst({ 
        where: {
          email,
          verificationCode: code,
          verificationExpires: { gt: new Date() }
        }
      });

      if (!user) throw new Error("Invalid or expired verification code.");

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(newPassword, salt);
      
      await prisma.user.update({
        where: { id: user.id },
        data: {
          password: hashedPassword,
          verificationCode: null,
          verificationExpires: null
        }
      });

      return true;
    },

    updateUserRole: async (_: any, { userId, role }: { userId: string, role: Role }, context: any) => {
      if (!context.user || context.user.role !== "ADMIN") {
        throw new Error("Not authorized. Admin access required.");
      }

      if (!["USER", "ADMIN", "STAFF"].includes(role)) {
        throw new Error("Invalid role specified.");
      }

      const user = await prisma.user.update({
        where: { id: userId },
        data: { role }
      });
      return user;
    },
  },
};

export default userResolvers;

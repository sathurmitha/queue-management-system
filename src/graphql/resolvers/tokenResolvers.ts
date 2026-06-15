import { prisma } from "../../lib/prisma";
import { whatsappService } from "../../lib/whatsappService";

export const tokenResolvers = {
  Query: {
    getQueue: async (_: any, { departmentId }: any) => {
      return prisma.token.findMany({
        where: {
          departmentId,
          status: { in: ["WAITING", "CALLED"] },
        },
        include: { user: true },
        orderBy: { createdAt: "asc" },
      });
    },
    getCompletedTokens: async (_: any, { departmentId }: any) => {
      const where: any = { status: "COMPLETED" };
      if (departmentId) where.departmentId = departmentId;
      return prisma.token.findMany({
        where,
        include: { user: true, department: true },
        orderBy: { updatedAt: "desc" },
      });
    },
    getSkippedTokens: async (_: any, { departmentId }: any) => {
      const where: any = { status: "SKIPPED" };
      if (departmentId) where.departmentId = departmentId;
      return prisma.token.findMany({
        where,
        include: { user: true, department: true },
        orderBy: { updatedAt: "desc" },
      });
    },
    getToken: async (_: any, { id }: any) => {
      return prisma.token.findUnique({
        where: { id },
        include: {
          user: true,
          department: true,
        },
      });
    },
    getTokenByNumber: async (_: any, { tokenNumber }: any) => {
      return prisma.token.findFirst({
        where: { tokenNumber },
        include: {
          user: true,
          department: true,
        },
      });
    },
    getAnalytics: async () => {
      const totalTokens = await prisma.token.count();
      const activeQueue = await prisma.token.count({ where: { status: "WAITING" } });
      const completedTokens = await prisma.token.count({ where: { status: "COMPLETED" } });
      
      const averageWaitTime = 15;

      return {
        totalTokens,
        activeQueue,
        completedTokens,
        averageWaitTime
      };
    },
    getMyTokens: async (_: any, __: any, context: any) => {
      if (!context.user) throw new Error("Unauthorized");
      return prisma.token.findMany({
        where: { userId: context.user.userId },
        include: { department: true, user: true },
        orderBy: { createdAt: "desc" }
      });
    },
    getDailyRecords: async () => {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);

      return prisma.token.findMany({
        where: {
          createdAt: {
            gte: startOfDay,
            lte: endOfDay
          }
        },
        include: { department: true, user: true },
        orderBy: [
          { departmentId: 'asc' },
          { createdAt: 'asc' }
        ]
      });
    }
  },
  Mutation: {
    createToken: async (_: any, { departmentId, phoneNumber, name }: any, context: any) => {
      if (!context.user) throw new Error("Unauthorized");
      
      const department = await prisma.department.findUnique({ where: { id: departmentId } });
      if (!department) throw new Error("Department not found");

      let user = await prisma.user.findUnique({ where: { id: context.user.userId } });

      // If a new phone number or name is provided during booking, update the user profile
      let updateData: any = {};
      if (phoneNumber && phoneNumber.trim() !== "") updateData.phoneNumber = phoneNumber;
      if (name && name.trim() !== "") updateData.name = name;

      if (Object.keys(updateData).length > 0) {
        user = await prisma.user.update({
          where: { id: context.user.userId },
          data: updateData
        });
      }

      const count = await prisma.token.count({ where: { departmentId } });
      const prefix = department.name.charAt(0).toUpperCase();
      const tokenNumber = `${prefix}-${String(count + 1).padStart(3, '0')}`;

      const peopleAhead = await prisma.token.count({ 
        where: {
          departmentId, 
          status: "WAITING" 
        }
      });
      const estimatedWaitTime = peopleAhead * department.averageServiceTime;

      const token = await prisma.token.create({
        data: {
          tokenNumber,
          userId: context.user.userId,
          departmentId,
          status: "WAITING",
          estimatedWaitTime,
          qrCode: `QR-${tokenNumber}-${Date.now()}`
        }
      });

      if (user?.phoneNumber) {
        whatsappService.sendMessage(
          user.phoneNumber,
          `Hello ${user.name}, your token *${tokenNumber}* for ${department.name} has been booked! Your estimated wait time is ${estimatedWaitTime} mins.`
        );
      }

      return token;
    },
    callNextToken: async (_: any, { departmentId }: any, context: any) => {
      const nextToken = await prisma.token.findFirst({
        where: { departmentId, status: "WAITING" },
        orderBy: { createdAt: "asc" },
        include: { user: true, department: true }
      });

      if (!nextToken) throw new Error("No tokens waiting");

      const updatedToken = await prisma.token.update({
        where: { id: nextToken.id },
        data: { status: "CALLED" }
      });

      await prisma.department.update({
        where: { id: departmentId },
        data: { currentTokenId: updatedToken.id }
      });

      if (nextToken.user?.phoneNumber) {
        whatsappService.sendMessage(
          nextToken.user.phoneNumber,
          `🚨 IT IS YOUR TURN! 🚨\nHello ${nextToken.user.name}, your token *${nextToken.tokenNumber}* has just been called for ${nextToken.department.name}. Please proceed to the counter immediately.`
        );
      }

      return updatedToken;
    },
    completeToken: async (_: any, { tokenId }: any, context: any) => {
      return prisma.token.update({
        where: { id: tokenId },
        data: { status: "COMPLETED" }
      });
    },
    skipToken: async (_: any, { tokenId }: any, context: any) => {
      return prisma.token.update({
        where: { id: tokenId },
        data: { status: "SKIPPED" }
      });
    },
    deleteToken: async (_: any, { tokenId }: any, context: any) => {
      await prisma.token.delete({
        where: { id: tokenId }
      });
      return true;
    }
  },
  Token: {
    queuePosition: async (parent: any) => {
      if (parent.status !== "WAITING") return null;
      return prisma.token.count({
        where: {
          departmentId: parent.departmentId,
          status: "WAITING",
          createdAt: {
            lte: parent.createdAt
          }
        }
      });
    }
  }
};

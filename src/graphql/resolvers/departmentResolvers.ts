import { prisma } from "../../lib/prisma";

export const departmentResolvers = {
  Query: {
    getDepartments: async () => {
      const departments = await prisma.department.findMany();
      
      // Resolve currentToken manually since it's just an ID field
      return Promise.all(
        departments.map(async (dept) => {
          let currentToken = null;
          if (dept.currentTokenId) {
            currentToken = await prisma.token.findUnique({
              where: { id: dept.currentTokenId }
            });
          }
          return {
            ...dept,
            currentToken
          };
        })
      );
    },
  },
  Mutation: {
    createDepartment: async (_: any, { name, averageServiceTime, status }: any, context: any) => {
      return prisma.department.create({
        data: {
          name,
          averageServiceTime: averageServiceTime || 15,
          status: status || "ACTIVE"
        }
      });
    },
    updateDepartment: async (_: any, { id, name, averageServiceTime, status }: any, context: any) => {
      const updateData: any = {};
      if (name !== undefined) updateData.name = name;
      if (averageServiceTime !== undefined) updateData.averageServiceTime = averageServiceTime;
      if (status !== undefined) updateData.status = status;
      
      return prisma.department.update({
        where: { id },
        data: updateData
      });
    },
    deleteDepartment: async (_: any, { id }: any, context: any) => {
      // Delete all tokens first to avoid foreign key constraint error
      await prisma.token.deleteMany({ where: { departmentId: id } });
      await prisma.department.delete({ where: { id } });
      return true;
    },
  },
  Department: {
    waitingTokensCount: async (parent: any) => {
      return prisma.token.count({
        where: {
          departmentId: parent.id,
          status: "WAITING",
        },
      });
    },
  },
};

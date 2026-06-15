import { userResolvers } from "./userResolvers";
import { departmentResolvers } from "./departmentResolvers";
import { tokenResolvers } from "./tokenResolvers";

export const resolvers = {
  Query: {
    ...userResolvers.Query,
    ...departmentResolvers.Query,
    ...tokenResolvers.Query,
  },
  Mutation: {
    ...userResolvers.Mutation,
    ...departmentResolvers.Mutation,
    ...tokenResolvers.Mutation,
  },
};

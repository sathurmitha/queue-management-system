import gql from "graphql-tag";

export const typeDefs = gql`
  type User {
    id: ID!
    name: String!
    email: String!
    phoneNumber: String
    role: String!
    createdAt: String
    updatedAt: String
  }

  type Department {
    id: ID!
    name: String!
    averageServiceTime: Int
    status: String
    currentToken: Token
    createdAt: String
    waitingTokensCount: Int
  }

  type Token {
    id: ID!
    tokenNumber: String!
    userId: ID!
    user: User
    departmentId: ID!
    department: Department
    status: String!
    estimatedWaitTime: Int
    queuePosition: Int
    qrCode: String
    createdAt: String
  }

  type Query {
    getCurrentUser: User
    getDepartments: [Department]
    getQueue(departmentId: ID!): [Token]
    getCompletedTokens(departmentId: ID): [Token]
    getSkippedTokens(departmentId: ID): [Token]
    getToken(id: ID!): Token
    getTokenByNumber(tokenNumber: String!): Token
    getAnalytics: Analytics
    getUsers: [User]
    getMyTokens: [Token]
    getDailyRecords: [Token]
  }

  type Analytics {
    totalTokens: Int
    activeQueue: Int
    completedTokens: Int
    averageWaitTime: Int
  }

  type AuthPayload {
    token: String
    user: User!
  }

  type Mutation {
    registerUser(name: String!, email: String!, phoneNumber: String, password: String!): AuthPayload
    verifyEmail(email: String!, code: String!): AuthPayload
    loginUser(email: String!, password: String!): AuthPayload
    googleLogin(credential: String!): AuthPayload
    logoutUser: Boolean
    updateUserRole(userId: ID!, role: String!): User
    
    sendPasswordResetCode(email: String!): Boolean
    resetPasswordWithCode(email: String!, code: String!, newPassword: String!): Boolean
    
    createDepartment(name: String!, averageServiceTime: Int, status: String): Department
    updateDepartment(id: ID!, name: String, averageServiceTime: Int, status: String): Department
    deleteDepartment(id: ID!): Boolean
    
    createToken(departmentId: ID!, phoneNumber: String, name: String): Token
    callNextToken(departmentId: ID!): Token
    skipToken(tokenId: ID!): Token
    completeToken(tokenId: ID!): Token
    deleteToken(tokenId: ID!): Boolean
  }
`;

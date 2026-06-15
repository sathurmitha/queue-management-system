import { gql } from "@apollo/client";

// Auth
export const REGISTER_USER = gql`
  mutation RegisterUser($name: String!, $email: String!, $phoneNumber: String, $password: String!) {
    registerUser(name: $name, email: $email, phoneNumber: $phoneNumber, password: $password) {
      token
      user { id role }
    }
  }
`;

export const VERIFY_EMAIL = gql`
  mutation VerifyEmail($email: String!, $code: String!) {
    verifyEmail(email: $email, code: $code) {
      token
      user { id role }
    }
  }
`;

export const LOGIN_USER = gql`
  mutation LoginUser($email: String!, $password: String!) {
    loginUser(email: $email, password: $password) {
      token
      user { id role }
    }
  }
`;

export const GOOGLE_LOGIN = gql`
  mutation GoogleLogin($credential: String!) {
    googleLogin(credential: $credential) {
      token
      user { id role }
    }
  }
`;

export const SEND_PASSWORD_RESET_CODE = gql`
  mutation SendPasswordResetCode($email: String!) {
    sendPasswordResetCode(email: $email)
  }
`;

export const RESET_PASSWORD_WITH_CODE = gql`
  mutation ResetPasswordWithCode($email: String!, $code: String!, $newPassword: String!) {
    resetPasswordWithCode(email: $email, code: $code, newPassword: $newPassword)
  }
`;

export const GET_CURRENT_USER = gql`
  query GetCurrentUser {
    getCurrentUser { id name email role phoneNumber }
  }
`;

export const LOGOUT_USER = gql`
  mutation LogoutUser {
    logoutUser
  }
`;

// Departments
export const GET_DEPARTMENTS = gql`
  query GetDepartments {
    getDepartments {
      id
      name
      averageServiceTime
      status
      currentToken {
        tokenNumber
      }
      waitingTokensCount
    }
  }
`;

export const CREATE_DEPARTMENT = gql`
  mutation CreateDepartment($name: String!, $averageServiceTime: Int, $status: String) {
    createDepartment(name: $name, averageServiceTime: $averageServiceTime, status: $status) {
      id
      name
      averageServiceTime
      status
    }
  }
`;

// Tokens / Queue
export const CREATE_TOKEN = gql`
  mutation CreateToken($departmentId: ID!, $phoneNumber: String, $name: String) {
    createToken(departmentId: $departmentId, phoneNumber: $phoneNumber, name: $name) {
      id
      tokenNumber
      status
      estimatedWaitTime
      qrCode
      department {
        name
      }
    }
  }
`;

export const GET_TOKEN = gql`
  query GetToken($id: ID!) {
    getToken(id: $id) {
      id tokenNumber status estimatedWaitTime qrCode
      department { id name }
      user { id name }
    }
  }
`;

export const GET_QUEUE = gql`
  query GetQueue($departmentId: ID!) {
    getQueue(departmentId: $departmentId) {
      id tokenNumber status estimatedWaitTime createdAt
      user { id name }
    }
  }
`;

export const CALL_NEXT_TOKEN = gql`
  mutation CallNextToken($departmentId: ID!) {
    callNextToken(departmentId: $departmentId) {
      id tokenNumber status
    }
  }
`;

export const COMPLETE_TOKEN = gql`
  mutation CompleteToken($tokenId: ID!) {
    completeToken(tokenId: $tokenId) {
      id tokenNumber status
    }
  }
`;

export const SKIP_TOKEN = gql`
  mutation SkipToken($tokenId: ID!) {
    skipToken(tokenId: $tokenId) {
      id tokenNumber status
    }
  }
`;

export const DELETE_TOKEN = gql`
  mutation DeleteToken($tokenId: ID!) {
    deleteToken(tokenId: $tokenId)
  }
`;

export const GET_COMPLETED_TOKENS = gql`
  query GetCompletedTokens($departmentId: ID) {
    getCompletedTokens(departmentId: $departmentId) {
      id tokenNumber status createdAt
      user { id name }
      department { id name }
    }
  }
`;

export const GET_SKIPPED_TOKENS = gql`
  query GetSkippedTokens($departmentId: ID) {
    getSkippedTokens(departmentId: $departmentId) {
      id tokenNumber status createdAt
      user { id name }
      department { id name }
    }
  }
`;

export const GET_MY_TOKENS = gql`
  query GetMyTokens {
    getMyTokens {
      id tokenNumber status estimatedWaitTime queuePosition createdAt
      department { id name currentToken { tokenNumber } }
    }
  }
`;

// Admin Specific
export const GET_USERS = gql`
  query GetUsers {
    getUsers {
      id name email role createdAt
    }
  }
`;

export const UPDATE_USER_ROLE = gql`
  mutation UpdateUserRole($userId: ID!, $role: String!) {
    updateUserRole(userId: $userId, role: $role) {
      id role
    }
  }
`;

export const UPDATE_DEPARTMENT = gql`
  mutation UpdateDepartment($id: ID!, $name: String, $averageServiceTime: Int, $status: String) {
    updateDepartment(id: $id, name: $name, averageServiceTime: $averageServiceTime, status: $status) {
      id name averageServiceTime status
    }
  }
`;

export const DELETE_DEPARTMENT = gql`
  mutation DeleteDepartment($id: ID!) {
    deleteDepartment(id: $id)
  }
`;

export const GET_ANALYTICS = gql`
  query GetAnalytics {
    getAnalytics {
      totalTokens
      activeQueue
      completedTokens
      averageWaitTime
    }
  }
`;

export const GET_DAILY_REPORTS = gql`
  query GetDailyRecords {
    getDailyRecords {
      id
      tokenNumber
      status
      estimatedWaitTime
      createdAt
      user {
        name
        phoneNumber
      }
      department {
        name
      }
    }
  }
`;

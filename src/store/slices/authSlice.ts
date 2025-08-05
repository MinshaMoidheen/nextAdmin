import { AUTH_URL } from "../../constants";
import { apiSlice } from "./apiSlice";

// TypeScript interfaces for auth
interface LoginRequest {
  loginId: string;
  password: string;
}

interface LoginResponse {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  message?: string;
}

interface OtpRequest {
  loginId: string;
  otpCode: string;
}

interface OtpResponse {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
}

export const authApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    loginUser: builder.mutation<LoginResponse, LoginRequest>({
      query: (data) => ({
        url: `/api/auth/login`,
        method: "POST",
        body: data,
      }),
    }),

    verifyOtp: builder.mutation<OtpResponse, OtpRequest>({
      query: (data) => ({
        url: `/api/auth/verify-otp`,
        method: "POST",
        body: data,
      }),
    }),

    logoutUser: builder.mutation<void, void>({
      query: () => ({
        url: `/api/auth/logout`,
        method: "POST",
      }),
    }),

    getCurrentUser: builder.query<LoginResponse, void>({
      query: () => ({
        url: `/api/auth/me`,
        method: "GET",
      }),
    }),
  }),
});

export const {
  useLoginUserMutation,
  useVerifyOtpMutation,
  useLogoutUserMutation,
  useGetCurrentUserQuery,
} = authApiSlice; 
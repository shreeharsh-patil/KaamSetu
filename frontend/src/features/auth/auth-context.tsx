"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { apiClient, refreshSession, setAccessToken, setOnAuthFailure } from "@/lib/api/client";
import { syncSocketAuth, disconnectSocket } from "@/lib/socket/socket-client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import type {
  User,
  RequestOtpResponse,
  VerifyOtpResponse,
  SignupRequestOtpPayload,
  CompleteProfilePayload,
} from "./types";

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  pendingPhone: string | null;
  setPendingPhone: (phone: string | null) => void;
  requestOtp: (identifier: string, rolePreference?: "customer" | "worker") => Promise<RequestOtpResponse>;
  verifyOtp: (phone: string, otp: string) => Promise<User>;
  signupRequestOtp: (payload: SignupRequestOtpPayload) => Promise<RequestOtpResponse>;
  signupVerifyOtp: (phone: string, otp: string) => Promise<User>;
  completeProfile: (payload: CompleteProfilePayload) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingPhone, setPendingPhoneState] = useState<string | null>(null);

  // Restore pendingPhone on client mount to avoid SSR hydration mismatch
  useEffect(() => {
    try {
      const savedPhone = sessionStorage.getItem("kaamsetu_pending_phone");
      if (savedPhone) {
        setPendingPhoneState(savedPhone);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setPendingPhone = useCallback((phone: string | null) => {
    setPendingPhoneState(phone);
    if (typeof window !== "undefined") {
      try {
        if (phone) {
          sessionStorage.setItem("kaamsetu_pending_phone", phone);
        } else {
          sessionStorage.removeItem("kaamsetu_pending_phone");
        }
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const handleUpdateToken = useCallback((token: string | null) => {
    setTokenState(token);
    setAccessToken(token);
    syncSocketAuth(token);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const userData = await apiClient<{ user: User }>(API_ENDPOINTS.USERS.ME);
      setUser(userData.user);
    } catch {
      setUser(null);
    }
  }, []);

  // Initial session hydration
  useEffect(() => {
    let isSubscribed = true;

    async function initSession() {
      try {
        let session = await refreshSession();
        // A busy server or a dropped connection is not a sign-out: try a few more times.
        for (const wait of [1000, 2500, 5000]) {
          if (session !== "unavailable" || !isSubscribed) break;
          await new Promise((resolve) => setTimeout(resolve, wait));
          session = await refreshSession();
        }

        if (isSubscribed && typeof session === "object") {
          handleUpdateToken(session.token);
          const userData = await apiClient<{ user: User }>(API_ENDPOINTS.USERS.ME);
          if (isSubscribed && userData.user) {
            setUser(userData.user);
          }
        }
      } catch {
        if (isSubscribed) {
          handleUpdateToken(null);
          setUser(null);
        }
      } finally {
        if (isSubscribed) {
          setIsLoading(false);
        }
      }
    }

    setOnAuthFailure(() => {
      if (isSubscribed) {
        handleUpdateToken(null);
        disconnectSocket();
        setUser(null);
      }
    });

    initSession();

    return () => {
      isSubscribed = false;
    };
  }, [handleUpdateToken]);

  const requestOtp = useCallback(
    async (identifier: string, rolePreference?: "customer" | "worker"): Promise<RequestOtpResponse> => {
      const trimmed = identifier.trim();
      const isEmail = trimmed.includes("@");
      if (rolePreference && typeof window !== "undefined") {
        sessionStorage.setItem("kaamsetu_pending_role", rolePreference);
      }
      const res = await apiClient<RequestOtpResponse>(
        API_ENDPOINTS.AUTH.REQUEST_OTP,
        {
          method: "POST",
          body: isEmail ? { identifier: trimmed } : { phone: trimmed },
          skipAuth: true,
        }
      );
      if (res.phone) {
        setPendingPhone(res.phone);
      } else if (!isEmail) {
        setPendingPhone(trimmed);
      }
      return res;
    },
    [setPendingPhone]
  );

  const verifyOtp = useCallback(
    async (phone: string, otp: string): Promise<User> => {
      const res = await apiClient<VerifyOtpResponse>(
        API_ENDPOINTS.AUTH.VERIFY_OTP,
        {
          method: "POST",
          body: {
            phone,
            otp,
            deviceName:
              typeof navigator !== "undefined"
                ? navigator.userAgent.slice(0, 100)
                : "web-client",
          },
          skipAuth: true,
        }
      );

      handleUpdateToken(res.accessToken);
      setUser(res.user);
      setPendingPhone(null);
      return res.user;
    },
    [handleUpdateToken, setPendingPhone]
  );

  const signupRequestOtp = useCallback(
    async (payload: SignupRequestOtpPayload): Promise<RequestOtpResponse> => {
      setPendingPhone(payload.phone);
      const res = await apiClient<RequestOtpResponse>(
        API_ENDPOINTS.AUTH.SIGNUP_REQUEST_OTP,
        {
          method: "POST",
          body: payload,
          skipAuth: true,
        }
      );
      return res;
    },
    [setPendingPhone]
  );

  const signupVerifyOtp = useCallback(
    async (phone: string, otp: string): Promise<User> => {
      const res = await apiClient<VerifyOtpResponse>(
        API_ENDPOINTS.AUTH.SIGNUP_VERIFY_OTP,
        {
          method: "POST",
          body: {
            phone,
            otp,
            deviceName:
              typeof navigator !== "undefined"
                ? navigator.userAgent.slice(0, 100)
                : "web-client",
          },
          skipAuth: true,
        }
      );

      handleUpdateToken(res.accessToken);
      setUser(res.user);
      setPendingPhone(null);
      return res.user;
    },
    [handleUpdateToken, setPendingPhone]
  );

  const completeProfile = useCallback(
    async (payload: CompleteProfilePayload): Promise<User> => {
      const res = await apiClient<{ user: User }>(
        API_ENDPOINTS.AUTH.COMPLETE_PROFILE,
        {
          method: "POST",
          body: payload,
        }
      );

      setUser(res.user);
      return res.user;
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await apiClient(API_ENDPOINTS.AUTH.LOGOUT, {
        method: "POST",
      });
    } catch {
      // Ignore network errors on logout
    } finally {
      handleUpdateToken(null);
      disconnectSocket();
      setUser(null);
      setPendingPhone(null);
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("kaamsetu_pending_phone");
        sessionStorage.removeItem("kaamsetu_pending_role");
      }
    }
  }, [handleUpdateToken, setPendingPhone]);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated: Boolean(user),
        isLoading,
        pendingPhone,
        setPendingPhone,
        requestOtp,
        verifyOtp,
        signupRequestOtp,
        signupVerifyOtp,
        completeProfile,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

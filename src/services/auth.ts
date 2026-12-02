import api_aw from "../api/api_aw";
import {
  URL_BACK_AUTH_ME,
  URL_BACK_DISCORD_EXCHANGE,
  URL_BACK_LOGIN,
  URL_BACK_LOGOUT,
  URL_BACK_REGISTER,
  URL_BACK_REQUEST_NEW_PASSWORD,
} from "../constant/urlsBack";
import { URL_FRONT_HOME } from "../constant/urlsFront";
import { setUser, clearUser } from "../redux/slice/userSlice";
import type { LoginForm, RegisterForm, PasswordRequestForm } from "../types";
import { handleApiError, getErrorMessage, logError } from "../utils/errorHandler";
import type { AppDispatch } from "../redux/store";
import type { NavigateFunction } from "react-router-dom";
import type { SetStateCallback, SetErrorMessageCallback } from "../types";
import { clearSessionToken, getSessionToken } from "@/utils/auth/sessionToken";

export interface LoginResult {
  error?: string;
}

type AuthUserPayload = {
  id: string | number;
  email?: string;
  username?: string | null;
  roles?: string[];
};

function dispatchAuthUser(
  dispatch: AppDispatch,
  user: AuthUserPayload,
  expiresAt?: number | null,
  token?: string | null
): void {
  dispatch(
    setUser({
      isAuthenticated: true,
      id: String(user.id),
      username: user.username ?? null,
      email: user.email ?? "",
      roles: user.roles ?? [],
      // Conserve un Bearer existant (sessionStorage) si le serveur n'en renvoie pas.
      token: token ?? getSessionToken(),
      expiresAt: expiresAt ?? null,
    })
  );
}

/**
 * Connect a user and return the result (for useActionState).
 * JWT stocké en cookie httpOnly côté API.
 */
export const logIn = async (
  user: LoginForm,
  dispatch: AppDispatch,
  navigate: NavigateFunction
): Promise<LoginResult> => {
  try {
    const response = await api_aw.post(URL_BACK_LOGIN, user);
    if (response.status === 200 && response.data?.user) {
      dispatchAuthUser(
        dispatch,
        response.data.user as AuthUserPayload,
        response.data.expiresAt as number | null | undefined,
        typeof response.data.token === "string" ? response.data.token : null
      );
      navigate(URL_FRONT_HOME);
      return {};
    }
    return { error: "Une erreur inattendue s'est produite." };
  } catch (error) {
    const appError = handleApiError(error);
    logError(appError, "logIn");

    if (appError.statusCode === 429) {
      const message =
        typeof appError.originalError === "object" &&
        appError.originalError &&
        "response" in appError.originalError
          ? (appError.originalError as { response?: { data?: string } }).response
              ?.data || appError.message
          : appError.message;
      return { error: message };
    }
    return { error: getErrorMessage(appError) };
  }
};

/** Restaure la session via cookie httpOnly et/ou Bearer (sessionStorage). */
export const fetchAuthMe = async (dispatch: AppDispatch): Promise<boolean> => {
  try {
    const response = await api_aw.get(URL_BACK_AUTH_ME);
    if (response.status === 200 && response.data?.user) {
      dispatchAuthUser(
        dispatch,
        response.data.user as AuthUserPayload,
        null,
        getSessionToken()
      );
      return true;
    }
    return false;
  } catch {
    clearSessionToken();
    dispatch(clearUser());
    return false;
  }
};

/** Échange le ticket Discord (?exchange=) contre user + JWT Bearer. */
export const exchangeDiscordCode = async (
  dispatch: AppDispatch,
  exchangeCode: string
): Promise<boolean> => {
  try {
    const response = await api_aw.post(URL_BACK_DISCORD_EXCHANGE, {
      code: exchangeCode,
    });
    if (response.status === 200 && response.data?.user && response.data?.token) {
      dispatchAuthUser(
        dispatch,
        response.data.user as AuthUserPayload,
        response.data.expiresAt as number | null | undefined,
        String(response.data.token)
      );
      return true;
    }
    return false;
  } catch (error) {
    logError(handleApiError(error), "exchangeDiscordCode");
    clearSessionToken();
    dispatch(clearUser());
    return false;
  }
};

export interface PasswordRequestResult {
  success?: boolean;
  error?: string;
}

export const requestNewPasswordWithResult = async (
  email: PasswordRequestForm
): Promise<PasswordRequestResult> => {
  try {
    const response = await api_aw.post(URL_BACK_REQUEST_NEW_PASSWORD, email);
    if (response.status === 200) {
      return { success: true };
    }
    return { error: "Une erreur inattendue s'est produite." };
  } catch (error) {
    const appError = handleApiError(error);
    logError(appError, "requestNewPasswordWithResult");
    return { error: getErrorMessage(appError) };
  }
};

export const requestNewPassword = async (
  email: PasswordRequestForm,
  setRequestIsDone: SetStateCallback<boolean>,
  setError: SetErrorMessageCallback,
  setIsLoading: SetStateCallback<boolean>
): Promise<void> => {
  try {
    setIsLoading(true);
    const response = await api_aw.post(URL_BACK_REQUEST_NEW_PASSWORD, email);
    if (response.status === 200) {
      setIsLoading(false);
      setRequestIsDone(true);
    }
  } catch (error) {
    setIsLoading(false);
    const appError = handleApiError(error);
    logError(appError, "requestNewPassword");
    setError(getErrorMessage(appError));
  }
};

export interface RegisterResult {
  success?: boolean;
  message?: string;
  requiresApproval?: boolean;
  multipleErrors?: Record<string, string[]> | null;
}

export const registerUser = async (userData: RegisterForm): Promise<RegisterResult> => {
  try {
    const response = await api_aw.post(URL_BACK_REGISTER, userData);
    if (response.status === 201) {
      return {
        success: true,
        message: typeof response.data?.message === "string" ? response.data.message : undefined,
        requiresApproval: response.data?.user?.is_active === false,
      };
    }
    return { message: "Une erreur inattendue s'est produite." };
  } catch (error) {
    const appError = handleApiError(error);
    logError(appError, "registerUser");

    if (
      appError.originalError &&
      typeof appError.originalError === "object" &&
      "response" in appError.originalError
    ) {
      const axiosError = appError.originalError as {
        response?: { status?: number; data?: string | { message?: string } };
      };
      if (axiosError.response?.status === 429) {
        const msg =
          typeof axiosError.response.data === "string"
            ? axiosError.response.data
            : axiosError.response.data?.message || appError.message;
        return { message: msg };
      }
      if (axiosError.response?.data) {
        const msg =
          typeof axiosError.response.data === "string"
            ? axiosError.response.data
            : axiosError.response.data?.message || appError.message;
        return { message: msg };
      }
    }
    return {
      message: "Une erreur s'est produite lors de l'inscription. Veuillez réessayer.",
    };
  }
};

/** Déconnecte (clear cookie serveur + état local). */
export const logOut = async (
  dispatch: AppDispatch,
  navigate: NavigateFunction
): Promise<void> => {
  try {
    await api_aw.post(URL_BACK_LOGOUT);
  } catch {
    // ignore réseau
  } finally {
    clearSessionToken();
    dispatch(clearUser());
    navigate(URL_FRONT_HOME);
  }
};

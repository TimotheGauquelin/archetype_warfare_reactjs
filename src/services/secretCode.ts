import api_aw from "../api/api_aw";
import {
  URL_BACK_SECRET_CODES_QUOTA,
  URL_BACK_SECRET_CODES_REDEEM,
} from "../constant/urlsBack";
import { handleApiError, logError } from "../utils/errorHandler";

export type SecretCodeQuota = {
  maxAttempts: number;
  attemptsUsed: number;
  remainingAttempts: number;
  attemptDate: string;
  liberated: boolean;
};

export type SecretCodeMedal = {
  code: string;
  title: string;
  description: string;
  category: string;
  contextId: string;
  contextLabel: string | null;
  earnedAt: string;
};

export type SecretCodeRedeemResult = {
  status: "success" | "wrong_code" | "already_owned" | "quota_exceeded";
  messageFr?: string;
  messageEn?: string;
  kind?: "liberation" | "secret";
  medal?: SecretCodeMedal | null;
  quota: SecretCodeQuota;
};

export const getSecretCodeQuota = async (): Promise<SecretCodeQuota | null> => {
  try {
    const response = await api_aw.get(URL_BACK_SECRET_CODES_QUOTA);
    return response.data as SecretCodeQuota;
  } catch (error) {
    logError(handleApiError(error), "getSecretCodeQuota");
    return null;
  }
};

export const redeemSecretCode = async (
  code: string
): Promise<SecretCodeRedeemResult | null> => {
  try {
    const response = await api_aw.post(URL_BACK_SECRET_CODES_REDEEM, { code });
    return response.data as SecretCodeRedeemResult;
  } catch (error) {
    logError(handleApiError(error), "redeemSecretCode");
    return null;
  }
};

import {
  FormEvent,
  PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import PageContentBlock from "@/components/generic/PageContentBlock";
import {
  getSecretCodeQuota,
  redeemSecretCode,
  type SecretCodeQuota,
  type SecretCodeRedeemResult,
} from "@/services/secretCode";
import { URL_FRONT_LOGIN, URL_FRONT_MY_PROFILE } from "@/constant/urlsFront";
import type { RootState } from "@/types";
import UserHeroLayout from "./layout";
import "./DjinnPage.scss";

const LAMP_IMG = `${import.meta.env.BASE_URL}assets/lajinnlamp.png`;
const JINN_IMG = `${import.meta.env.BASE_URL}assets/lajinn.png`;
/** Distance de frottage (px) avant apparition de La Jinn. */
const RUB_THRESHOLD_PX = 650;
const TRANSITION_MS = 900;

type RevealPhase = "lamp" | "transition" | "revealed";

const DjinnPage = () => {
  const { t, i18n } = useTranslation();
  const { isAuthenticated, username } = useSelector(
    (state: RootState) => state.user
  );
  const [code, setCode] = useState("");
  const [quota, setQuota] = useState<SecretCodeQuota | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SecretCodeRedeemResult | null>(null);
  const [phase, setPhase] = useState<RevealPhase>("lamp");

  const rubbingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const distanceRef = useRef(0);

  useEffect(() => {
    if (!isAuthenticated) return;
    void getSecretCodeQuota().then(setQuota);
  }, [isAuthenticated]);

  useEffect(() => {
    if (phase !== "transition") return;
    const timer = window.setTimeout(() => setPhase("revealed"), TRANSITION_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  if (!isAuthenticated) {
    return <Navigate to={URL_FRONT_LOGIN} replace />;
  }

  const remaining = quota?.remainingAttempts ?? null;
  const liberated = Boolean(quota?.liberated);
  const isRevealed = phase === "revealed";
  const showingLamp = phase === "lamp" || phase === "transition";
  const canSubmit =
    !loading &&
    isRevealed &&
    code.trim().length > 0 &&
    (remaining === null || remaining > 0);

  const chanceSuffix =
    remaining === 3
      ? ` ${t("djinn.introChance3")}`
      : remaining === 2
        ? ` ${t("djinn.introChance2")}`
        : remaining === 1
          ? ` ${t("djinn.introChance1")}`
          : remaining === 0
            ? ` ${t("djinn.introChance0")}`
            : "";

  const introText = liberated
    ? `${t("djinn.introFreed", {
        name: username?.trim() || "étranger",
      })}${chanceSuffix}`
    : `${t("djinn.introShackled")}${chanceSuffix}`;

  const pickMessage = (data: SecretCodeRedeemResult): string => {
    const lang = (i18n.language || "fr").toLowerCase();
    if (lang.startsWith("en")) {
      return data.messageEn || data.messageFr || "";
    }
    return data.messageFr || data.messageEn || "";
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    setResult(null);
    const data = await redeemSecretCode(code);
    setLoading(false);
    if (!data) return;
    setResult(data);
    setQuota(data.quota);
    if (data.status === "success") {
      setCode("");
    }
  };

  const startReveal = () => {
    if (phase !== "lamp") return;
    rubbingRef.current = false;
    lastPosRef.current = null;
    setPhase("transition");
  };

  const addRubDistance = (clientX: number, clientY: number) => {
    if (phase !== "lamp") return;
    const last = lastPosRef.current;
    lastPosRef.current = { x: clientX, y: clientY };
    if (!last) return;
    const dx = clientX - last.x;
    const dy = clientY - last.y;
    distanceRef.current += Math.hypot(dx, dy);
    if (distanceRef.current >= RUB_THRESHOLD_PX) {
      startReveal();
    }
  };

  const onLampPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (phase !== "lamp") return;
    event.currentTarget.setPointerCapture(event.pointerId);
    rubbingRef.current = true;
    lastPosRef.current = { x: event.clientX, y: event.clientY };
  };

  const onLampPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!rubbingRef.current || phase !== "lamp") return;
    addRubDistance(event.clientX, event.clientY);
  };

  const onLampPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    rubbingRef.current = false;
    lastPosRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const feedback =
    result == null
      ? null
      : result.status === "success" || result.status === "already_owned"
        ? {
            tone: "success" as const,
            text:
              result.status === "already_owned"
                ? result.kind === "liberation"
                  ? t("djinn.alreadyLiberated")
                  : t("djinn.alreadyOwned")
                : pickMessage(result) || t("djinn.successFallback"),
          }
        : result.status === "quota_exceeded"
          ? { tone: "warn" as const, text: t("djinn.quotaExceeded") }
          : { tone: "error" as const, text: t("djinn.wrongCode") };

  return (
    <UserHeroLayout
      mainTitle={t("hero.djinn.title")}
      subTitle={t("hero.djinn.subtitle")}
    >
      <div className="max-w-containerSize mx-auto w-full px-2">
        <PageContentBlock>
          <section className="mx-auto flex w-full max-w-lg flex-col items-center text-center rounded-xl bg-white p-8 shadow-sm">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">
              {showingLamp ? t("djinn.lampAlt") : t("djinn.title")}
            </h1>

            <div className="djinn-stage relative mb-4 flex h-52 w-full items-center justify-center tablet:h-60">
              {(phase === "lamp" || phase === "transition") && (
                <div
                  role="img"
                  aria-label={t("djinn.lampAlt")}
                  className={`djinn-lamp-wrap absolute inset-0 flex items-center justify-center touch-none select-none ${
                    phase === "lamp"
                      ? "cursor-grab active:cursor-grabbing"
                      : "pointer-events-none"
                  } ${phase === "transition" ? "djinn-lamp-exit" : ""}`}
                  onPointerDown={onLampPointerDown}
                  onPointerMove={onLampPointerMove}
                  onPointerUp={onLampPointerUp}
                  onPointerCancel={onLampPointerUp}
                >
                  <img
                    src={LAMP_IMG}
                    alt={t("djinn.lampAlt")}
                    draggable={false}
                    width={280}
                    height={280}
                    className={`h-48 w-auto object-contain tablet:h-60 pointer-events-none ${
                      phase === "lamp" ? "djinn-lamp-wobble" : ""
                    }`}
                  />
                </div>
              )}

              {(phase === "transition" || phase === "revealed") && (
                <img
                  src={JINN_IMG}
                  alt=""
                  width={220}
                  height={220}
                  className={`h-40 w-auto object-contain tablet:h-52 ${
                    phase === "transition"
                      ? "djinn-jinn-enter"
                      : "djinn-jinn-visible"
                  }`}
                />
              )}
            </div>

            {isRevealed && (
              <div className="djinn-content-enter w-full">
                <p className="text-gray-600 mb-6">{introText}</p>

                <form onSubmit={onSubmit} className="w-full space-y-4">
                  <label className="block">
                    <input
                      type="text"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      autoComplete="off"
                      spellCheck={false}
                      className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-center text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      placeholder={t("djinn.codePlaceholder")}
                    />
                  </label>

                  <div className="flex justify-center">
                    <button
                      type="submit"
                      disabled={!canSubmit}
                      className="rounded bg-indigo-700 px-4 py-2 text-white disabled:cursor-not-allowed disabled:bg-gray-400"
                    >
                      {loading ? t("djinn.submitting") : t("djinn.submit")}
                    </button>
                  </div>
                </form>

                {feedback && (
                  <div
                    className={`mt-6 w-full rounded border p-4 text-sm ${
                      feedback.tone === "success"
                        ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                        : feedback.tone === "warn"
                          ? "border-amber-300 bg-amber-50 text-amber-900"
                          : "border-red-300 bg-red-50 text-red-900"
                    }`}
                    role="status"
                  >
                    <p>{feedback.text}</p>
                    {result?.status === "success" && result.medal && (
                      <p className="mt-2 font-medium">
                        {t("djinn.medalUnlocked", {
                          title: result.medal.title,
                        })}
                      </p>
                    )}
                    {(result?.status === "success" ||
                      result?.status === "already_owned") && (
                      <p className="mt-3">
                        <Link
                          to={URL_FRONT_MY_PROFILE}
                          className="text-indigo-700 underline"
                        >
                          {t("djinn.seeProfile")}
                        </Link>
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        </PageContentBlock>
      </div>
    </UserHeroLayout>
  );
};

export default DjinnPage;

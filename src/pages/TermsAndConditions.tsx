import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Header from "../components/generic/header/Header";
import Footer from "../components/generic/footer/Footer";
import { URL_FRONT_COOKIES_RGPD, URL_FRONT_DJINN } from "@/constant/urlsFront";

const TermsAndConditions = () => {
  const { t } = useTranslation();

  const s4Items = t("terms.s4Items", { returnObjects: true }) as string[];

  return (
    <div>
      <Header />
      <div className="m-2 max-w-containerSize mx-auto bg-white p-8">
        <h1 className="text-3xl font-bold text-gray-800">{t("terms.title")}</h1>
        <p className="text-sm text-gray-500 mt-2 mb-6">
          <strong>{t("terms.lastUpdated")}</strong> {t("terms.lastUpdatedDate")}
        </p>
        <p className="text-gray-700 mb-8">{t("terms.intro")}</p>

        <div className="prose prose-lg max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-800">
              {t("terms.s1Title")}
            </h2>
            <p className="text-gray-700 mb-2">{t("terms.s1Body")}</p>
            <p className="text-gray-700">
              <strong>{t("terms.s1ContactLabel")}</strong>{" "}
              <a
                href={`mailto:${t("terms.s1ContactEmail")}`}
                className="text-blue-700 hover:underline"
              >
                {t("terms.s1ContactEmail")}
              </a>
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-800">
              {t("terms.s2Title")}
            </h2>
            <p className="text-gray-700 mb-2">{t("terms.s2Intro")}</p>
            <ul className="list-disc pl-6 space-y-1 text-gray-700 mb-2">
              <li>
                <strong>{t("terms.s2HostName")}</strong> —{" "}
                <a
                  href={t("terms.s2HostSite")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-700 hover:underline"
                >
                  {t("terms.s2HostSite")}
                </a>
              </li>
            </ul>
            <p className="text-gray-700">{t("terms.s2HostNote")}</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-800">
              {t("terms.s3Title")}
            </h2>
            <p className="text-gray-700">{t("terms.s3Body")}</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-800">
              {t("terms.privacyTitle")}
            </h2>
            <p className="text-gray-700">
              {t("terms.privacyBodyBefore")}{" "}
              <Link
                to={URL_FRONT_COOKIES_RGPD}
                className="text-blue-700 hover:underline"
              >
                {t("footer.cookiesRgpdLink")}
              </Link>
              {t("terms.privacyBodyAfter")}
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-800">
              {t("terms.s4Title")}
            </h2>
            <p className="text-gray-700 mb-2">{t("terms.s4Intro")}</p>
            <ul className="list-disc pl-6 space-y-1 text-gray-700 mb-2">
              {Array.isArray(s4Items) &&
                s4Items.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <p className="text-gray-700">{t("terms.s4Moderation")}</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-800">
              {t("terms.s5Title")}
            </h2>
            <p className="text-gray-700">{t("terms.s5Body")}</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-800">
              {t("terms.s6Title")}
            </h2>
            <p className="text-gray-700">{t("terms.s6Body")}</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-800">
              {t("terms.s7Title")}
            </h2>
            <p className="text-gray-700">{t("terms.s7Body")}</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-800">
              {t("terms.s8Title")}
            </h2>
            <p className="text-gray-700">{t("terms.s8Body")}</p>
          </section>

          <div className="mt-10 flex justify-end">
            <Link
              to={URL_FRONT_DJINN}
              className="text-[10px] leading-none text-gray-400 no-underline hover:no-underline hover:text-gray-400 focus:outline-none cursor-default"
            >
              {t("terms.djinnWhisper")}
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default TermsAndConditions;

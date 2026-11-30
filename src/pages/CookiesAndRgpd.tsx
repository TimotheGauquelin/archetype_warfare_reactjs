import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Header from "../components/generic/header/Header";
import Footer from "../components/generic/footer/Footer";
import { URL_FRONT_CGU } from "@/constant/urlsFront";

const CookiesAndRgpd = () => {
  const { t } = useTranslation();

  const dataItems = t("cookiesRgpd.dataItems", {
    returnObjects: true,
  }) as string[];
  const purposeItems = t("cookiesRgpd.purposeItems", {
    returnObjects: true,
  }) as string[];
  const retentionItems = t("cookiesRgpd.retentionItems", {
    returnObjects: true,
  }) as string[];
  const rightsItems = t("cookiesRgpd.rightsItems", {
    returnObjects: true,
  }) as string[];

  return (
    <div>
      <Header />
      <div className="m-2 max-w-containerSize mx-auto bg-white p-8">
        <h1 className="text-3xl font-bold text-gray-800">
          {t("cookiesRgpd.title")}
        </h1>
        <p className="text-sm text-gray-500 mt-2 mb-6">
          <strong>{t("terms.lastUpdated")}</strong> {t("terms.lastUpdatedDate")}
        </p>
        <p className="text-gray-700 mb-4">{t("cookiesRgpd.intro")}</p>
        <p className="text-gray-700 mb-8">
          {t("cookiesRgpd.seeTermsBefore")}{" "}
          <Link to={URL_FRONT_CGU} className="text-blue-700 hover:underline">
            {t("footer.cguLink")}
          </Link>
          {t("cookiesRgpd.seeTermsAfter")}
        </p>

        <div className="prose prose-lg max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-800">
              {t("cookiesRgpd.rgpdTitle")}
            </h2>
            <p className="text-gray-700 mb-2">{t("cookiesRgpd.dataIntro")}</p>
            <ul className="list-disc pl-6 space-y-1 text-gray-700 mb-4">
              {Array.isArray(dataItems) &&
                dataItems.map((item) => <li key={item}>{item}</li>)}
            </ul>

            <h3 className="text-xl font-semibold mb-2 text-gray-800">
              {t("cookiesRgpd.purposeTitle")}
            </h3>
            <p className="text-gray-700 mb-2">{t("cookiesRgpd.purposeIntro")}</p>
            <ul className="list-disc pl-6 space-y-1 text-gray-700 mb-4">
              {Array.isArray(purposeItems) &&
                purposeItems.map((item) => <li key={item}>{item}</li>)}
            </ul>

            <h3 className="text-xl font-semibold mb-2 text-gray-800">
              {t("cookiesRgpd.legalTitle")}
            </h3>
            <p className="text-gray-700 mb-4">{t("cookiesRgpd.legalBody")}</p>

            <h3 className="text-xl font-semibold mb-2 text-gray-800">
              {t("cookiesRgpd.retentionTitle")}
            </h3>
            <ul className="list-disc pl-6 space-y-1 text-gray-700 mb-4">
              {Array.isArray(retentionItems) &&
                retentionItems.map((item) => <li key={item}>{item}</li>)}
            </ul>

            <h3 className="text-xl font-semibold mb-2 text-gray-800">
              {t("cookiesRgpd.rightsTitle")}
            </h3>
            <p className="text-gray-700 mb-2">{t("cookiesRgpd.rightsIntro")}</p>
            <ul className="list-disc pl-6 space-y-1 text-gray-700 mb-2">
              {Array.isArray(rightsItems) &&
                rightsItems.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <p className="text-gray-700 mb-4">{t("cookiesRgpd.rightsContact")}</p>

            <h3 className="text-xl font-semibold mb-2 text-gray-800">
              {t("cookiesRgpd.thirdTitle")}
            </h3>
            <p className="text-gray-700">{t("cookiesRgpd.thirdBody")}</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-800">
              {t("cookiesRgpd.cookiesTitle")}
            </h2>
            <p className="text-gray-700">{t("cookiesRgpd.cookiesBody")}</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-800">
              {t("cookiesRgpd.statsTitle")}
            </h2>
            <p className="text-gray-700">{t("cookiesRgpd.statsBody")}</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-800">
              {t("cookiesRgpd.contactTitle")}
            </h2>
            <p className="text-gray-700">{t("cookiesRgpd.contactBody")}</p>
          </section>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default CookiesAndRgpd;

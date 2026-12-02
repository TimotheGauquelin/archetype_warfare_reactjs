import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PageContentBlock from "@/components/generic/PageContentBlock";
import RevealOnScroll from "@/components/generic/RevealOnScroll";
import {
  URL_FRONT_ARCHETYPES,
  URL_FRONT_BANLIST,
  URL_FRONT_MY_PROFILE,
  URL_FRONT_QUIZ,
  URL_FRONT_TOURNAMENTS,
} from "@/constant/urlsFront";
import { DISCORD_URL } from "@/utils/const/extraLink";
import { renderFormattedText } from "@/utils/quiz/renderFormattedText";
import UserHeroLayout from "./layout";

const RulesPage = () => {
  const { t } = useTranslation();

  const deckItems = t("rules.deckItems", { returnObjects: true }) as string[];
  const seasonItems = t("rules.seasonItems", { returnObjects: true }) as string[];
  const rankItems = t("rules.rankItems", { returnObjects: true }) as string[];
  const rankPointsItems = t("rules.rankPointsItems", {
    returnObjects: true,
  }) as string[];
  const freePlayThemeItems = t("rules.freePlayThemeItems", {
    returnObjects: true,
  }) as string[];
  const freePlayModeItems = t("rules.freePlayModeItems", {
    returnObjects: true,
  }) as string[];
  const freePlayDifficultyItems = t("rules.freePlayDifficultyItems", {
    returnObjects: true,
  }) as string[];
  const quizItems = t("rules.quizItems", { returnObjects: true }) as string[];
  const masterItems = t("rules.masterItems", { returnObjects: true }) as string[];
  const featItems = t("rules.featItems", { returnObjects: true }) as string[];

  return (
    <UserHeroLayout
      mainTitle={t("hero.rules.title")}
      subTitle={t("hero.rules.subtitle")}
    >
      <div className="max-w-containerSize mx-auto w-full px-2">
        <PageContentBlock>
          <RevealOnScroll as="section" className="rounded-xl bg-amber-50 p-6 shadow-sm">
            <h2 className="text-2xl font-extrabold text-amber-800">
              {t("rules.archetypeTitle")}
            </h2>
            <div className="mt-3 space-y-3 text-gray-800 leading-relaxed">
              <p>{renderFormattedText(t("rules.archetypeIntro"))}</p>
              <p>{renderFormattedText(t("rules.archetypeException"))}</p>
              <p>{renderFormattedText(t("rules.archetypeBattleBody"))}</p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll as="section" className="rounded-xl bg-indigo-50 p-6 shadow-sm">
            <h2 className="text-2xl font-extrabold text-indigo-700">
              {t("rules.deckTitle")}
            </h2>
            <p className="mt-3 text-gray-800 leading-relaxed">
              {renderFormattedText(t("rules.deckIntro"))}
            </p>
            <ul className="mt-3 list-disc pl-6 space-y-1 text-gray-800">
              {Array.isArray(deckItems) &&
                deckItems.map((item, index) => (
                  <li key={`deck-${index}`}>{renderFormattedText(item)}</li>
                ))}
            </ul>
            <div className="mt-4 space-y-3 text-gray-800 leading-relaxed">
              <p>
                {t("rules.deckBrowseBefore")}{" "}
                <Link
                  to={URL_FRONT_ARCHETYPES}
                  className="text-indigo-700 font-semibold underline hover:text-indigo-900"
                >
                  {t("rules.deckCta")}
                </Link>{" "}
                {t("rules.deckBrowseAfter")}
              </p>
              <p>{renderFormattedText(t("rules.deckAccountBody"))}</p>
              <p>{renderFormattedText(t("rules.deckToolsBody"))}</p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll as="section" className="rounded-xl bg-red-50 p-6 shadow-sm">
            <h2 className="text-2xl font-extrabold text-red-700">
              {t("rules.banlistTitle")}
            </h2>
            <p className="mt-3 text-gray-800 leading-relaxed">
              {renderFormattedText(t("rules.banlistBody"))}
            </p>
            <p className="mt-3 text-gray-800 leading-relaxed">
              {renderFormattedText(t("rules.banlistEventsBefore"))}{" "}
              <a
                href={DISCORD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-red-700 font-semibold underline hover:text-red-900"
              >
                {t("rules.banlistDiscordLink")}
              </a>
              {t("rules.banlistEventsAfter")}
            </p>
            <p className="mt-4 text-gray-800 leading-relaxed">
              {t("rules.banlistBrowseBefore")}{" "}
              <Link
                to={URL_FRONT_BANLIST}
                className="text-red-700 font-semibold underline hover:text-red-900"
              >
                {t("rules.banlistCta")}
              </Link>{" "}
              {t("rules.banlistBrowseAfter")}
            </p>
          </RevealOnScroll>

          <RevealOnScroll as="section" className="rounded-xl bg-emerald-50 p-6 shadow-sm">
            <h2 className="text-2xl font-extrabold text-emerald-700">
              {t("rules.seasonTitle")}
            </h2>
            <p className="mt-3 text-gray-800 leading-relaxed">
              {renderFormattedText(t("rules.seasonIntro"))}
            </p>
            <ul className="mt-3 list-disc pl-6 space-y-1 text-gray-800">
              {Array.isArray(seasonItems) &&
                seasonItems.map((item, index) => (
                  <li key={`season-${index}`}>{renderFormattedText(item)}</li>
                ))}
            </ul>
          </RevealOnScroll>

          <RevealOnScroll as="section" className="rounded-xl bg-lime-50 p-6 shadow-sm">
            <h2 className="text-2xl font-extrabold text-lime-800">
              {t("rules.seasonSpecialTitle")}
            </h2>
            <p className="mt-3 text-gray-800 leading-relaxed">
              {renderFormattedText(t("rules.seasonSpecialBody"))}
            </p>
          </RevealOnScroll>

          <RevealOnScroll as="section" className="rounded-xl bg-teal-50 p-6 shadow-sm">
            <h2 className="text-2xl font-extrabold text-teal-800">
              {t("rules.rankTitle")}
            </h2>
            <p className="mt-3 text-gray-800 leading-relaxed">
              {renderFormattedText(t("rules.rankIntro"))}
            </p>
            <ul className="mt-3 list-disc pl-6 space-y-1 text-gray-800">
              {Array.isArray(rankItems) &&
                rankItems.map((item, index) => (
                  <li key={`rank-${index}`}>{renderFormattedText(item)}</li>
                ))}
            </ul>
            <p className="mt-4 text-gray-800 leading-relaxed">
              {renderFormattedText(t("rules.rankPointsIntro"))}
            </p>
            <ul className="mt-3 list-disc pl-6 space-y-1 text-gray-800">
              {Array.isArray(rankPointsItems) &&
                rankPointsItems.map((item, index) => (
                  <li key={`rank-pts-${index}`}>{renderFormattedText(item)}</li>
                ))}
            </ul>
            <p className="mt-4 text-gray-800 leading-relaxed">
              {renderFormattedText(t("rules.rankExample"))}
            </p>
            <p className="mt-3 text-gray-800 leading-relaxed">
              {renderFormattedText(t("rules.rankReset"))}
            </p>
          </RevealOnScroll>

          <RevealOnScroll as="section" className="rounded-xl bg-blue-50 p-6 shadow-sm">
            <h2 className="text-2xl font-extrabold text-blue-700">
              {t("rules.tournamentTitle")}
            </h2>
            <p className="mt-3 text-gray-800 leading-relaxed">
              {renderFormattedText(t("rules.tournamentIntro"))}
            </p>

            <h3 className="mt-5 text-xl font-bold text-blue-800">
              {t("rules.tournamentCommunityTitle")}
            </h3>
            <p className="mt-2 text-gray-800 leading-relaxed">
              {renderFormattedText(t("rules.tournamentCommunityBody"))}
            </p>

            <h3 className="mt-5 text-xl font-bold text-blue-800">
              {t("rules.tournamentOfficialTitle")}
            </h3>
            <p className="mt-2 text-gray-800 leading-relaxed">
              {renderFormattedText(t("rules.tournamentOfficialBody"))}
            </p>

            <p className="mt-4 text-gray-800 leading-relaxed">
              {t("rules.tournamentBrowseBefore")}{" "}
              <Link
                to={URL_FRONT_TOURNAMENTS}
                className="text-blue-700 font-semibold underline hover:text-blue-900"
              >
                {t("rules.tournamentCta")}
              </Link>{" "}
              {t("rules.tournamentBrowseAfter")}
            </p>
          </RevealOnScroll>

          <RevealOnScroll as="section" className="rounded-xl bg-purple-50 p-6 shadow-sm">
            <h2 className="text-2xl font-extrabold text-purple-700">
              {t("rules.freePlayTitle")}
            </h2>
            <p className="mt-3 text-gray-800 leading-relaxed">
              {renderFormattedText(t("rules.freePlayIntro"))}
            </p>
            <p className="mt-3 text-gray-800 leading-relaxed">
              {renderFormattedText(t("rules.freePlayBadges"))}
            </p>

            <h3 className="mt-5 text-xl font-bold text-purple-800">
              {t("rules.freePlayThemesTitle")}
            </h3>
            <ul className="mt-2 list-disc pl-6 space-y-1 text-gray-800">
              {Array.isArray(freePlayThemeItems) &&
                freePlayThemeItems.map((item, index) => (
                  <li key={`theme-${index}`}>{renderFormattedText(item)}</li>
                ))}
            </ul>

            <h3 className="mt-5 text-xl font-bold text-purple-800">
              {t("rules.freePlayModesTitle")}
            </h3>
            <ul className="mt-2 list-disc pl-6 space-y-1 text-gray-800">
              {Array.isArray(freePlayModeItems) &&
                freePlayModeItems.map((item, index) => (
                  <li key={`mode-${index}`}>{renderFormattedText(item)}</li>
                ))}
            </ul>

            <h3 className="mt-5 text-xl font-bold text-purple-800">
              {t("rules.freePlayDifficultyTitle")}
            </h3>
            <ul className="mt-2 list-disc pl-6 space-y-1 text-gray-800">
              {Array.isArray(freePlayDifficultyItems) &&
                freePlayDifficultyItems.map((item, index) => (
                  <li key={`diff-${index}`}>{renderFormattedText(item)}</li>
                ))}
            </ul>

            <p className="mt-4 text-gray-800 leading-relaxed">
              {t("rules.freePlayBrowseBefore")}{" "}
              <Link
                to={URL_FRONT_QUIZ}
                className="text-purple-700 font-semibold underline hover:text-purple-900"
              >
                {t("rules.freePlayCta")}
              </Link>{" "}
              {t("rules.freePlayBrowseAfter")}
            </p>
          </RevealOnScroll>

          <RevealOnScroll as="section" className="rounded-xl bg-violet-50 p-6 shadow-sm">
            <h2 className="text-2xl font-extrabold text-violet-700">
              {t("rules.quizTitle")}
            </h2>
            <p className="mt-3 text-gray-800 leading-relaxed">
              {renderFormattedText(t("rules.quizIntro"))}
            </p>
            <ul className="mt-3 list-disc pl-6 space-y-1 text-gray-800">
              {Array.isArray(quizItems) &&
                quizItems.map((item, index) => (
                  <li key={`quiz-${index}`}>{renderFormattedText(item)}</li>
                ))}
            </ul>
          </RevealOnScroll>

          <RevealOnScroll as="section" className="rounded-xl bg-fuchsia-50 p-6 shadow-sm">
            <h2 className="text-2xl font-extrabold text-fuchsia-700">
              {t("rules.masterTitle")}
            </h2>
            <p className="mt-3 text-gray-800 leading-relaxed">
              {renderFormattedText(t("rules.masterIntro"))}
            </p>
            <ul className="mt-3 list-disc pl-6 space-y-1 text-gray-800">
              {Array.isArray(masterItems) &&
                masterItems.map((item, index) => (
                  <li key={`master-${index}`}>{renderFormattedText(item)}</li>
                ))}
            </ul>
          </RevealOnScroll>

          <RevealOnScroll as="section" className="rounded-xl bg-orange-50 p-6 shadow-sm">
            <h2 className="text-2xl font-extrabold text-orange-800">
              {t("rules.featTitle")}
            </h2>
            <p className="mt-3 text-gray-800 leading-relaxed">
              {renderFormattedText(t("rules.featIntro"))}
            </p>
            <ul className="mt-3 list-disc pl-6 space-y-1 text-gray-800">
              {Array.isArray(featItems) &&
                featItems.map((item, index) => (
                  <li key={`feat-${index}`}>{renderFormattedText(item)}</li>
                ))}
            </ul>
            <p className="mt-4 text-gray-800 leading-relaxed">
              {renderFormattedText(t("rules.featProfileBefore"))}{" "}
              <Link
                to={URL_FRONT_MY_PROFILE}
                className="text-orange-800 font-semibold underline hover:text-orange-950"
              >
                {t("rules.featProfileLink")}
              </Link>
              {t("rules.featProfileAfter")}
            </p>
            <p className="mt-3 text-gray-800 leading-relaxed">
              {renderFormattedText(t("rules.featHidden"))}
            </p>
          </RevealOnScroll>
        </PageContentBlock>
      </div>
    </UserHeroLayout>
  );
};

export default RulesPage;

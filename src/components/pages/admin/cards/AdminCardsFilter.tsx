import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { FaLanguage, FaObjectUngroup, FaTrash } from "react-icons/fa";
import usePopup from "../../../../hooks/usePopup";
import PopUp from "../../../generic/PopUp";
import { Input } from "../../../generic/form/input/Input";
import SelectInput from "../../../generic/form/SelectInput";
import { attributeToFrench } from "../../../../utils/trad/attribute";
import { cardTypeToFrench } from "../../../../utils/trad/cardType";
import type { CardSearchCriteria } from "../../../../types";

interface AdminCardsFilterProps {
  cardTypes: Array<{ id: number; label: string }>;
  attributes: Array<{ id: number; label: string }>;
  criteria: CardSearchCriteria;
  setCriteria: React.Dispatch<React.SetStateAction<CardSearchCriteria>>;
  resetAllFilters: () => void;
  /** Sur l'ajout/modif d'archétype : 3 champs par ligne sur PC. */
  compact?: boolean;
  /** Affiche « Actions générales » (ex. vider le deck utilisateur). */
  onClearAllDeckCards?: () => void;
  /** Admin /cards : action « Sans texte FR » dans Actions générales. */
  showTranslationFilter?: boolean;
  /** Remet la pagination à 1 quand un filtre change. */
  onPageReset?: () => void;
}

type FilterForm = CardSearchCriteria & Record<string, unknown>;

const numberInputClass =
  "mt-0 sscreen:mt-2 p-2 bg-white border border-slate-100 rounded-md outline-none focus:outline-none w-full";

const AdminCardsFilter: React.FC<AdminCardsFilterProps> = ({
  cardTypes,
  attributes,
  criteria,
  setCriteria,
  resetAllFilters,
  compact = false,
  onClearAllDeckCards,
  showTranslationFilter = false,
  onPageReset,
}) => {
  const { t, i18n } = useTranslation();
  const isFrench = i18n.language?.startsWith("fr");
  const { isOpen, popupConfig, closePopup, showConfirmDialog } = usePopup();
  const [displayGeneralActions, setDisplayGeneralActions] = useState(
    Boolean(criteria.missing_fr) || Boolean(criteria.without_archetype)
  );

  const filterData = criteria as FilterForm;
  const setFilterData = setCriteria as React.Dispatch<
    React.SetStateAction<FilterForm>
  >;

  const showGeneralActionsToggle =
    Boolean(onClearAllDeckCards) || showTranslationFilter;

  const cardTypeOptions = useMemo(
    () =>
      cardTypes.map((cardType) => ({
        id: cardType.label,
        label: isFrench ? cardTypeToFrench(cardType.label) : cardType.label,
      })),
    [cardTypes, isFrench]
  );

  const attributeOptions = useMemo(
    () =>
      attributes.map((attribute) => ({
        id: attribute.label,
        label: isFrench
          ? attributeToFrench(attribute.label)
          : attribute.label,
      })),
    [attributes, isFrench]
  );

  const handleResetAllFiltersButton = () => {
    showConfirmDialog({
      title: "Confirmer la réinitialisation des filtres",
      message:
        "Êtes-vous sûr de vouloir réinitialiser tous les filtres de recherche ?",
      onConfirm: () => {
        resetAllFilters();
      },
    });
  };

  const handleClearAllDeckCards = () => {
    if (!onClearAllDeckCards) return;
    showConfirmDialog({
      title: t("profile.clearAllDeckCardsTitle"),
      message: t("profile.clearAllDeckCardsConfirm"),
      onConfirm: () => {
        onClearAllDeckCards();
      },
    });
  };

  const setNumberField = (
    field: keyof CardSearchCriteria,
    raw: string
  ) => {
    const value = raw === "" ? undefined : Number(raw);
    setCriteria((prev) => ({
      ...prev,
      [field]: value,
      page: 1,
    }));
    onPageReset?.();
  };

  const setFilterWithPageReset: React.Dispatch<
    React.SetStateAction<FilterForm>
  > = (v) => {
    setFilterData((prev) => {
      const next =
        typeof v === "function"
          ? (v as (p: FilterForm) => FilterForm)(prev)
          : v;
      return { ...next, page: 1 };
    });
    onPageReset?.();
  };

  const toggleMissingFr = () => {
    setCriteria((prev) => ({
      ...prev,
      missing_fr: !prev.missing_fr,
      page: 1,
    }));
    onPageReset?.();
  };

  const toggleWithoutArchetype = () => {
    setCriteria((prev) => ({
      ...prev,
      without_archetype: !prev.without_archetype,
      page: 1,
    }));
    onPageReset?.();
  };

  // Mobile : nom plein / niveau+type+attribut ; ATK/DEF dès sscreen
  const nameWrap = compact
    ? "col-span-6 sscreen:col-span-4"
    : "col-span-12 tablet:col-span-6 sscreen:col-span-3";
  const levelWrap = compact
    ? "col-span-6 sscreen:col-span-4 flex flex-col"
    : "col-span-4 tablet:col-span-3 sscreen:col-span-1 flex flex-col";
  const atkDefWrap = compact
    ? "hidden sscreen:flex sscreen:flex-col col-span-6 sscreen:col-span-4"
    : "hidden sscreen:flex sscreen:flex-col col-span-6 sscreen:col-span-1";
  const typeWrap = compact
    ? "col-span-6 sscreen:col-span-4"
    : "col-span-4 tablet:col-span-3 sscreen:col-span-2";
  const attributeWrap = compact
    ? "col-span-6 sscreen:col-span-4"
    : "col-span-4 tablet:col-span-6 sscreen:col-span-2";

  return (
    <div className="border border-gray-200 bg-slate-100 rounded p-2 tablet:p-3">
      <div className="flex flex-col tablet:flex-row tablet:justify-between gap-2">
        <h2 className="text-md font-semibold">{t("filters.title")}</h2>
        <div className="flex flex-row tablet:flex-col flex-wrap tablet:items-end gap-x-4 gap-y-1 text-sm">
          <button
            type="button"
            className="hover:text-red-500 cursor-pointer text-left"
            onClick={() => handleResetAllFiltersButton()}
          >
            {t("filters.reset")}
          </button>
          {showGeneralActionsToggle && (
            <button
              type="button"
              className="hover:text-blue-500 cursor-pointer text-left"
              onClick={() => setDisplayGeneralActions((prev) => !prev)}
            >
              {t("filters.generalActions")}
            </button>
          )}
        </div>
      </div>

      <div
        className={`grid grid-cols-12 items-end pt-2 gap-2 ${
          compact ? "sscreen:gap-2" : "tablet:gap-3 sscreen:gap-4"
        } [&_input]:mt-0 sscreen:[&_input]:mt-2 [&>div>div]:mt-0 sscreen:[&>div>div]:mt-2 [&>div>div]:space-y-0`}
      >
        <div className={nameWrap}>
          <Input
            attribute="name"
            data={filterData}
            setAction={setFilterWithPageReset}
            placeholder={t("common.searchCard")}
            inputType="text"
            colSpanWidth="12"
          />
        </div>
        <div className={levelWrap}>
          <input
            className={numberInputClass}
            placeholder="Level"
            type="number"
            value={criteria.level ?? ""}
            onChange={(e) => setNumberField("level", e.target.value)}
            aria-label="Level"
          />
        </div>
        <div className={atkDefWrap}>
          <input
            className={numberInputClass}
            placeholder="Atk <"
            type="number"
            step="50"
            min="0"
            max={5000}
            value={criteria.min_atk ?? ""}
            onChange={(e) => setNumberField("min_atk", e.target.value)}
            aria-label="ATK min"
          />
        </div>
        <div className={atkDefWrap}>
          <input
            className={numberInputClass}
            placeholder="Atk >"
            type="number"
            step="50"
            min="0"
            max="5000"
            value={criteria.max_atk ?? ""}
            onChange={(e) => setNumberField("max_atk", e.target.value)}
            aria-label="ATK max"
          />
        </div>
        <div className={atkDefWrap}>
          <input
            className={numberInputClass}
            placeholder="Def <"
            type="number"
            step="50"
            min="0"
            max={5000}
            value={criteria.min_def ?? ""}
            onChange={(e) => setNumberField("min_def", e.target.value)}
            aria-label="DEF min"
          />
        </div>
        <div className={atkDefWrap}>
          <input
            className={numberInputClass}
            placeholder="Def >"
            type="number"
            step="50"
            min="0"
            max={5000}
            value={criteria.max_def ?? ""}
            onChange={(e) => setNumberField("max_def", e.target.value)}
            aria-label="DEF max"
          />
        </div>
        <div className={typeWrap}>
          <SelectInput
            attribute="card_type"
            data={filterData}
            setAction={setFilterWithPageReset}
            defaultOptionLabel={t("filters.noType")}
            options={cardTypeOptions}
            colSpanWidth="12"
            ariaLabel="Type de carte"
          />
        </div>
        <div className={attributeWrap}>
          <SelectInput
            attribute="attribute"
            data={filterData}
            setAction={setFilterWithPageReset}
            defaultOptionLabel={t("filters.noAttribute")}
            options={attributeOptions}
            colSpanWidth="12"
            ariaLabel="Attribut"
          />
        </div>
      </div>

      {displayGeneralActions && showGeneralActionsToggle && (
        <div className="flex flex-wrap bg-white border border-gray-200 rounded-lg p-2 mt-2 gap-2">
          {showTranslationFilter && (
            <>
              <button
                type="button"
                className={`flex items-center p-1 rounded font-semibold text-sm ${
                  criteria.missing_fr
                    ? "bg-indigo-100 hover:bg-indigo-200 text-indigo-700"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                }`}
                onClick={toggleMissingFr}
                aria-pressed={Boolean(criteria.missing_fr)}
              >
                <FaLanguage className="mr-2 shrink-0" />
                {t("filters.missingFr")}
              </button>
              <button
                type="button"
                className={`flex items-center p-1 rounded font-semibold text-sm ${
                  criteria.without_archetype
                    ? "bg-amber-100 hover:bg-amber-200 text-amber-800"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                }`}
                onClick={toggleWithoutArchetype}
                aria-pressed={Boolean(criteria.without_archetype)}
              >
                <FaObjectUngroup className="mr-2 shrink-0" />
                {t("filters.withoutArchetype")}
              </button>
            </>
          )}
          {onClearAllDeckCards && (
            <button
              type="button"
              className="flex items-center bg-red-100 hover:bg-red-200 p-1 rounded text-red-500 font-semibold text-sm"
              onClick={handleClearAllDeckCards}
            >
              <FaTrash className="mr-2 shrink-0" />
              {t("profile.clearAllDeckCards")}
            </button>
          )}
        </div>
      )}

      <PopUp
        isOpen={isOpen}
        onClose={closePopup}
        title={popupConfig.title}
        className={popupConfig.className}
        showCloseButton={popupConfig.showCloseButton}
        closeOnBackdropClick={popupConfig.closeOnBackdropClick}
      >
        {popupConfig.content}
      </PopUp>
    </div>
  );
};

export default AdminCardsFilter;

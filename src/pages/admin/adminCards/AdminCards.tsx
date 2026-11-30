import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import api_aw from "../../../api/api_aw";
import Loader from "../../../components/generic/Loader";
import AdminBodyHeader from "../../../components/pages/admin/AdminBodyHeader";
import AdminStructure from "../adminLayout";
import AdminCardsFilter from "../../../components/pages/admin/cards/AdminCardsFilter";
import AdminCardsPagination from "../../../components/pages/admin/cards/AdminCardsPagination";
import { getCardTypes } from "../../../services/cardtype";
import { getAttributes } from "../../../services/attribute";
import { deleteCardById, searchCards } from "../../../services/card";
import type { Card, CardSearchCriteria, Pagination } from "../../../types";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../../types";
import usePersistedListPage from "../../../hooks/usePersistedListPage";
import usePersistedListFilters from "../../../hooks/usePersistedListFilters";
import { useDebounce } from "@/utils/functions/debounce/useDebounce";
import { FaTrash } from "react-icons/fa";
import usePopup from "../../../hooks/usePopup";
import PopUp from "../../../components/generic/PopUp";
import { URL_FRONT_ADMIN_CARD_ADD } from "../../../constant/urlsFront";

const DEFAULT_CARD_CRITERIA: CardSearchCriteria = {
  name: "",
  card_type: "",
  level: undefined,
  min_atk: undefined,
  max_atk: undefined,
  min_def: undefined,
  max_def: undefined,
  attribute: "",
  missing_fr: false,
  without_archetype: false,
};

interface ApiCard {
  id: number;
  name: string;
  level?: number;
  atk?: number;
  def?: number;
  attribute?: string;
  desc?: string;
  card_images?: Array<{ image_url: string }>;
  type: string;
  race?: string;
  frameType?: string;
}

interface CardType {
  id: number;
  label: string;
  [key: string]: unknown;
}

interface Attribute {
  id: number;
  label: string;
  [key: string]: unknown;
}

const AdminCards = () => {
  const [cards, setCards] = useState<Card[]>([]);
  const [criteria, setCriteria] = usePersistedListFilters(
    "admin-cards",
    DEFAULT_CARD_CRITERIA
  );

  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    totalPages: 0,
    currentPage: 1,
    pageSize: 30,
  });
  const [size] = useState(30);
  const [page, setPage] = usePersistedListPage("admin-cards");

  const [cardTypes, setCardTypes] = useState<CardType[]>([]);
  const [attributes, setAttributes] = useState<Attribute[]>([]);
  const [databaseUpdateLoader, setDatabaseUpdateLoader] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const locale = useSelector((state: RootState) => state.locale?.value ?? "fr");
  const debouncedName = useDebounce((criteria.name ?? "").trim(), 450);
  const abortControllerRef = useRef<AbortController | null>(null);
  const { isOpen, popupConfig, closePopup, showConfirmDialog } = usePopup();

  const navigate = useNavigate();

  const handleDeleteCard = (card: Card) => {
    const cardId = String(card.id);
    showConfirmDialog({
      title: "Supprimer la carte",
      message: `Supprimer définitivement « ${card.name} » ? Les liens decks / banlists associés seront aussi retirés.`,
      confirmText: "Supprimer",
      cancelText: "Annuler",
      onConfirm: () => {
        setDeletingId(cardId);
        void deleteCardById(cardId)
          .then(() => {
            toast.success(`Carte « ${card.name} » supprimée`);
            setRefresh(true);
          })
          .catch(() => {
            toast.error("Impossible de supprimer la carte");
          })
          .finally(() => {
            setDeletingId(null);
          });
      },
    });
  };

  const mapApiCardToPayload = (
    card: ApiCard,
    frCard?: ApiCard
  ) => {
    const translations = [
      {
        locale: "en",
        name: card.name,
        description: card.desc ?? null,
      },
    ];

    if (frCard?.name) {
      translations.push({
        locale: "fr",
        name: frCard.name,
        description: frCard.desc ?? null,
      });
    }

    return {
      id: card.id,
      name: card.name,
      level: card.level ? card.level : null,
      atk: card.atk === 0 ? 0 : card.atk && card.atk > 0 ? card.atk : null,
      def: card.def === 0 ? 0 : card.def && card.def > 0 ? card.def : null,
      attribute: card.attribute ? card.attribute.toLowerCase() : null,
      description: card.desc ? card.desc : null,
      img_url: card?.card_images?.[0]?.image_url,
      type: card.type.includes("Monster") ? (card.race ?? null) : null,
      card_type: card.type.includes("Monster")
        ? card.type
        : card.type.includes("Spell") || card.type.includes("Trap")
          ? `${card.race || ""} ${card.type.replace(" Card", "")}`
          : null,
      translations,
    };
  };

  const updateDatabase = async () => {
    setDatabaseUpdateLoader(true);

    try {
      const [enResponse, frResponse] = await Promise.all([
        axios.get(`https://db.ygoprodeck.com/api/v7/cardinfo.php`),
        axios.get(`https://db.ygoprodeck.com/api/v7/cardinfo.php?language=fr`),
      ]);

      const enCards: ApiCard[] = enResponse?.data?.data || [];
      const frCards: ApiCard[] = frResponse?.data?.data || [];
      const frById = new Map<number, ApiCard>(
        frCards.map((card) => [card.id, card])
      );

      const cardsSchema = enCards
        .filter(
          (card) => card.frameType !== "skill" && card.frameType !== "token"
        )
        .map((card) => mapApiCardToPayload(card, frById.get(card.id)));

      const response = await api_aw.post(`/cards`, cardsSchema);

      if (response.status === 201 || response.status === 207) {
        setRefresh(true);
        toast.success(
          response.data?.message ?? "Base de données des cartes mise à jour"
        );
        if (response.data?.errors?.length) {
          toast.warn(
            `${response.data.errors.length} erreur(s) — détail dans la console`
          );
          console.table(response.data.errors);
        }
      }
    } catch (err: unknown) {
      const axiosError = err as {
        response?: { data?: { message?: string; errors?: unknown[] } };
      };
      const message =
        axiosError.response?.data?.message ?? "Erreur de la mise à jour";
      const errors = axiosError.response?.data?.errors;
      toast.error(message);
      if (errors?.length) {
        toast.warn(`${errors.length} erreur(s) — détail dans la console`);
        console.table(errors);
      }
    } finally {
      setDatabaseUpdateLoader(false);
    }
  };

  const resetAllFilters = () => {
    setCriteria({ ...DEFAULT_CARD_CRITERIA });
    setPage(1);
    toast.success("Vous avez mis les filtres à leur état d'origine.");
  };

  useEffect(() => {
    getCardTypes(setCardTypes);
    getAttributes(setAttributes);
  }, []);

  useEffect(() => {
    if (debouncedName.length === 1) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    void searchCards(
      setCards,
      setPagination,
      size,
      page,
      debouncedName.length >= 2 ? debouncedName : undefined,
      criteria.card_type,
      criteria.level,
      criteria.min_atk,
      criteria.max_atk,
      criteria.min_def,
      criteria.max_def,
      criteria.attribute,
      signal,
      Boolean(criteria.missing_fr),
      locale,
      Boolean(criteria.without_archetype)
    );
    setRefresh(false);

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [
    debouncedName,
    criteria.card_type,
    criteria.level,
    criteria.min_atk,
    criteria.max_atk,
    criteria.min_def,
    criteria.max_def,
    criteria.attribute,
    criteria.missing_fr,
    criteria.without_archetype,
    page,
    size,
    refresh,
    locale,
  ]);

  return (
    <AdminStructure>
      <AdminBodyHeader
        label="Cartes"
        catchphrase="Recherche et vérification de la base de cartes"
        buttonUrl={URL_FRONT_ADMIN_CARD_ADD}
        buttonLabel="Créer une carte"
        actionButton={() => {
          updateDatabase();
        }}
        actionButtonColor={`h-fit w-full sscreen:w-auto text-sm tablet:text-base ${
          databaseUpdateLoader
            ? "bg-gray-200"
            : "bg-green-500 hover:bg-green-600"
        } p-2 rounded text-white font-bold cursor-pointer`}
        actionButtonText="Mettre à jour la BDD"
        actionButtonDisabled={databaseUpdateLoader}
      />

      {databaseUpdateLoader === false ? (
        <section className="bg-white border border-gray-200 rounded-lg p-2.5 tablet:p-4 shadow-sm mb-6 tablet:mb-10 space-y-3 overflow-hidden">
          <AdminCardsFilter
            cardTypes={cardTypes}
            criteria={criteria}
            setCriteria={setCriteria}
            resetAllFilters={resetAllFilters}
            attributes={attributes}
            showTranslationFilter
            onPageReset={() => setPage(1)}
          />

          {cards?.length > 0 ? (
            <div className="bg-gray-100 border border-gray-200 rounded p-2 tablet:p-3">
              <div className="grid grid-cols-3 tablet:grid-cols-5 sscreen:grid-cols-8 lscreen:grid-cols-10 gap-1.5 tablet:gap-2">
                {cards.map((card) => {
                  const cardId = String(card.id);
                  const isDeleting = deletingId === cardId;
                  return (
                    <div
                      key={cardId}
                      className="group relative text-left min-w-0"
                    >
                      <button
                        type="button"
                        className="w-full cursor-pointer hover:opacity-80 transition-opacity text-left min-w-0 disabled:opacity-50"
                        disabled={isDeleting}
                        onClick={() => {
                          navigate(`/admin/cards/${cardId}`);
                        }}
                      >
                        <img
                          className="w-full rounded aspect-[59/86] object-cover bg-gray-200"
                          src={card.img_url}
                          alt={card.name}
                          loading="lazy"
                        />
                        <span
                          className="text-xs text-gray-700 mt-0.5 block truncate min-w-0"
                          title={card.name}
                        >
                          {card.name}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity duration-150 bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-full shadow disabled:opacity-50"
                        aria-label={`Supprimer ${card.name}`}
                        title="Supprimer"
                        disabled={isDeleting}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleDeleteCard(card);
                        }}
                      >
                        <FaTrash className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="p-3 tablet:p-4 border border-gray-200 rounded text-center text-gray-500 text-sm">
              Aucune carte trouvée.
            </div>
          )}

          <AdminCardsPagination
            currentPage={pagination.currentPage}
            setPagination={setPage}
            setRefresh={setRefresh}
            itemsTotalCount={pagination.total}
            totalPages={pagination.totalPages}
            pageSize={pagination.pageSize}
          />
        </section>
      ) : (
        <Loader />
      )}

      <ToastContainer />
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
    </AdminStructure>
  );
};

export default AdminCards;

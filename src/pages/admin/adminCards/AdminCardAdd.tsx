import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import AdminBodyHeader from "../../../components/pages/admin/AdminBodyHeader";
import AdminStructure from "../adminLayout";
import {
  createCardByAdmin,
  type CreateCardPayload,
} from "../../../services/card";
import { URL_FRONT_ADMIN_CARD_DETAIL } from "../../../constant/urlsFront";
import { useCardTypes } from "../../../hooks/useCardTypes";
import { useAttributes } from "../../../hooks/useAttributes";
import { cardTypeToFrench } from "@/utils/trad/cardType";
import { attributeToFrench } from "@/utils/trad/attribute";
import { MONSTER_TYPE_LABELS, monsterTypeToFrench } from "@/utils/trad/monsterType";
import type { CardType } from "../../../redux/slice/cardTypeSlice";
import type { Attribute } from "../../../redux/slice/attributeSlice";

const isSpellOrTrap = (label: string | undefined): boolean =>
  Boolean(label && /Spell|Trap/i.test(label));

const isLinkMonster = (label: string | undefined): boolean =>
  Boolean(label && /Link/i.test(label));

const isXyzMonster = (label: string | undefined): boolean =>
  Boolean(label && /XYZ/i.test(label));

type LocaleTab = "fr" | "en";

type FormState = {
  id: string;
  name: string;
  name_fr: string;
  description: string;
  description_fr: string;
  img_url: string;
  artwork_url: string;
  card_type: string;
  type: string;
  attribute: string;
  level: string;
  atk: string;
  def: string;
};

const EMPTY_FORM: FormState = {
  id: "",
  name: "",
  name_fr: "",
  description: "",
  description_fr: "",
  img_url: "",
  artwork_url: "",
  card_type: "",
  type: "",
  attribute: "",
  level: "",
  atk: "",
  def: "",
};

const tabClass = (active: boolean) =>
  `py-2 px-4 rounded-t-md cursor-pointer ${
    active
      ? "text-blue-700 bg-blue-200 hover:bg-blue-300"
      : "text-gray-700 bg-gray-200 hover:bg-gray-300"
  }`;

const AdminCardAdd = () => {
  const navigate = useNavigate();
  const { cardTypes } = useCardTypes();
  const { attributes } = useAttributes();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [activeTab, setActiveTab] = useState<LocaleTab>("fr");
  const [isSaving, setIsSaving] = useState(false);

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const displayTitle =
    form.name_fr.trim() || form.name.trim() || form.id.trim() || "Nouvelle carte";

  const handleSubmit = async () => {
    const id = form.id.trim();
    const name = form.name.trim() || form.name_fr.trim();
    if (!id) {
      toast.error("L'ID de la carte est obligatoire");
      return;
    }
    if (!/^[A-Za-z0-9_-]{1,16}$/.test(id)) {
      toast.error("ID invalide (1–16 caractères alphanumériques, _ ou -)");
      return;
    }
    if (!form.card_type.trim()) {
      toast.error("Le type de carte est obligatoire");
      return;
    }
    if (!name) {
      toast.error("Le nom (EN ou FR) est obligatoire");
      return;
    }

    const toOptionalNumber = (raw: string): number | null => {
      const trimmed = raw.trim();
      if (!trimmed) return null;
      const n = Number(trimmed);
      return Number.isFinite(n) ? n : null;
    };

    const payload: CreateCardPayload = {
      id,
      name: form.name.trim() || name,
      name_fr: form.name_fr.trim() || undefined,
      description: form.description.trim() || null,
      description_fr: form.description_fr.trim() || null,
      img_url: form.img_url.trim() || null,
      artwork_url: form.artwork_url.trim() || null,
      card_type: form.card_type,
      type: isSpellOrTrap(form.card_type) ? null : form.type || null,
      attribute: isSpellOrTrap(form.card_type) ? null : form.attribute || null,
      level: isSpellOrTrap(form.card_type) ? null : toOptionalNumber(form.level),
      atk: isSpellOrTrap(form.card_type) ? null : toOptionalNumber(form.atk),
      def:
        isSpellOrTrap(form.card_type) || isLinkMonster(form.card_type)
          ? null
          : toOptionalNumber(form.def),
    };

    setIsSaving(true);
    try {
      const created = await createCardByAdmin(payload);
      toast.success(`Carte « ${created.name} » créée`);
      navigate(URL_FRONT_ADMIN_CARD_DETAIL.replace(":cardId", String(created.id)));
    } catch (error) {
      const message =
        error &&
        typeof error === "object" &&
        "message" in error &&
        typeof (error as { message: unknown }).message === "string"
          ? (error as { message: string }).message
          : "Impossible de créer la carte";
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminStructure>
      <AdminBodyHeader
        label="Créer une carte"
        catchphrase="Ajout manuel (protégé contre le sync YGO)"
        returnButton
      />

      <div className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden mb-8">
        <div className="flex flex-col sm:flex-row gap-6 p-6 border-b border-gray-100">
          <div className="flex-shrink-0">
            {form.img_url.trim() ? (
              <img
                src={form.img_url.trim()}
                alt={displayTitle}
                className="h-auto max-h-48 w-full rounded-lg object-contain sm:w-40 bg-gray-50"
              />
            ) : (
              <div className="h-48 w-full sm:w-40 rounded-lg bg-gray-100 border border-dashed border-gray-300 flex items-center justify-center text-xs text-gray-400 text-center px-2">
                Aperçu image
              </div>
            )}
          </div>

          <div className="w-full min-w-0 space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{displayTitle}</h2>
              <div className="mt-2 max-w-md">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ID *
                </label>
                <input
                  type="text"
                  value={form.id}
                  onChange={(e) => updateField("id", e.target.value)}
                  className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900"
                  placeholder="Ex: 89631139"
                  maxLength={16}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  value={form.img_url}
                  onChange={(e) => updateField("img_url", e.target.value)}
                  className="w-full rounded border border-gray-300 px-3 py-2"
                  placeholder="https://…"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Artwork URL (crop)
                </label>
                <input
                  type="url"
                  value={form.artwork_url}
                  onChange={(e) => updateField("artwork_url", e.target.value)}
                  className="w-full rounded border border-gray-300 px-3 py-2"
                  placeholder="Optionnel"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type de carte *
              </label>
              <select
                value={form.card_type}
                onChange={(e) => updateField("card_type", e.target.value)}
                className="w-full max-w-md rounded border border-gray-300 px-3 py-2 text-gray-900"
                required
              >
                <option value="">Sélectionner un type</option>
                {cardTypes.map((ct: CardType) => (
                  <option key={ct.id} value={ct.label}>
                    {cardTypeToFrench(ct.label)}
                  </option>
                ))}
              </select>
            </div>

            {!isSpellOrTrap(form.card_type) && (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 max-w-2xl">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {isXyzMonster(form.card_type) ? "Rang" : "Niveau"}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.level}
                    onChange={(e) => updateField("level", e.target.value)}
                    className="w-full rounded border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ATK
                  </label>
                  <input
                    type="number"
                    value={form.atk}
                    onChange={(e) => updateField("atk", e.target.value)}
                    className="w-full rounded border border-gray-300 px-3 py-2"
                  />
                </div>
                {!isLinkMonster(form.card_type) && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      DEF
                    </label>
                    <input
                      type="number"
                      value={form.def}
                      onChange={(e) => updateField("def", e.target.value)}
                      className="w-full rounded border border-gray-300 px-3 py-2"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Attribut
                  </label>
                  <select
                    value={form.attribute}
                    onChange={(e) =>
                      updateField("attribute", e.target.value.toLowerCase())
                    }
                    className="w-full rounded border border-gray-300 px-3 py-2"
                  >
                    <option value="">Sélectionner</option>
                    {attributes.map((attr: Attribute) => (
                      <option
                        key={attr.id}
                        value={String(attr.label).toLowerCase()}
                      >
                        {attributeToFrench(String(attr.label))}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type de monstre
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) => updateField("type", e.target.value)}
                    className="w-full rounded border border-gray-300 px-3 py-2"
                  >
                    <option value="">Sélectionner</option>
                    {MONSTER_TYPE_LABELS.map((label) => (
                      <option key={label} value={label}>
                        {monsterTypeToFrench(label)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-4">
          <div className="flex">
            <span
              className={tabClass(activeTab === "fr")}
              onClick={() => setActiveTab("fr")}
            >
              Français
            </span>
            <span
              className={tabClass(activeTab === "en")}
              onClick={() => setActiveTab("en")}
            >
              Anglais
            </span>
          </div>

          <div className="p-4 bg-gray-50 rounded-b-md border border-t-0 border-gray-200">
            {activeTab === "fr" && (
              <div className="space-y-4 max-w-2xl">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nom (FR)
                  </label>
                  <input
                    type="text"
                    value={form.name_fr}
                    onChange={(e) => updateField("name_fr", e.target.value)}
                    className="w-full rounded border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description (FR)
                  </label>
                  <textarea
                    value={form.description_fr}
                    onChange={(e) => updateField("description_fr", e.target.value)}
                    rows={8}
                    className="w-full rounded border border-gray-300 px-3 py-2"
                  />
                </div>
              </div>
            )}

            {activeTab === "en" && (
              <div className="space-y-4 max-w-2xl">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name (EN) *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    className="w-full rounded border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description (EN)
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    rows={8}
                    className="w-full rounded border border-gray-300 px-3 py-2"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end mt-4">
            <button
              type="button"
              onClick={() => {
                void handleSubmit();
              }}
              disabled={isSaving}
              className="text-sm px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isSaving ? "Création…" : "Créer la carte"}
            </button>
          </div>
        </div>
      </div>

      <ToastContainer />
    </AdminStructure>
  );
};

export default AdminCardAdd;

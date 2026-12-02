export interface Role {
  id?: number;
  label: string | null;
}

export interface User {
  id: string | null;
  username: string | null;
  email: string | null;
  roles: string[];
  token: string | null;
  /** Expiration JWT (unix seconds) — pour auto-logout sans lire le cookie */
  expiresAt?: number | null;
  isAuthenticated: boolean;
  is_active?: boolean;
  is_banned?: boolean;
  has_accepted_terms_and_conditions?: boolean;
  biography?: string | null;
  country?: string | null;
  profile_picture_url?: string | null;
  loved_archetype_id?: number | string | null;
  loved_archetype?: {
    id: number;
    name: string;
    slug?: string | null;
    card_img_url?: string | null;
    is_active?: boolean;
  } | null;
  quiz_points?: number;
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
}

export interface UserForm {
  username?: string;
  email?: string;
  password?: string;
  roles?: string[];
  is_active?: boolean;
  is_banned?: boolean;
  has_accepted_terms_and_conditions?: boolean;
  send_invite_email?: boolean;
  biography?: string | null;
  country?: string | null;
  loved_archetype_id?: number | string | null;
  [key: string]: unknown;
}

export interface AdminUserQuizAttempt {
  id: string;
  mode: string;
  status: string;
  score: number;
  max_score: number;
  daily_date: string | null;
  started_at?: string | null;
  finished_at: string | null;
  theme: { id: number; label: string; slug?: string } | null;
}

export interface AdminUserQuizSummary {
  quiz_points: number;
  attempts: AdminUserQuizAttempt[];
}

export interface AdminUserTournamentParticipation {
  tournament_player_id: number;
  match_wins: number;
  match_losses: number;
  match_draws: number;
  dropped: boolean;
  disqualified_at: string | null;
  deck_label: string | null;
  archetype_name: string | null;
  place: number | null;
  players_count: number;
}

export interface AdminUserTournamentSummaryItem {
  tournament_id: string;
  name: string;
  status: string;
  event_date: string | null;
  location: string | null;
  is_official: boolean;
  is_online: boolean;
  participation: AdminUserTournamentParticipation;
}

export interface UserUpdateForm {
  username: string;
  email: string;
  biography: string;
  country: string;
  loved_archetype_id: string;
  profile_picture_url: string;
  [key: string]: unknown;
}

export interface PasswordUpdateForm {
  password: string;
  confirmPassword: string;
  has_accepted_terms_and_conditions?: boolean;
  /** Token de reset (lien email) — requis pour /authenticate/reset-password */
  token?: string;
  [key: string]: unknown;
}

export interface ChangePasswordForm {
  currentPassword: string;
  password: string;
  confirmPassword: string;
  [key: string]: unknown;
}

// Types pour les critères de recherche d'utilisateurs
export interface UserSearchCriteria {
  /** Recherche libre (pseudo et/ou email) */
  q?: string;
  /** @deprecated utiliser q */
  username?: string;
  is_active?: "" | "true" | "false";
  is_banned?: "" | "true" | "false";
  role?: string;
}

// Types pour l'authentification
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  username: string;
  email: string;
  password: string;
  confirmPassword?: string;
  hasAcceptedTermsAndConditions: boolean;
  locale?: "fr" | "en";
}

export interface PasswordRequestForm {
  email: string;
  locale?: "fr" | "en";
}

export interface DecodedToken {
  id: string;
  username: string;
  email: string;
  roles: string[];
  exp?: number;
  iat?: number;
  sub?: string;
  [key: string]: unknown;
}

// Types pour Redux
export type CardLocale = "fr" | "en";

export interface LocaleState {
  value: CardLocale;
}

export interface RootState {
  user: User;
  locale: LocaleState;
}

// Types pour les réponses API
export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
  status?: number;
}

// Types pour la pagination
export interface Pagination {
  total: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

// Types pour les réponses API paginées
export interface PaginatedResponse<T> {
  data: T[];
  pagination: Pagination;
}

// Type pour les réponses de recherche d'utilisateurs
export interface UserSearchResponse extends PaginatedResponse<User> {}

// Types pour la configuration du site
export interface SiteConfig {
  stream_banner_enabled?: boolean;
  registration_enabled?: boolean;
  registration_requires_approval?: boolean;
  [key: string]: unknown;
}

// Types pour les archétypes
export interface ArchetypeTranslation {
  archetype_id?: number;
  locale: string;
  name: string;
  main_info?: string | null;
  slider_info?: string | null;
  comment?: string | null;
}

export interface Archetype {
  id: number;
  slug?: string | null;
  name: string;
  nameSubtitle?: string;
  main_info?: string;
  slider_info?: string;
  comment?: string | null;
  isWelcome?: boolean;
  slider_img_url?: string;
  card_img_url?: string;
  in_aw_date?: string;
  is_highlighted?: boolean;
  is_active?: boolean;
  popularity?: number;
  types?: Array<{ id: number; label: string }>;
  attributes?: Array<{ id: number; label: string }>;
  summon_mechanics?: Array<{ id: number; label: string }>;
  era?: { id: number; label: string };
  cards?: BanlistCard[];
  translations?: ArchetypeTranslation[];
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
}

// Types pour les critères de recherche
export interface SearchCriteria {
  size: number;
  page: number;
  name?: string;
  era?: string;
  type?: string;
  attribute?: string;
  summonmechanic?: string;
  is_active?: boolean;
}

// Types pour les cartes
export interface Card {
  id: number;
  name: string;
  description?: string | null;
  img_url?: string;
  /** Artwork croppé YGOPRODeck (image_url_cropped) */
  artwork_url?: string | null;
  /** Race / type de monstre (ex. Warrior, Wyrm) */
  type?: string;
  card_type?: string;
  cardType?: { id: number; label: string };
  level?: number;
  atk?: number;
  def?: number;
  attribute?: { id: number; label: string } | string;
  card_status?: {
    id?: number;
    label: string;
    limit?: number;
  };
  /** true si la carte est liée à l'archétype du deck (BAC), false si générique / hors archétype */
  is_archetype_card?: boolean;
  archetype_id?: number;
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
}

// Types pour les critères de recherche de cartes
export interface CardSearchCriteria {
  size?: number;
  page?: number;
  name?: string;
  card_type?: string;
  level?: number;
  min_atk?: number;
  max_atk?: number;
  min_def?: number;
  max_def?: number;
  attribute?: string;
  /** Admin cards : n’afficher que les cartes sans traduction FR. */
  missing_fr?: boolean;
  /** Admin cards : n’afficher que les cartes hors archétype. */
  without_archetype?: boolean;
}

// Types pour les decks
export interface DeckCardLinkedArchetype {
  id: number;
  name: string;
}

export interface DeckCard {
  card: Card;
  img_url?: string;
  quantity: number;
  /** Archétypes (BAC non null) auxquels la carte appartient */
  linked_archetypes?: DeckCardLinkedArchetype[];
  /** false si la carte appartient uniquement à un autre archétype que celui du deck */
  is_legal_for_deck?: boolean;
  /** Archétypes liés autres que celui du deck courant */
  foreign_archetypes?: DeckCardLinkedArchetype[];
}

export interface Deck {
  id?: string;
  name?: string;
  label?: string;
  comment?: string;
  archetype_id?: number;
  user_id?: string;
  deck_cards?: DeckCard[];
  created_at?: string;
  updated_at?: string;
  archetype?: {
    id?: number;
    label?: string;
    card_img_url?: string | null;
    is_active?: boolean;
  } | null;
  [key: string]: unknown;
}

export interface DeckWithArchetypeDetails extends Deck {
  archetype?: {
    id?: number;
    label?: string;
    card_img_url?: string | null;
    is_active?: boolean;
  } | null;
}

export interface BanlistReason {
  id: number;
  slug: string;
  label: string;
  text: string;
  logo_url?: string | null;
  created_at?: string;
  updated_at?: string;
}

// Types pour les cartes de banlist
export interface BanlistCard {
  id: number;
  card: Card;
  card_status: {
    id: number;
    label: string;
    limit?: number;
  };
  explanation_text?: string | null;
  reasons?: BanlistReason[];
  reason_ids?: number[];
  card_status_id?: number;
  banlist?: { id: number };
  [key: string]: unknown;
}

// Types pour les banlists
export interface Banlist {
  id: number;
  name: string;
  label?: string;
  date?: string;
  release_date?: string;
  description?: string;
  is_current?: boolean;
  is_active?: boolean;
  banlist_archetype_cards?: BanlistCard[];
  cards?: BanlistCard[];
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
}

// Types pour les cartes avec statut de banlist
export interface CardWithBanlistStatus {
  card: Card;
  archetype?: {
    id: number;
    name: string;
  };
  card_status: {
    id: number;
    label: string;
    limit?: number;
  };
  explanation_text?: string | null;
  reasons?: BanlistReason[];
  cardData?: {
    card: Card;
    [key: string]: unknown;
  };
}

export interface ComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export type SetStateCallback<T> = (value: T | ((prev: T) => T)) => void;
export type SetErrorMessageCallback = SetStateCallback<string>;

export type TournamentStatus =
  | "not_visible"
  | "registration_open"
  | "registration_closed"
  | "tournament_beginning"
  | "tournament_in_progress"
  | "tournament_finished"
  | "tournament_cancelled"
  | "tournament_did_not_happen";

export type MatchResolutionMode = "strict_wins" | "highest_score";

export interface TournamentPlayerUser {
  id?: string;
  username?: string;
  email?: string;
  country?: string | null;
  [key: string]: unknown;
}

export interface TournamentPlayer {
  id?: number;
  user_id?: string;
  user?: TournamentPlayerUser;
  deck_id?: string | null;
  dropped?: boolean;
  late_deck_penalty?: boolean;
  penalties?: Array<{
    id: number;
    penalty_type?: { id?: number; code?: string; label?: string };
  }>;
  [key: string]: unknown;
}

export interface Tournament {
  id: string;
  name: string;
  status: TournamentStatus;
  max_players: number;
  location: string;
  description?: string | null;
  event_date: string;
  event_date_end: string;
  is_online: boolean;
  is_official?: boolean;
  require_deck_list?: boolean;
  allow_penalities?: boolean;
  max_number_of_rounds?: number;
  matches_per_round?: number;
  match_resolution_mode?: MatchResolutionMode;
  /** Heures avant event_date pour fermer inscriptions / désinscriptions. */
  registration_close_hours_before?: number;
  /** Image cropped d'illustration pour le highlight officiel. */
  image_url?: string | null;
  image_focal_x?: number;
  image_focal_y?: number;
  image_zoom?: number;
  /** Saison plateforme (quiz_season) pour le circuit officiel. */
  season_id?: number | null;
  /** Incluse sur la liste publique des tournois. */
  season?: { id: number; name: string } | null;
  /** Nombre de joueurs non droppés (listes allégées). */
  players_count?: number;
  players?: TournamentPlayer[];
  [key: string]: unknown;
}

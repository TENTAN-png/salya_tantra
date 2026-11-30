import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { clearAuthToken, del, get, getAuthToken, post, setAuthToken } from './client';
import type {
  AcharyaProfile,
  AuthTokens,
  BookmarkItem,
  CreateBookmarkRequest,
  DashboardStats,
  Disease,
  GlobalSearchResponse,
  GlossaryTerm,
  InstrumentComparison,
  KnowledgeTopic,
  LoginRequest,
  MedicinalPlant,
  MultimediaAsset,
  PaginatedResponse,
  RegisterRequest,
  ResearchPaper,
  RhinoplastyStage,
  SamhitaChapter,
  Shloka,
  SurgicalInstrument,
  SurgicalInstrumentSummary,
  SurgicalProcedure,
  User,
} from '../types';

export interface ListFilterParams {
  search?: string;
  category?: string;
  page?: number;
  page_size?: number;
  sort?: string;
}

export interface InstrumentFilterParams extends ListFilterParams {
  instrument_type?: string;
  subcategory?: string;
}

export interface ProcedureFilterParams extends ListFilterParams {
  trividha_phase?: string;
}

export interface DiseaseFilterParams extends ListFilterParams {
  body_system?: string;
  dosha?: string;
}

export interface ShlokaFilterParams extends ListFilterParams {
  samhita?: string;
  sthana?: string;
  chapter_number?: number;
}

export interface ResearchFilterParams extends ListFilterParams {
  source?: string;
  data_origin?: string;
  study_type?: string;
  year?: number;
}

export interface MultimediaFilterParams extends ListFilterParams {
  asset_type?: string;
}

export const queryKeys = {
  dashboardStats: ['dashboard', 'stats'] as const,
  knowledgeTopics: (params?: ListFilterParams) => ['knowledge', 'topics', params] as const,
  knowledgeTopic: (slug: string) => ['knowledge', 'topic', slug] as const,
  samhitaChapters: (params?: ShlokaFilterParams) => ['samhita', 'chapters', params] as const,
  shlokas: (params?: ShlokaFilterParams) => ['samhita', 'shlokas', params] as const,
  shloka: (id: string) => ['samhita', 'shloka', id] as const,
  procedures: (params?: ProcedureFilterParams) => ['procedures', params] as const,
  procedure: (slug: string) => ['procedure', slug] as const,
  instruments: (params?: InstrumentFilterParams) => ['instruments', params] as const,
  instrument: (slug: string) => ['instrument', slug] as const,
  instrumentCompare: (slugs: string[]) => ['instruments', 'compare', slugs] as const,
  diseases: (params?: DiseaseFilterParams) => ['diseases', params] as const,
  disease: (slug: string) => ['disease', slug] as const,
  rhinoplastyStages: ['rhinoplasty', 'stages'] as const,
  plants: (params?: ListFilterParams) => ['plants', params] as const,
  plant: (slug: string) => ['plant', slug] as const,
  research: (params?: ResearchFilterParams) => ['research', 'papers', params] as const,
  researchPaper: (id: string) => ['research', 'paper', id] as const,
  clinicalTrials: (params?: ResearchFilterParams) => ['research', 'trials', params] as const,
  glossary: (params?: ListFilterParams) => ['glossary', params] as const,
  multimedia: (params?: MultimediaFilterParams) => ['multimedia', params] as const,
  acharyas: (params?: ListFilterParams) => ['acharyas', params] as const,
  search: (query: string, entityType?: string) => ['search', query, entityType] as const,
  bookmarks: (entityType?: string) => ['bookmarks', entityType] as const,
  currentUser: ['auth', 'me'] as const,
};

export function useDashboardStats() {
  return useQuery({
    queryKey: queryKeys.dashboardStats,
    queryFn: () => get<DashboardStats>('/knowledge/stats'),
    retry: 1,
  });
}

export function useKnowledgeTopics(params?: ListFilterParams) {
  return useQuery({
    queryKey: queryKeys.knowledgeTopics(params),
    queryFn: () =>
      get<PaginatedResponse<KnowledgeTopic>>('/knowledge/topics', {
        params: params ? { ...params } : undefined,
      }),
  });
}

export function useKnowledgeTopic(slug: string) {
  return useQuery({
    queryKey: queryKeys.knowledgeTopic(slug),
    queryFn: () => get<KnowledgeTopic>(`/knowledge/topics/${encodeURIComponent(slug)}`),
    enabled: Boolean(slug),
  });
}

export function useSamhitaChapters(params?: ShlokaFilterParams) {
  return useQuery({
    queryKey: queryKeys.samhitaChapters(params),
    queryFn: () =>
      get<PaginatedResponse<SamhitaChapter>>('/samhita/chapters', {
        params: params ? { ...params } : undefined,
      }),
  });
}

export function useShlokas(params?: ShlokaFilterParams) {
  return useQuery({
    queryKey: queryKeys.shlokas(params),
    queryFn: () =>
      get<PaginatedResponse<Shloka>>('/samhita/shlokas', {
        params: params ? { ...params } : undefined,
      }),
  });
}

export function useShloka(id: string) {
  return useQuery({
    queryKey: queryKeys.shloka(id),
    queryFn: () => get<Shloka>(`/samhita/shlokas/${encodeURIComponent(id)}`),
    enabled: Boolean(id),
  });
}

function normalizeList<T>(res: T[] | PaginatedResponse<T>): PaginatedResponse<T> {
  if (Array.isArray(res)) {
    const items = res.map((item: any) =>
      item && typeof item === 'object' && !item.slug && item.id !== undefined
        ? { ...item, slug: String(item.id) }
        : item,
    );
    return { items, total: items.length, page: 1, page_size: items.length, pages: 1 };
  }
  return res;
}

export function useProcedures(params?: ProcedureFilterParams) {
  return useQuery({
    queryKey: queryKeys.procedures(params),
    queryFn: async () =>
      normalizeList(
        await get<SurgicalProcedure[] | PaginatedResponse<SurgicalProcedure>>('/procedures', {
          params: params ? { ...params } : undefined,
        }),
      ),
  });
}

export function useProcedure(slug: string) {
  return useQuery({
    queryKey: queryKeys.procedure(slug),
    queryFn: () => get<SurgicalProcedure>(`/procedures/${encodeURIComponent(slug)}`),
    enabled: Boolean(slug),
  });
}

export function useInstruments(params?: InstrumentFilterParams) {
  return useQuery({
    queryKey: queryKeys.instruments(params),
    queryFn: async () =>
      normalizeList(
        await get<SurgicalInstrumentSummary[] | PaginatedResponse<SurgicalInstrumentSummary>>('/instruments', {
          params: params ? { ...params } : undefined,
        }),
      ),
  });
}

export function useInstrument(slug: string) {
  return useQuery({
    queryKey: queryKeys.instrument(slug),
    queryFn: () => get<SurgicalInstrument>(`/instruments/${encodeURIComponent(slug)}`),
    enabled: Boolean(slug),
  });
}

export function useInstrumentCompare(slugs: string[]) {
  return useQuery({
    queryKey: queryKeys.instrumentCompare(slugs),
    queryFn: () =>
      get<InstrumentComparison>('/instruments/compare', {
        params: { slugs: slugs.join(',') },
      }),
    enabled: slugs.length >= 2,
  });
}

export function useDiseases(params?: DiseaseFilterParams) {
  return useQuery({
    queryKey: queryKeys.diseases(params),
    queryFn: async () =>
      normalizeList(
        await get<Disease[] | PaginatedResponse<Disease>>('/diseases', {
          params: params ? { ...params } : undefined,
        }),
      ),
  });
}

export function useDisease(slug: string) {
  return useQuery({
    queryKey: queryKeys.disease(slug),
    queryFn: () => get<Disease>(`/diseases/${encodeURIComponent(slug)}`),
    enabled: Boolean(slug),
  });
}

export function useRhinoplastyStages() {
  return useQuery({
    queryKey: queryKeys.rhinoplastyStages,
    queryFn: () => get<RhinoplastyStage[]>('/rhinoplasty/stages'),
  });
}

export function useMedicinalPlants(params?: ListFilterParams) {
  return useQuery({
    queryKey: queryKeys.plants(params),
    queryFn: () =>
      get<PaginatedResponse<MedicinalPlant>>('/plants', {
        params: params ? { ...params } : undefined,
      }),
  });
}

export function useMedicinalPlant(slug: string) {
  return useQuery({
    queryKey: queryKeys.plant(slug),
    queryFn: () => get<MedicinalPlant>(`/plants/${encodeURIComponent(slug)}`),
    enabled: Boolean(slug),
  });
}

export function useResearchPapers(params?: ResearchFilterParams) {
  return useQuery({
    queryKey: queryKeys.research(params),
    queryFn: () =>
      get<PaginatedResponse<ResearchPaper>>('/research/papers', {
        params: params ? { ...params } : undefined,
      }),
  });
}

export function useResearchPaper(id: string) {
  return useQuery({
    queryKey: queryKeys.researchPaper(id),
    queryFn: () => get<ResearchPaper>(`/research/papers/${encodeURIComponent(id)}`),
    enabled: Boolean(id),
  });
}

export function useClinicalTrials(params?: ResearchFilterParams) {
  return useQuery({
    queryKey: queryKeys.clinicalTrials(params),
    queryFn: () =>
      get<PaginatedResponse<ResearchPaper>>('/research/trials', {
        params: params ? { ...params } : undefined,
      }),
  });
}

export function useGlossaryTerms(params?: ListFilterParams) {
  return useQuery({
    queryKey: queryKeys.glossary(params),
    queryFn: () =>
      get<PaginatedResponse<GlossaryTerm>>('/glossary', {
        params: params ? { ...params } : undefined,
      }),
  });
}

export function useMultimediaAssets(params?: MultimediaFilterParams) {
  return useQuery({
    queryKey: queryKeys.multimedia(params),
    queryFn: () =>
      get<PaginatedResponse<MultimediaAsset>>('/multimedia', {
        params: params ? { ...params } : undefined,
      }),
  });
}

export function useAcharyas(params?: ListFilterParams) {
  return useQuery({
    queryKey: queryKeys.acharyas(params),
    queryFn: () =>
      get<PaginatedResponse<AcharyaProfile>>('/knowledge/acharyas', {
        params: params ? { ...params } : undefined,
      }),
  });
}

export function useGlobalSearch(query: string, entityType?: string) {
  const trimmed = query.trim();
  return useQuery({
    queryKey: queryKeys.search(trimmed, entityType),
    queryFn: () =>
      get<GlobalSearchResponse>('/search', {
        params: { q: trimmed, entity_type: entityType },
      }),
    enabled: trimmed.length >= 2,
    staleTime: 60_000,
    retry: 0,
  });
}

export function useBookmarks(entityType?: string) {
  return useQuery({
    queryKey: queryKeys.bookmarks(entityType),
    queryFn: () =>
      get<BookmarkItem[]>('/bookmarks', {
        params: entityType ? { entity_type: entityType } : undefined,
      }),
    retry: 0,
  });
}

export function useAddBookmark() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBookmarkRequest) => post<BookmarkItem>('/bookmarks', payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
    },
  });
}

export function useDeleteBookmark() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => del<void>(`/bookmarks/${encodeURIComponent(id)}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
    },
  });
}

export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.currentUser,
    queryFn: () => get<User>('/auth/me'),
    enabled: Boolean(getAuthToken()),
    retry: false,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (credentials: LoginRequest) => {
      const tokens = await post<AuthTokens>('/auth/login', credentials);
      setAuthToken(tokens.access_token);
      return tokens;
    },
    onSuccess: (data) => {
      if (data.user) {
        queryClient.setQueryData(queryKeys.currentUser, data.user);
      } else {
        void queryClient.invalidateQueries({ queryKey: queryKeys.currentUser });
      }
      void queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: RegisterRequest) => {
      const tokens = await post<AuthTokens>('/auth/register', payload);
      setAuthToken(tokens.access_token);
      return tokens;
    },
    onSuccess: (data) => {
      if (data.user) {
        queryClient.setQueryData(queryKeys.currentUser, data.user);
      } else {
        void queryClient.invalidateQueries({ queryKey: queryKeys.currentUser });
      }
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return () => {
    clearAuthToken();
    queryClient.removeQueries({ queryKey: queryKeys.currentUser });
    void queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
  };
}

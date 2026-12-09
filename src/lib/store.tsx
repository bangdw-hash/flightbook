import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import type { Dataset, Favorites, Note, Pattern, QuizSavedState, Term, WrongAnswer } from "./types";

type PatternMode = "book" | "review";
type GlossaryMode = "full" | "short";

interface Persisted {
  dataset: Dataset | null;
  notes: Note[];
  patternMode: PatternMode;
  glossaryMode: GlossaryMode;
  favorites: Favorites;
  wrongAnswers: WrongAnswer[];
}

const EMPTY: Persisted = {
  dataset: null,
  notes: [],
  patternMode: "book",
  glossaryMode: "full",
  favorites: { termIds: [], patternIds: [] },
  wrongAnswers: [],
};

const LOCAL_KEY = "fb_local";
const QUIZ_KEY = "fb_quiz";

function localLoad(): Partial<Persisted> {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? (JSON.parse(raw) as Partial<Persisted>) : {};
  } catch { return {}; }
}

function localSave(state: Persisted): void {
  try {
    // Don't persist the full dataset locally - it's large
    const { dataset: _d, ...rest } = state;
    localStorage.setItem(LOCAL_KEY, JSON.stringify(rest));
  } catch {}
}

export function loadQuizState(): QuizSavedState | null {
  try {
    const raw = localStorage.getItem(QUIZ_KEY);
    return raw ? (JSON.parse(raw) as QuizSavedState) : null;
  } catch { return null; }
}

export function saveQuizState(state: QuizSavedState | null): void {
  try {
    if (state) localStorage.setItem(QUIZ_KEY, JSON.stringify(state));
    else localStorage.removeItem(QUIZ_KEY);
  } catch {}
}

interface Store extends Persisted {
  user: User | null;
  textbookAvailable: boolean;
  hasCustomDataset: boolean;
  ready: boolean;
  saveError: string | null;
  saving: boolean;
  setDataset: (dataset: Dataset | null) => void;
  setNotes: (notes: Note[]) => void;
  setPatternMode: (mode: PatternMode) => void;
  setGlossaryMode: (mode: GlossaryMode) => void;
  updatePattern: (pattern: Pattern) => void;
  deletePattern: (id: string) => void;
  updateTerm: (term: Term) => void;
  deleteTerm: (id: string) => void;
  toggleFavoriteTerm: (id: string) => void;
  toggleFavoritePattern: (id: string) => void;
  addWrongAnswer: (wa: WrongAnswer) => void;
  clearWrongAnswers: () => void;
  removeWrongAnswer: (id: string) => void;
}

const Context = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [book, setBook] = useState<{ dataset: Dataset | null; loaded: boolean }>({ dataset: null, loaded: false });
  useEffect(() => {
    const db = supabase;
    if (!db) {
      setBook({ dataset: null, loaded: true });
      return;
    }
    let active = true;
    void (async () => {
      const { data, error } = await db.from("flightbook_textbooks").select("dataset")
        .eq("id", "kai-aircraft-english").maybeSingle();
      if (active) setBook({ dataset: error ? null : (data?.dataset as Dataset | undefined) ?? null, loaded: true });
    })();
    return () => { active = false; };
  }, []);

  const [auth, setAuth] = useState<{ user: User | null; loaded: boolean }>({ user: null, loaded: !supabase });
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuth({ user: session?.user ?? null, loaded: true });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <AccountStore
      key={auth.user?.id ?? "guest"}
      user={auth.user}
      authReady={auth.loaded}
      textbook={book.dataset}
      textbookReady={book.loaded}
    >
      {children}
    </AccountStore>
  );
}

function AccountStore({ user, authReady, textbook, textbookReady, children }: {
  user: User | null;
  authReady: boolean;
  textbook: Dataset | null;
  textbookReady: boolean;
  children: ReactNode;
}) {
  const id = user?.id;
  const [state, setState] = useState<Persisted>(() => {
    if (!id) return { ...EMPTY, ...localLoad() };
    return EMPTY;
  });
  const [loaded, setLoaded] = useState(!id);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const revision = useRef<number | null>(null);
  const saved = useRef<Persisted>(EMPTY);

  // Load from Supabase when logged in
  useEffect(() => {
    const db = supabase;
    if (!db || !id) return;
    let active = true;
    void (async () => {
      const result = await db.from("flightbook_accounts").select("payload,revision")
        .eq("owner_id", id).maybeSingle();
      if (!active) return;
      if (result.error) {
        setSaveError("Supabase에서 내 기록을 불러오지 못했습니다. 새로고침해서 다시 시도해 주세요.");
        return;
      }
      revision.current = result.data?.revision ?? null;
      const initial = result.data ? { ...EMPTY, ...(result.data.payload as Partial<Persisted>) } : EMPTY;
      if (initial.dataset?.origin === "demo") initial.dataset = null;
      saved.current = initial;
      setState(initial);
      setLoaded(true);
    })();
    return () => { active = false; };
  }, [id]);

  // Save to Supabase when logged in
  useEffect(() => {
    const db = supabase;
    if (!db || !id || !loaded || state === saved.current || saving || saveError) return;
    setSaving(true);
    void (async () => {
      const version = revision.current;
      const result = version === null
        ? await db.from("flightbook_accounts").insert({ owner_id: id, payload: state }).select("revision").single()
        : await db.from("flightbook_accounts").update({ payload: state, revision: version + 1 })
          .eq("owner_id", id).eq("revision", version).select("revision").maybeSingle();
      if (result.error || !result.data) {
        setSaveError("Supabase 저장에 실패했습니다. 다른 기기에서 변경했다면 먼저 JSON으로 내보내고, 새로고침해 최신 기록을 확인하세요.");
      } else {
        revision.current = result.data.revision;
        saved.current = state;
      }
      setSaving(false);
    })();
  }, [id, loaded, state, saving, saveError]);

  // Save to localStorage when not logged in
  useEffect(() => {
    if (!id) localSave(state);
  }, [id, state]);

  const patch = (change: Partial<Persisted>) => setState((current) => ({ ...current, ...change }));
  const patchDataset = (update: (dataset: Dataset) => Dataset) => {
    if (!id) return;
    setState((current) => {
      const dataset = current.dataset ?? textbook;
      return dataset ? { ...current, dataset: update(dataset) } : current;
    });
  };

  return (
    <Context.Provider value={{
      ...state,
      user,
      ready: authReady && (loaded || Boolean(saveError)) && textbookReady,
      saving,
      saveError: saveError ?? (textbookReady && !textbook ? "기본 교재를 불러오지 못했습니다. 페이지를 새로고침해 주세요." : null),
      dataset: state.dataset ?? textbook,
      textbookAvailable: Boolean(textbook),
      hasCustomDataset: Boolean(state.dataset),
      setDataset: (dataset) => patch({ dataset }),
      setNotes: (notes) => patch({ notes }),
      setPatternMode: (patternMode) => patch({ patternMode }),
      setGlossaryMode: (glossaryMode) => patch({ glossaryMode }),
      updatePattern: (p) => patchDataset((d) => ({ ...d, patterns: d.patterns.map((x) => x.id === p.id ? p : x) })),
      deletePattern: (id) => patchDataset((d) => ({ ...d, patterns: d.patterns.filter((x) => x.id !== id) })),
      updateTerm: (t) => patchDataset((d) => ({ ...d, terms: d.terms.map((x) => x.id === t.id ? t : x) })),
      deleteTerm: (id) => patchDataset((d) => ({ ...d, terms: d.terms.filter((x) => x.id !== id) })),
      toggleFavoriteTerm: (termId) => patch({
        favorites: {
          ...state.favorites,
          termIds: state.favorites.termIds.includes(termId)
            ? state.favorites.termIds.filter((x) => x !== termId)
            : [...state.favorites.termIds, termId],
        },
      }),
      toggleFavoritePattern: (patternId) => patch({
        favorites: {
          ...state.favorites,
          patternIds: state.favorites.patternIds.includes(patternId)
            ? state.favorites.patternIds.filter((x) => x !== patternId)
            : [...state.favorites.patternIds, patternId],
        },
      }),
      addWrongAnswer: (wa) => {
        const existing = state.wrongAnswers.filter((x) => x.term !== wa.term || x.type !== wa.type);
        patch({ wrongAnswers: [...existing, wa].slice(-200) });
      },
      clearWrongAnswers: () => patch({ wrongAnswers: [] }),
      removeWrongAnswer: (id) => patch({ wrongAnswers: state.wrongAnswers.filter((x) => x.id !== id) }),
    }}>{children}</Context.Provider>
  );
}

export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error("StoreProvider missing");
  return store;
}

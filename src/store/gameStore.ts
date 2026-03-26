import { create } from 'zustand';
import {
  GameState,
  CardInstanceId,
  GameAction,
} from '../engine/types';
import {
  initGame,
  setupInitialField,
  startGame,
  advanceStep,
  executeCheerStep,
  placeHoloMem,
  performCollab,
  performBloom,
  useSupport,
  useArts,
  useOshiSkillAction,
  useSpOshiSkillAction,
  performRetreat,
  executeMulligan,
  keepHand,
  confirmMulligan,
  hasDebutInHand,
  resolveDiscard,
} from '../engine/game';
import { executeAITurn, aiSetupField, AIDifficulty } from '../engine/ai';
import { sampleDeck1, sampleDeck2, presetDecks } from '../data/sampleCards';
import { exportReplay, replayToText, ReplaySummary } from '../engine/replay';
import { DeckDefinition } from '../engine/types';

// localStorage永続化ヘルパー
const CUSTOM_DECKS_KEY = 'holoca_custom_decks';

function loadCustomDecks(): { name: string; deck: DeckDefinition }[] {
  try {
    const saved = localStorage.getItem(CUSTOM_DECKS_KEY);
    if (!saved) return [];
    return JSON.parse(saved);
  } catch {
    return [];
  }
}

function saveCustomDecks(decks: { name: string; deck: DeckDefinition }[]): void {
  try {
    localStorage.setItem(CUSTOM_DECKS_KEY, JSON.stringify(decks));
  } catch {
    // localStorage full or unavailable
  }
}

interface GameStore {
  gameState: GameState | null;
  selectedCardId: CardInstanceId | null;
  aiEnabled: boolean;          // Player 2をAIにする
  aiDifficulty: AIDifficulty;
  customDecks: { name: string; deck: DeckDefinition }[];

  // アクション
  initNewGame: (vsAI?: boolean, deck1Index?: number, deck2Index?: number) => void;
  addCustomDeck: (name: string, deck: DeckDefinition) => void;
  removeCustomDeck: (index: number) => void;
  setupField: (playerIndex: 0 | 1, centerId: CardInstanceId, backIds: CardInstanceId[]) => void;
  startPlaying: () => void;
  nextStep: () => void;
  selectCard: (id: CardInstanceId | null) => void;

  // メインステップアクション
  doPlaceHoloMem: (cardId: CardInstanceId) => void;
  doCollab: (cardId: CardInstanceId) => void;
  doBloom: (handCardId: CardInstanceId, targetId: CardInstanceId) => void;
  doUseSupport: (cardId: CardInstanceId) => void;
  doCheer: (targetId: CardInstanceId) => void;
  doUseOshiSkill: (targetId?: CardInstanceId) => void;
  doUseSpOshiSkill: (targetId?: CardInstanceId) => void;

  // マリガン
  doMulligan: (playerIndex: 0 | 1) => void;
  doKeepHand: (playerIndex: 0 | 1) => void;

  // 後退
  doRetreat: (replacementId: CardInstanceId) => void;

  // 手札捨て選択解決
  doResolveDiscard: (cardIds: CardInstanceId[]) => void;

  // パフォーマンスステップ
  doUseArts: (attackerId: CardInstanceId, targetId: CardInstanceId, artsIndex: number) => void;

  // AI
  runAITurn: () => void;

  // リプレイ
  getReplaySummary: () => ReplaySummary | null;
  getReplayText: () => string | null;

  // 汎用
  dispatch: (action: GameAction) => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: null,
  selectedCardId: null,
  aiEnabled: false,
  aiDifficulty: 'basic' as AIDifficulty,
  customDecks: loadCustomDecks(),

  initNewGame: (vsAI = false, deck1Index = 0, deck2Index = 1) => {
    const { customDecks } = get();
    const allDecks = [...presetDecks, ...customDecks];
    const d1 = allDecks[deck1Index]?.deck ?? sampleDeck1;
    const d2 = allDecks[deck2Index]?.deck ?? sampleDeck2;
    const state = initGame(d1, d2);
    set({ gameState: state, selectedCardId: null, aiEnabled: vsAI });
  },

  addCustomDeck: (name, deck) => {
    set(state => {
      const newDecks = [...state.customDecks, { name, deck }];
      saveCustomDecks(newDecks);
      return { customDecks: newDecks };
    });
  },

  removeCustomDeck: (index) => {
    set(state => {
      const newDecks = state.customDecks.filter((_, i) => i !== index);
      saveCustomDecks(newDecks);
      return { customDecks: newDecks };
    });
  },

  setupField: (playerIndex, centerId, backIds) => {
    const { gameState } = get();
    if (!gameState) return;
    set({ gameState: setupInitialField(gameState, playerIndex, centerId, backIds) });
  },

  startPlaying: () => {
    const { gameState } = get();
    if (!gameState) return;
    let state = startGame(gameState);
    // 自動でリセット→ドローまで進める
    state = advanceStep(state);
    set({ gameState: state });
  },

  nextStep: () => {
    const { gameState } = get();
    if (!gameState) return;
    set({ gameState: advanceStep(gameState) });
  },

  selectCard: (id) => set({ selectedCardId: id }),

  doPlaceHoloMem: (cardId) => {
    const { gameState } = get();
    if (!gameState) return;
    set({ gameState: placeHoloMem(gameState, cardId) });
  },

  doCollab: (cardId) => {
    const { gameState } = get();
    if (!gameState) return;
    set({ gameState: performCollab(gameState, cardId) });
  },

  doBloom: (handCardId, targetId) => {
    const { gameState } = get();
    if (!gameState) return;
    set({ gameState: performBloom(gameState, handCardId, targetId) });
  },

  doUseSupport: (cardId) => {
    const { gameState } = get();
    if (!gameState) return;
    set({ gameState: useSupport(gameState, cardId) });
  },

  doCheer: (targetId) => {
    const { gameState } = get();
    if (!gameState) return;
    set({ gameState: executeCheerStep(gameState, targetId) });
  },

  doMulligan: (playerIndex) => {
    const { gameState } = get();
    if (!gameState) return;
    let state = executeMulligan(gameState, playerIndex);
    state = confirmMulligan(state, playerIndex);
    set({ gameState: state });
  },

  doKeepHand: (playerIndex) => {
    const { gameState } = get();
    if (!gameState) return;
    set({ gameState: keepHand(gameState, playerIndex) });
  },

  doRetreat: (replacementId) => {
    const { gameState } = get();
    if (!gameState) return;
    set({ gameState: performRetreat(gameState, replacementId) });
  },

  doResolveDiscard: (cardIds) => {
    const { gameState } = get();
    if (!gameState) return;
    set({ gameState: resolveDiscard(gameState, cardIds) });
  },

  doUseArts: (attackerId, targetId, artsIndex) => {
    const { gameState } = get();
    if (!gameState) return;
    set({ gameState: useArts(gameState, attackerId, targetId, artsIndex) });
  },

  doUseOshiSkill: (targetId?) => {
    const { gameState } = get();
    if (!gameState) return;
    set({ gameState: useOshiSkillAction(gameState, targetId) });
  },

  doUseSpOshiSkill: (targetId?) => {
    const { gameState } = get();
    if (!gameState) return;
    set({ gameState: useSpOshiSkillAction(gameState, targetId) });
  },

  runAITurn: () => {
    const { gameState, aiDifficulty } = get();
    if (!gameState) return;
    set({ gameState: executeAITurn(gameState, aiDifficulty) });
  },

  getReplaySummary: () => {
    const { gameState } = get();
    if (!gameState) return null;
    return exportReplay(gameState);
  },

  getReplayText: () => {
    const { gameState } = get();
    if (!gameState) return null;
    return replayToText(exportReplay(gameState));
  },

  dispatch: (_action) => {
    // 将来的な統一ディスパッチ用
  },
}));

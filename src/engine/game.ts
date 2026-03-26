import {
  CardInstance,
  CardInstanceId,
  CheerRequirement,
  DeckDefinition,
  GameCard,
  GameState,
  HoloMemCard,
  OshiHoloMemCard,
  PlayerState,
  ReplayLogEntry,
  TurnStep,
} from './types';
import { executeSupportEffect, executeOshiSkill, executeArtsEffects, applyOshiStageSkill, checkTriggerSkill, executeBloomEffect, applyPassiveEffects } from './effects';

let instanceCounter = 0;
let replayCounter = 0;

// リプレイログにエントリを追加するヘルパー
function addReplayEntry(
  state: GameState,
  action: string,
  details: string,
): void {
  state.replayLog.push({
    turn: state.turnNumber,
    step: state.phase === 'playing' ? state.currentStep : (state.phase as 'setup' | 'mulligan'),
    player: state.currentPlayer,
    action,
    details,
    timestamp: replayCounter++,
  });
}

export function createCardInstance(card: GameCard, faceDown = false): CardInstance {
  return {
    instanceId: `card_${++instanceCounter}`,
    card,
    state: 'active',
    attachedCheer: [],
    damage: 0,
    faceDown,
    buffs: [],
  };
}

function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function createPlayerState(playerId: string, name: string, deck: DeckDefinition): PlayerState {
  const mainDeckInstances = shuffle(
    deck.mainDeck.map(c => createCardInstance(c, true))
  );
  const cheerDeckInstances = shuffle(
    deck.cheerDeck.map(c => createCardInstance(c, true))
  );
  const oshiInstance = createCardInstance(deck.oshi);

  // ライフ: 推しホロメンのライフ数だけエールデッキから裏向きで配置
  const lifeCount = deck.oshi.life;
  const lifeCards = cheerDeckInstances.splice(0, lifeCount);

  // 初期手札: 7枚
  const hand = mainDeckInstances.splice(0, 7);
  hand.forEach(c => { c.faceDown = false; });

  return {
    playerId,
    name,
    oshi: oshiInstance,
    center: null,
    collab: null,
    back: [],
    deck: mainDeckInstances,
    hand,
    cheerDeck: cheerDeckInstances,
    life: lifeCards,
    holoPower: [],
    archive: [],
    usedSpOshiSkill: false,
    usedLimitedThisTurn: false,
    usedCollabThisTurn: false,
    triggerSkillUsedThisTurn: 0,
  };
}

export function initGame(
  deck1: DeckDefinition,
  deck2: DeckDefinition,
  player1Name = 'Player 1',
  player2Name = 'Player 2'
): GameState {
  instanceCounter = 0;
  replayCounter = 0;

  const firstPlayer = Math.random() < 0.5 ? 0 : 1 as 0 | 1;
  const p1 = createPlayerState('0', player1Name, deck1);
  const p2 = createPlayerState('1', player2Name, deck2);

  return {
    phase: 'mulligan',
    turnNumber: 1,
    currentPlayer: firstPlayer,
    currentStep: 'reset',
    players: [p1, p2],
    firstPlayer,
    winner: null,
    winReason: null,
    log: [`ゲーム開始。${firstPlayer === 0 ? player1Name : player2Name}が先攻。`],
    replayLog: [],
    performanceArtsUsed: { center: false, collab: false },
    mulligan: { player0Done: false, player1Done: false },
    pendingDiscard: null,
  };
}

// ---------- マリガン ----------

// 手札にデビューホロメンがあるか確認
export function hasDebutInHand(state: GameState, playerIndex: 0 | 1): boolean {
  const player = state.players[playerIndex];
  return player.hand.some(
    c => c.card.type === 'holoMem' && (c.card as HoloMemCard).level === 'debut'
  );
}

// マリガン実行: 手札を全てデッキに戻してシャッフルし、再度7枚引く
export function executeMulligan(state: GameState, playerIndex: 0 | 1): GameState {
  const newState = structuredClone(state);
  const player = newState.players[playerIndex];

  // 手札をデッキに戻す
  for (const card of player.hand) {
    card.faceDown = true;
    player.deck.push(card);
  }
  player.hand = [];

  // デッキシャッフル
  player.deck = shuffle(player.deck);

  // 7枚ドロー
  const drawn = player.deck.splice(0, 7);
  drawn.forEach(c => { c.faceDown = false; });
  player.hand = drawn;

  newState.log.push(`${player.name}がマリガンを実行（手札を引き直し）`);

  return newState;
}

// マリガン保持（引き直さない）
export function keepHand(state: GameState, playerIndex: 0 | 1): GameState {
  const newState = structuredClone(state);
  const key = playerIndex === 0 ? 'player0Done' : 'player1Done';
  newState.mulligan[key] = true;
  newState.log.push(`${newState.players[playerIndex].name}が手札を保持`);

  // 両プレイヤーがマリガン完了したらsetupフェーズへ
  if (newState.mulligan.player0Done && newState.mulligan.player1Done) {
    newState.phase = 'setup';
  }

  return newState;
}

// マリガン完了（引き直し後に確定）
export function confirmMulligan(state: GameState, playerIndex: 0 | 1): GameState {
  const newState = structuredClone(state);
  const key = playerIndex === 0 ? 'player0Done' : 'player1Done';
  newState.mulligan[key] = true;

  // 両プレイヤーがマリガン完了したらsetupフェーズへ
  if (newState.mulligan.player0Done && newState.mulligan.player1Done) {
    newState.phase = 'setup';
  }

  return newState;
}

// 初期配置: 手札からデビューホロメンをセンターに、追加でバックに配置
export function setupInitialField(state: GameState, playerIndex: 0 | 1, centerCardId: CardInstanceId, backCardIds: CardInstanceId[]): GameState {
  const newState = structuredClone(state);
  const player = newState.players[playerIndex];

  // センターに配置
  const centerIdx = player.hand.findIndex(c => c.instanceId === centerCardId);
  if (centerIdx === -1) return state;
  const centerCard = player.hand.splice(centerIdx, 1)[0];
  if (centerCard.card.type !== 'holoMem') return state;
  centerCard.faceDown = false;
  player.center = centerCard;

  // バックに配置
  for (const id of backCardIds) {
    const idx = player.hand.findIndex(c => c.instanceId === id);
    if (idx === -1) continue;
    const card = player.hand.splice(idx, 1)[0];
    if (card.card.type !== 'holoMem') continue;
    card.faceDown = false;
    player.back.push(card);
  }

  return newState;
}

// ゲーム開始（セットアップ完了後）
export function startGame(state: GameState): GameState {
  const newState = structuredClone(state);
  newState.phase = 'playing';
  newState.currentStep = 'reset';
  newState.log.push(`ターン${newState.turnNumber}: ${newState.players[newState.currentPlayer].name}のターン開始`);
  return newState;
}

// ---------- ステップ進行 ----------

const STEP_ORDER: TurnStep[] = ['reset', 'draw', 'cheer', 'main', 'performance', 'end'];

export function advanceStep(state: GameState): GameState {
  const newState = structuredClone(state);
  const currentIdx = STEP_ORDER.indexOf(newState.currentStep);
  const nextIdx = currentIdx + 1;

  if (nextIdx >= STEP_ORDER.length) {
    return endTurn(newState);
  }

  // 先攻1ターン目はパフォーマンスステップスキップ
  if (STEP_ORDER[nextIdx] === 'performance' && isFirstPlayerFirstTurn(newState)) {
    newState.currentStep = 'end';
    newState.log.push('先攻1ターン目のためパフォーマンスステップをスキップ');
    return endTurn(newState);
  }

  newState.currentStep = STEP_ORDER[nextIdx];
  return executeStep(newState);
}

function isFirstPlayerFirstTurn(state: GameState): boolean {
  return state.turnNumber === 1 && state.currentPlayer === state.firstPlayer;
}

// 後攻1ターン目はリセットステップスキップ
function isSecondPlayerFirstTurn(state: GameState): boolean {
  return state.turnNumber === 1 && state.currentPlayer !== state.firstPlayer;
}

function executeStep(state: GameState): GameState {
  switch (state.currentStep) {
    case 'reset': return executeResetStep(state);
    case 'draw': return executeDrawStep(state);
    case 'cheer': return state; // プレイヤー選択が必要
    case 'main': return state;  // プレイヤー操作
    case 'performance': return state; // プレイヤー操作
    case 'end': return endTurn(state);
  }
}

function executeResetStep(state: GameState): GameState {
  const newState = structuredClone(state);
  const player = newState.players[newState.currentPlayer];

  // 後攻1ターン目はリセットステップスキップ
  if (isSecondPlayerFirstTurn(newState)) {
    newState.log.push('後攻1ターン目のためリセットステップをスキップ');
    return advanceStep(newState);
  }

  // 1. コラボポジションのホロメンをお休みにしてバックへ
  if (player.collab) {
    player.collab.state = 'rest';
    player.back.push(player.collab);
    newState.log.push(`${player.collab.card.name}がコラボポジションからバックへ（お休み状態）`);
    player.collab = null;
  }

  // 2. お休み状態のホロメンをアクティブにする
  const allStageCards = [player.center, ...player.back].filter(Boolean) as CardInstance[];
  for (const card of allStageCards) {
    if (card.state === 'rest') {
      card.state = 'active';
      newState.log.push(`${card.card.name}がアクティブになった`);
    }
  }

  // 3. センターが空ならバックから補充
  if (!player.center && player.back.length > 0) {
    player.center = player.back.shift()!;
    newState.log.push(`${player.center.card.name}がバックからセンターへ移動`);
  }

  // 4. 推しステージスキル適用
  applyOshiStageSkill(newState, newState.currentPlayer);

  // 5. ホロメン常時効果（パッシブ）適用
  applyPassiveEffects(newState, newState.currentPlayer);

  // 6. ターン開始時トリガースキル
  checkTriggerSkill(newState, newState.currentPlayer, 'on_turn_start');

  return advanceStep(newState);
}

function executeDrawStep(state: GameState): GameState {
  const newState = structuredClone(state);
  const player = newState.players[newState.currentPlayer];

  if (player.deck.length === 0) {
    // デッキ切れ → 敗北
    const opponentIdx = newState.currentPlayer === 0 ? 1 : 0;
    newState.winner = opponentIdx as 0 | 1;
    newState.winReason = 'デッキ切れ';
    newState.phase = 'finished';
    newState.log.push(`${player.name}のデッキが0枚でドローできない。${newState.players[opponentIdx].name}の勝利！`);
    return newState;
  }

  const drawn = player.deck.shift()!;
  drawn.faceDown = false;
  player.hand.push(drawn);
  newState.log.push(`${player.name}がカードを1枚ドロー`);

  return advanceStep(newState);
}

// エールステップ: エールデッキから1枚めくってホロメンにつける
export function executeCheerStep(state: GameState, targetId: CardInstanceId): GameState {
  const newState = structuredClone(state);
  const player = newState.players[newState.currentPlayer];

  if (player.cheerDeck.length === 0) {
    newState.log.push('エールデッキが空のためエールステップをスキップ');
    return advanceStep(newState);
  }

  const cheerCard = player.cheerDeck.shift()!;
  cheerCard.faceDown = false;

  // 対象ホロメンを探す
  const target = findCardOnStage(player, targetId);
  if (!target) return state;

  target.attachedCheer.push(cheerCard);
  newState.log.push(`${cheerCard.card.name}を${target.card.name}につけた`);

  return advanceStep(newState);
}

// ---------- メインステップアクション ----------

// ホロメンをバックに配置
export function placeHoloMem(state: GameState, cardId: CardInstanceId): GameState {
  const newState = structuredClone(state);
  const player = newState.players[newState.currentPlayer];

  const idx = player.hand.findIndex(c => c.instanceId === cardId);
  if (idx === -1) return state;

  const card = player.hand[idx];
  if (card.card.type !== 'holoMem') return state;
  // デビュー or spotのみ配置可能
  const holoMem = card.card;
  if (holoMem.level !== 'debut' && holoMem.level !== 'spot') return state;

  // ステージ上限チェック (センター+コラボ+バック合計6体)
  const stageCount = (player.center ? 1 : 0) + (player.collab ? 1 : 0) + player.back.length;
  if (stageCount >= 6) return state;

  player.hand.splice(idx, 1);
  card.faceDown = false;

  // センターが空ならセンターに、そうでなければバックに
  if (!player.center) {
    player.center = card;
    newState.log.push(`${card.card.name}をセンターに配置`);
  } else {
    player.back.push(card);
    newState.log.push(`${card.card.name}をバックに配置`);
  }

  return newState;
}

// コラボ
export function performCollab(state: GameState, cardId: CardInstanceId): GameState {
  const newState = structuredClone(state);
  const player = newState.players[newState.currentPlayer];

  if (player.usedCollabThisTurn) return state;
  if (player.collab) return state; // 既にコラボ中
  if (player.deck.length === 0) return state; // デッキが必要

  const backIdx = player.back.findIndex(c => c.instanceId === cardId);
  if (backIdx === -1) return state;

  const card = player.back[backIdx];
  if (card.state === 'rest') return state; // お休み中はコラボ不可

  // デッキから1枚をホロパワーに
  const holoPowerCard = player.deck.shift()!;
  player.holoPower.push(holoPowerCard);

  // バックからコラボポジションへ
  player.back.splice(backIdx, 1);
  player.collab = card;

  player.usedCollabThisTurn = true;
  newState.log.push(`${card.card.name}がコラボ！ ホロパワー+1`);

  // トリガースキル: コラボ時
  checkTriggerSkill(newState, newState.currentPlayer, 'on_collab');

  return newState;
}

// ブルーム
export function performBloom(state: GameState, handCardId: CardInstanceId, targetId: CardInstanceId): GameState {
  const newState = structuredClone(state);
  const player = newState.players[newState.currentPlayer];

  const handIdx = player.hand.findIndex(c => c.instanceId === handCardId);
  if (handIdx === -1) return state;
  const bloomCard = player.hand[handIdx];
  if (bloomCard.card.type !== 'holoMem') return state;

  const holoMem = bloomCard.card;
  if (holoMem.level !== '1stBloom' && holoMem.level !== '2ndBloom') return state;

  // 対象ホロメンを見つける
  const target = findCardOnStage(player, targetId);
  if (!target) return state;
  if (target.card.type !== 'holoMem') return state;

  // ブルーム元チェック（名前一致）
  if (holoMem.bloomFrom && target.card.name !== holoMem.bloomFrom) return state;

  // ブルーム実行: エールとダメージを引き継ぐ
  player.hand.splice(handIdx, 1);
  bloomCard.faceDown = false;
  bloomCard.attachedCheer = target.attachedCheer;
  bloomCard.damage = target.damage;

  // 元のカードをアーカイブ
  target.attachedCheer = [];
  player.archive.push(target);

  // ステージ上の位置を差し替え
  replaceCardOnStage(player, targetId, bloomCard);

  newState.log.push(`${target.card.name}が${bloomCard.card.name}にBloom！`);

  // ブルーム時効果を実行
  if (holoMem.bloomEffect) {
    executeBloomEffect(newState, holoMem.bloomEffect, bloomCard);
  }

  // トリガースキル: ブルーム時
  checkTriggerSkill(newState, newState.currentPlayer, 'on_bloom');

  return newState;
}

// サポートカード使用
export function useSupport(state: GameState, cardId: CardInstanceId): GameState {
  const newState = structuredClone(state);
  const player = newState.players[newState.currentPlayer];

  const idx = player.hand.findIndex(c => c.instanceId === cardId);
  if (idx === -1) return state;
  const card = player.hand[idx];
  if (card.card.type !== 'support') return state;

  const support = card.card;
  if (support.limited && player.usedLimitedThisTurn) return state;

  player.hand.splice(idx, 1);
  player.archive.push(card);

  if (support.limited) {
    player.usedLimitedThisTurn = true;
  }

  newState.log.push(`サポートカード「${card.card.name}」を使用`);

  // サポートカード効果を実行
  return executeSupportEffect(newState, support);

}

// ---------- 後退（リトリート） ----------

// センターのホロメンをバックに下げ、バックのホロメンをセンターに出す
// エールをコストとしてアーカイブに送る
export function performRetreat(state: GameState, replacementId: CardInstanceId): GameState {
  const newState = structuredClone(state);
  const player = newState.players[newState.currentPlayer];

  if (!player.center) return state;
  if (player.center.card.type !== 'holoMem') return state;

  const retreatCost = player.center.card.retreatCost ?? 1;

  // コストとしてエールをアーカイブへ送る
  if (player.center.attachedCheer.length < retreatCost) {
    newState.log.push(`後退コストが足りない（必要: ${retreatCost}、エール: ${player.center.attachedCheer.length}）`);
    return state;
  }

  // 交代先がバックにいるか確認
  const backIdx = player.back.findIndex(c => c.instanceId === replacementId);
  if (backIdx === -1) return state;

  // エールをコスト分アーカイブへ
  for (let i = 0; i < retreatCost; i++) {
    const cheer = player.center.attachedCheer.pop()!;
    player.archive.push(cheer);
  }

  // センターとバックを入れ替え
  const replacement = player.back.splice(backIdx, 1)[0];
  const oldCenter = player.center;
  player.center = replacement;
  player.back.push(oldCenter);

  newState.log.push(`${oldCenter.card.name}が後退、${replacement.card.name}がセンターへ（エール${retreatCost}枚消費）`);

  return newState;
}

// ---------- パフォーマンスステップ ----------

export function useArts(state: GameState, attackerId: CardInstanceId, targetId: CardInstanceId, artsIndex: number): GameState {
  const newState = structuredClone(state);
  const attacker = newState.players[newState.currentPlayer];
  const defender = newState.players[newState.currentPlayer === 0 ? 1 : 0];

  // 攻撃元の特定（センターかコラボ）
  let attackerCard: CardInstance | null = null;
  let isCenter = false;

  if (attacker.center?.instanceId === attackerId) {
    if (newState.performanceArtsUsed.center) return state;
    attackerCard = attacker.center;
    isCenter = true;
  } else if (attacker.collab?.instanceId === attackerId) {
    if (newState.performanceArtsUsed.collab) return state;
    attackerCard = attacker.collab;
  }

  if (!attackerCard) return state;
  if (attackerCard.state === 'rest') return state;
  if (attackerCard.card.type !== 'holoMem') return state;

  const holoMem = attackerCard.card;
  const arts = holoMem.arts[artsIndex];
  if (!arts) return state;

  // エール要件チェック
  if (!hasEnoughCheer(attackerCard, arts.cheerCost)) return state;

  // 防御側の特定（センターかコラボ）
  let defenderCard: CardInstance | null = null;
  if (defender.center?.instanceId === targetId) {
    defenderCard = defender.center;
  } else if (defender.collab?.instanceId === targetId) {
    defenderCard = defender.collab;
  }
  if (!defenderCard) return state;

  // ダメージ計算
  let totalDamage = arts.damage;
  if (arts.specialColor && defenderCard.card.color === arts.specialColor && arts.specialDamage) {
    totalDamage += arts.specialDamage;
  }

  // バフ適用（アーツダメージブースト）
  const dmgBuffs = attackerCard.buffs.filter(b => b.type === 'artsDamageBoost');
  for (const buff of dmgBuffs) {
    totalDamage += buff.amount;
    newState.log.push(`バフ「${buff.sourceSkillName}」によりダメージ+${buff.amount}`);
  }
  // nextArtsバフを消費
  attackerCard.buffs = attackerCard.buffs.filter(b => !(b.type === 'artsDamageBoost' && b.duration === 'nextArts'));

  defenderCard.damage += totalDamage;
  newState.log.push(
    `${attackerCard.card.name}の「${arts.name}」→ ${defenderCard.card.name}に${totalDamage}ダメージ！`
  );
  addReplayEntry(newState, 'arts', `${attackerCard.card.name}:${arts.name}→${defenderCard.card.name}:${totalDamage}dmg`);

  // トリガースキル: ダメージ受けた時
  const defIdx = newState.currentPlayer === 0 ? 1 : 0;
  checkTriggerSkill(newState, defIdx as 0 | 1, 'on_damage_received');

  if (isCenter) {
    newState.performanceArtsUsed.center = true;
  } else {
    newState.performanceArtsUsed.collab = true;
  }

  // アーツ追加効果を実行
  if (arts.artsEffects && arts.artsEffects.length > 0) {
    const defenderIdx = newState.currentPlayer === 0 ? 1 : 0;
    executeArtsEffects(newState, arts.artsEffects, attackerCard, defenderCard, defenderIdx as 0 | 1);
  }

  // ダウン判定
  if (defenderCard.card.type === 'holoMem' && defenderCard.damage >= defenderCard.card.hp) {
    return processDown(newState, newState.currentPlayer === 0 ? 1 : 0, defenderCard.instanceId);
  }

  return newState;
}

// ---------- ダウン処理 ----------

function processDown(state: GameState, defenderIdx: 0 | 1, downCardId: CardInstanceId): GameState {
  const defender = state.players[defenderIdx];
  const downCard = findCardOnStage(defender, downCardId);
  if (!downCard) return state;

  state.log.push(`${downCard.card.name}がダウン！`);

  // トリガースキル: ダウン時
  checkTriggerSkill(state, defenderIdx, 'on_holomem_down');

  // エールをアーカイブ
  for (const cheer of downCard.attachedCheer) {
    defender.archive.push(cheer);
  }
  downCard.attachedCheer = [];

  // カード自体をアーカイブ
  removeCardFromStage(defender, downCardId);
  defender.archive.push(downCard);

  // ライフ減少
  const lifeReduction = (downCard.card.type === 'holoMem' && downCard.card.lifeReduction) || 1;
  for (let i = 0; i < lifeReduction; i++) {
    if (defender.life.length > 0) {
      const lifeCard = defender.life.shift()!;
      lifeCard.faceDown = false;
      // ライフから出たエールは手札に加える（公式ルール）
      defender.hand.push(lifeCard);
      state.log.push(`ライフ-1（残りライフ: ${defender.life.length}）`);
    }
  }

  // 勝利判定
  const winCheck = checkVictory(state);
  if (winCheck) return winCheck;

  // センター空きの補充はリセットステップで行うが、即時補充も必要
  if (!defender.center && defender.back.length > 0) {
    defender.center = defender.back.shift()!;
    state.log.push(`${defender.center.card.name}がバックからセンターへ移動`);
  }

  return state;
}

// ---------- 勝利判定 ----------

function checkVictory(state: GameState): GameState | null {
  for (let i = 0; i < 2; i++) {
    const player = state.players[i as 0 | 1];
    const opponent = i === 0 ? 1 : 0;

    // ライフ0
    if (player.life.length === 0) {
      state.winner = opponent as 0 | 1;
      state.winReason = `${player.name}のライフが0になった`;
      state.phase = 'finished';
      state.log.push(`${state.players[opponent].name}の勝利！（${state.winReason}）`);
      return state;
    }

    // 推しホロメン以外全滅
    if (!player.center && !player.collab && player.back.length === 0) {
      state.winner = opponent as 0 | 1;
      state.winReason = `${player.name}のステージからホロメンが全滅`;
      state.phase = 'finished';
      state.log.push(`${state.players[opponent].name}の勝利！（${state.winReason}）`);
      return state;
    }
  }

  return null;
}

// ---------- ターン終了 ----------

function endTurn(state: GameState): GameState {
  const newState = structuredClone(state);
  const currentPlayer = newState.players[newState.currentPlayer];

  // ターン固有フラグリセット
  currentPlayer.usedLimitedThisTurn = false;
  currentPlayer.usedCollabThisTurn = false;
  currentPlayer.triggerSkillUsedThisTurn = 0;

  // ターン終了時バフをクリア
  const allCards = [currentPlayer.center, currentPlayer.collab, ...currentPlayer.back].filter(Boolean) as CardInstance[];
  for (const card of allCards) {
    card.buffs = card.buffs.filter(b => b.duration !== 'thisTurn');
  }

  // アーツ使用フラグリセット
  newState.performanceArtsUsed = { center: false, collab: false };

  // プレイヤー交代
  newState.currentPlayer = newState.currentPlayer === 0 ? 1 : 0;

  // 2人ともプレイした場合ターン数を増やす
  if (newState.currentPlayer === newState.firstPlayer) {
    newState.turnNumber++;
  }

  newState.currentStep = 'reset';
  newState.log.push(`ターン${newState.turnNumber}: ${newState.players[newState.currentPlayer].name}のターン開始`);

  return newState;
}

// ---------- 推しスキル ----------

export function useOshiSkillAction(state: GameState, targetId?: CardInstanceId): GameState {
  const newState = structuredClone(state);
  const player = newState.players[newState.currentPlayer];

  if (!player.oshi || player.oshi.card.type !== 'oshiHoloMem') return state;
  const oshi = player.oshi.card as OshiHoloMemCard;

  return executeOshiSkill(newState, oshi.oshiSkill, targetId);
}

export function useSpOshiSkillAction(state: GameState, targetId?: CardInstanceId): GameState {
  const newState = structuredClone(state);
  const player = newState.players[newState.currentPlayer];

  if (!player.oshi || player.oshi.card.type !== 'oshiHoloMem') return state;
  if (player.usedSpOshiSkill) {
    newState.log.push('SP推しスキルは既に使用済み');
    return state;
  }

  const oshi = player.oshi.card as OshiHoloMemCard;
  const result = executeOshiSkill(newState, oshi.spOshiSkill, targetId);

  // SP推しスキルは1回限り
  result.players[result.currentPlayer].usedSpOshiSkill = true;

  return result;
}

// ---------- 手札捨て選択解決 ----------

export function resolveDiscard(state: GameState, cardIds: CardInstanceId[]): GameState {
  const newState = structuredClone(state);
  if (!newState.pendingDiscard) return state;

  const player = newState.players[newState.currentPlayer];

  if (cardIds.length !== newState.pendingDiscard.count) {
    newState.log.push(`${newState.pendingDiscard.count}枚選択してください（現在: ${cardIds.length}枚）`);
    return state;
  }

  for (const cardId of cardIds) {
    const idx = player.hand.findIndex(c => c.instanceId === cardId);
    if (idx === -1) continue;
    const card = player.hand.splice(idx, 1)[0];
    player.archive.push(card);
    newState.log.push(`${card.card.name}をアーカイブに送った`);
  }

  newState.pendingDiscard = null;
  return newState;
}

// ---------- ヘルパー ----------

function findCardOnStage(player: PlayerState, cardId: CardInstanceId): CardInstance | null {
  if (player.center?.instanceId === cardId) return player.center;
  if (player.collab?.instanceId === cardId) return player.collab;
  return player.back.find(c => c.instanceId === cardId) ?? null;
}

function removeCardFromStage(player: PlayerState, cardId: CardInstanceId): void {
  if (player.center?.instanceId === cardId) {
    player.center = null;
  } else if (player.collab?.instanceId === cardId) {
    player.collab = null;
  } else {
    const idx = player.back.findIndex(c => c.instanceId === cardId);
    if (idx !== -1) player.back.splice(idx, 1);
  }
}

function replaceCardOnStage(player: PlayerState, oldId: CardInstanceId, newCard: CardInstance): void {
  if (player.center?.instanceId === oldId) {
    player.center = newCard;
  } else if (player.collab?.instanceId === oldId) {
    player.collab = newCard;
  } else {
    const idx = player.back.findIndex(c => c.instanceId === oldId);
    if (idx !== -1) player.back[idx] = newCard;
  }
}

function hasEnoughCheer(card: CardInstance, cost: CheerRequirement[]): boolean {
  const cheerColors = card.attachedCheer.map(c => c.card.color);

  for (const req of cost) {
    if (req.color === 'colorless') {
      // 無色は何色でもOK
      if (cheerColors.length < req.count) return false;
    } else {
      const matchCount = cheerColors.filter(c => c === req.color).length;
      if (matchCount < req.count) return false;
    }
  }

  // 合計チェック
  const totalRequired = cost.reduce((sum, r) => sum + r.count, 0);
  return cheerColors.length >= totalRequired;
}

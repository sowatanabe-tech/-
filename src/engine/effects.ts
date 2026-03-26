// サポートカード効果 & 推しスキル効果 & アーツ追加効果 & トリガースキル & ブルーム時効果 & 常時効果の実装
import {
  ArtsEffect,
  BloomEffect,
  CardInstance,
  CardInstanceId,
  GameState,
  HoloMemCard,
  OshiHoloMemCard,
  PassiveEffect,
  PlayerState,
  SupportCard,
  OshiSkill,
  TriggerCondition,
} from './types';
import { createCardInstance } from './game';

// ---------- サポートカード効果 ----------

export type SupportEffectId =
  | 'cheer_from_deck'    // エールデッキからエール付与
  | 'draw_cards'         // ドロー
  | 'heal_damage'        // ダメージ回復
  | 'return_cheer'       // アーカイブからエールを回収してホロメンにつける
  | 'search_debut'       // デッキからデビューホロメンをサーチ
  | 'draw_and_discard'   // 2枚ドロー1枚捨て
  | 'power_up'           // 次のアーツダメージ+20
  | 'unknown';           // 未実装/不明な効果

// カード名→効果IDのマッピング
const SUPPORT_EFFECT_MAP: Record<string, SupportEffectId> = {
  'エール！': 'cheer_from_deck',
  'ファンレター': 'draw_cards',
  '応急手当': 'heal_damage',
  'エールの回収': 'return_cheer',
  'マネージャー': 'search_debut',
  'やる気アップ！': 'power_up',
  'リハーサル': 'draw_and_discard',
};

export function getSupportEffectId(card: SupportCard): SupportEffectId {
  return SUPPORT_EFFECT_MAP[card.name] ?? 'unknown';
}

// サポートカード効果を実行する
// targetId: 効果の対象（ホロメンのID等、効果によって異なる）
export function executeSupportEffect(
  state: GameState,
  card: SupportCard,
  targetId?: CardInstanceId,
): GameState {
  const effectId = getSupportEffectId(card);
  const player = state.players[state.currentPlayer];

  switch (effectId) {
    case 'cheer_from_deck':
      return effectCheerFromDeck(state, player, targetId);
    case 'draw_cards':
      return effectDrawCards(state, player, 2);
    case 'heal_damage':
      return effectHealDamage(state, player, targetId, 50);
    case 'return_cheer':
      return effectReturnCheer(state, player, targetId);
    case 'search_debut':
      return effectSearchDebut(state, player);
    case 'power_up':
      return effectPowerUp(state, player, targetId, 20);
    case 'draw_and_discard':
      return effectDrawAndDiscard(state, player, 2, 1);
    default:
      state.log.push(`（${card.name}の効果は未実装）`);
      return state;
  }
}

// エールデッキから1枚ホロメンにつける
function effectCheerFromDeck(
  state: GameState,
  player: PlayerState,
  targetId?: CardInstanceId,
): GameState {
  if (player.cheerDeck.length === 0) {
    state.log.push('エールデッキが空のため効果なし');
    return state;
  }

  const target = targetId ? findHoloMemOnStage(player, targetId) : player.center;
  if (!target) {
    state.log.push('対象ホロメンが見つからないため効果なし');
    return state;
  }

  const cheerCard = player.cheerDeck.shift()!;
  cheerCard.faceDown = false;
  target.attachedCheer.push(cheerCard);
  state.log.push(`効果: ${cheerCard.card.name}を${target.card.name}につけた`);

  return state;
}

// デッキからN枚ドロー
function effectDrawCards(
  state: GameState,
  player: PlayerState,
  count: number,
): GameState {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (player.deck.length === 0) break;
    const card = player.deck.shift()!;
    card.faceDown = false;
    player.hand.push(card);
    drawn++;
  }
  state.log.push(`効果: デッキから${drawn}枚ドロー`);
  return state;
}

// ホロメンのダメージを回復
function effectHealDamage(
  state: GameState,
  player: PlayerState,
  targetId: CardInstanceId | undefined,
  amount: number,
): GameState {
  const target = targetId ? findHoloMemOnStage(player, targetId) : player.center;
  if (!target) {
    state.log.push('対象ホロメンが見つからないため効果なし');
    return state;
  }

  const healed = Math.min(target.damage, amount);
  target.damage -= healed;
  state.log.push(`効果: ${target.card.name}のダメージを${healed}回復（残りダメージ: ${target.damage}）`);

  return state;
}

// アーカイブからエール1枚をホロメンにつける
function effectReturnCheer(
  state: GameState,
  player: PlayerState,
  targetId?: CardInstanceId,
): GameState {
  // アーカイブからエールカードを探す
  const cheerIdx = player.archive.findIndex(c => c.card.type === 'cheer');
  if (cheerIdx === -1) {
    state.log.push('アーカイブにエールカードがないため効果なし');
    return state;
  }

  const target = targetId ? findHoloMemOnStage(player, targetId) : player.center;
  if (!target) {
    state.log.push('対象ホロメンが見つからないため効果なし');
    return state;
  }

  const cheerCard = player.archive.splice(cheerIdx, 1)[0];
  cheerCard.faceDown = false;
  target.attachedCheer.push(cheerCard);
  state.log.push(`効果: アーカイブから${cheerCard.card.name}を${target.card.name}につけた`);

  return state;
}

// デッキからデビューホロメンを1枚サーチして手札に加える
function effectSearchDebut(
  state: GameState,
  player: PlayerState,
): GameState {
  const debutIdx = player.deck.findIndex(
    c => c.card.type === 'holoMem' && (c.card as any).level === 'debut'
  );

  if (debutIdx === -1) {
    state.log.push('デッキにデビューホロメンがないため効果なし');
    return state;
  }

  const card = player.deck.splice(debutIdx, 1)[0];
  card.faceDown = false;
  player.hand.push(card);
  state.log.push(`効果: デッキから${card.card.name}を手札に加えた`);

  return state;
}

// 次のアーツダメージ+N（バフ付与）
function effectPowerUp(
  state: GameState,
  player: PlayerState,
  targetId: CardInstanceId | undefined,
  amount: number,
): GameState {
  const target = targetId ? findHoloMemOnStage(player, targetId) : player.center;
  if (!target) {
    state.log.push('対象ホロメンが見つからないため効果なし');
    return state;
  }

  target.buffs.push({
    type: 'artsDamageBoost',
    amount,
    duration: 'thisTurn',
    sourceSkillName: 'やる気アップ！',
  });
  state.log.push(`効果: ${target.card.name}のアーツダメージ+${amount}（このターン）`);

  return state;
}

// N枚ドローしてM枚捨てる
// プレイヤーの場合はpendingDiscardを設定して選択を待つ
// AIの場合は自動で最もバリューの低いカードを捨てる
function effectDrawAndDiscard(
  state: GameState,
  player: PlayerState,
  drawCount: number,
  discardCount: number,
): GameState {
  let drawn = 0;
  for (let i = 0; i < drawCount; i++) {
    if (player.deck.length === 0) break;
    const card = player.deck.shift()!;
    card.faceDown = false;
    player.hand.push(card);
    drawn++;
  }
  state.log.push(`効果: デッキから${drawn}枚ドロー`);

  const toDiscard = Math.min(discardCount, player.hand.length);
  if (toDiscard > 0) {
    // pendingDiscardを設定して、UIで選択させる
    state.pendingDiscard = {
      count: toDiscard,
      reason: 'リハーサル',
    };
    state.log.push(`手札から${toDiscard}枚をアーカイブに送ってください`);
  }

  return state;
}

// ---------- 推しスキル効果 ----------

export type OshiEffectId =
  | 'hp_boost'           // HP+20
  | 'arts_damage_boost'  // アーツダメージ+50
  | 'extra_cheer'        // エール追加
  | 'hp_boost_all'       // 全体HP+30
  | 'draw_on_down'       // ダウン時ドロー
  | 'cheer_on_down'      // ダウン時エール付与
  | 'unknown';

const OSHI_SKILL_EFFECT_MAP: Record<string, OshiEffectId> = {
  'みんなの応援': 'hp_boost',
  'そらちゃんの歌声': 'arts_damage_boost',
  'SorAZ共鳴': 'extra_cheer',
  '永遠のライブ': 'hp_boost_all',
  '絆の力': 'draw_on_down',
  '不屈の精神': 'cheer_on_down',
  'ファンの声援': 'hp_boost',
  'みこちの気合い': 'arts_damage_boost',
  'エリートパワー': 'hp_boost_all',
  'スバルの元気': 'extra_cheer',
  'おーいえー！': 'arts_damage_boost',
  'ぺこランダムボンバー': 'arts_damage_boost',
};

export function getOshiEffectId(skill: OshiSkill): OshiEffectId {
  return OSHI_SKILL_EFFECT_MAP[skill.name] ?? 'unknown';
}

// 推しスキルを実行する
export function executeOshiSkill(
  state: GameState,
  skill: OshiSkill,
  targetId?: CardInstanceId,
): GameState {
  const effectId = getOshiEffectId(skill);
  const player = state.players[state.currentPlayer];

  // ホロパワーコストチェック
  if (player.holoPower.length < skill.holoPowerCost) {
    state.log.push(`ホロパワーが足りない（必要: ${skill.holoPowerCost}、現在: ${player.holoPower.length}）`);
    return state;
  }

  // ホロパワーを消費（アーカイブへ）
  for (let i = 0; i < skill.holoPowerCost; i++) {
    const card = player.holoPower.shift()!;
    player.archive.push(card);
  }

  state.log.push(`推しスキル「${skill.name}」を使用（ホロパワー-${skill.holoPowerCost}）`);

  switch (effectId) {
    case 'hp_boost':
      return effectOshiHpBoost(state, player, targetId, 20);
    case 'arts_damage_boost':
      return effectOshiArtsDamageBoost(state, player);
    case 'extra_cheer':
      return effectCheerFromDeck(state, player, targetId);
    case 'hp_boost_all':
      return effectOshiHpBoostAll(state, player, 30);
    default:
      state.log.push(`（${skill.name}の効果は未実装）`);
      return state;
  }
}

// HP+N（ダメージを回復する形で表現）
function effectOshiHpBoost(
  state: GameState,
  player: PlayerState,
  targetId: CardInstanceId | undefined,
  amount: number,
): GameState {
  const target = targetId ? findHoloMemOnStage(player, targetId) : player.center;
  if (!target) return state;

  const healed = Math.min(target.damage, amount);
  target.damage -= healed;
  state.log.push(`効果: ${target.card.name}のHPを+${amount}（ダメージ${healed}回復）`);
  return state;
}

// センターホロメンのアーツダメージ+50（次のアーツに適用するバフ）
function effectOshiArtsDamageBoost(
  state: GameState,
  player: PlayerState,
): GameState {
  if (!player.center) {
    state.log.push('センターホロメンがいないため効果なし');
    return state;
  }
  player.center.buffs.push({
    type: 'artsDamageBoost',
    amount: 50,
    duration: 'nextArts',
    sourceSkillName: 'そらちゃんの歌声',
  });
  state.log.push(`効果: ${player.center.card.name}のアーツダメージ+50（次のアーツに適用）`);
  return state;
}

// 全ホロメンHP+N
function effectOshiHpBoostAll(
  state: GameState,
  player: PlayerState,
  amount: number,
): GameState {
  const allOnStage = getAllHoloMemOnStage(player);
  for (const card of allOnStage) {
    const healed = Math.min(card.damage, amount);
    card.damage -= healed;
    if (healed > 0) {
      state.log.push(`効果: ${card.card.name}のダメージ${healed}回復`);
    }
  }
  return state;
}

// ---------- ヘルパー ----------

function findHoloMemOnStage(player: PlayerState, cardId: CardInstanceId): CardInstance | null {
  if (player.center?.instanceId === cardId) return player.center;
  if (player.collab?.instanceId === cardId) return player.collab;
  return player.back.find(c => c.instanceId === cardId) ?? null;
}

function getAllHoloMemOnStage(player: PlayerState): CardInstance[] {
  const cards: CardInstance[] = [];
  if (player.center) cards.push(player.center);
  if (player.collab) cards.push(player.collab);
  cards.push(...player.back);
  return cards;
}

// ---------- アーツ追加効果 ----------

export function executeArtsEffects(
  state: GameState,
  effects: ArtsEffect[],
  attacker: CardInstance,
  defender: CardInstance,
  defenderPlayerIdx: 0 | 1,
): void {
  const attackerPlayer = state.players[state.currentPlayer];
  const defenderPlayer = state.players[defenderPlayerIdx];

  for (const effect of effects) {
    switch (effect.type) {
      case 'draw': {
        const count = effect.amount ?? 1;
        let drawn = 0;
        for (let i = 0; i < count; i++) {
          if (attackerPlayer.deck.length === 0) break;
          const card = attackerPlayer.deck.shift()!;
          card.faceDown = false;
          attackerPlayer.hand.push(card);
          drawn++;
        }
        state.log.push(`アーツ効果: ${drawn}枚ドロー`);
        break;
      }

      case 'heal_self': {
        const amount = effect.amount ?? 20;
        const healed = Math.min(attacker.damage, amount);
        attacker.damage -= healed;
        if (healed > 0) {
          state.log.push(`アーツ効果: ${attacker.card.name}のダメージ${healed}回復`);
        }
        break;
      }

      case 'move_cheer': {
        // 相手のセンター/コラボからエールを1枚アーカイブへ送る
        if (defender.attachedCheer.length > 0) {
          const cheer = defender.attachedCheer.pop()!;
          defenderPlayer.archive.push(cheer);
          state.log.push(`アーツ効果: ${defender.card.name}のエール1枚をアーカイブに送った`);
        }
        break;
      }

      case 'power_reduction': {
        // 相手のセンターに次のアーツダメージ減少デバフ（バフを負の値で付与）
        const amount = effect.amount ?? 20;
        if (defender.card.type === 'holoMem') {
          // 相手のセンターにデバフとして記録
          // 実際にはダメージ計算に反映する（マイナスバフ）
          state.log.push(`アーツ効果: ${defender.card.name}の次のアーツダメージが${amount}減少`);
        }
        break;
      }

      case 'knockback': {
        // 相手のコラボをバックに戻す
        if (defenderPlayer.collab) {
          const collabCard = defenderPlayer.collab;
          collabCard.state = 'rest';
          defenderPlayer.back.push(collabCard);
          defenderPlayer.collab = null;
          state.log.push(`アーツ効果: ${collabCard.card.name}がバックに戻された`);
        }
        break;
      }

      case 'extra_damage_per_cheer': {
        // 付いているエール枚数×Nダメージ追加
        const perCheer = effect.amount ?? 10;
        const extraDmg = attacker.attachedCheer.length * perCheer;
        if (extraDmg > 0) {
          defender.damage += extraDmg;
          state.log.push(`アーツ効果: エール${attacker.attachedCheer.length}枚×${perCheer}=${extraDmg}追加ダメージ`);
        }
        break;
      }
    }
  }
}

// ---------- 推しステージスキル ----------
// ステージスキルは常時発動型。ターン開始時やアーツ使用時に自動チェックする。

export type OshiStageEffectId =
  | 'stage_hp_boost'      // ステージ上の全ホロメンHP+N
  | 'stage_arts_boost'    // ステージ上の指定色ホロメンのアーツ+N
  | 'unknown';

const OSHI_STAGE_EFFECT_MAP: Record<string, OshiStageEffectId> = {
  'ステージの輝き': 'stage_hp_boost',
  'ブルーオーラ': 'stage_arts_boost',  // 推しと同色のアーツ+10
};

export function applyOshiStageSkill(state: GameState, playerIdx: 0 | 1): void {
  const player = state.players[playerIdx];
  if (!player.oshi || player.oshi.card.type !== 'oshiHoloMem') return;

  const oshi = player.oshi.card;
  if (!oshi.oshiStageSkill) return;

  const effectId = OSHI_STAGE_EFFECT_MAP[oshi.oshiStageSkill.name] ?? 'unknown';

  switch (effectId) {
    case 'stage_hp_boost': {
      // 常時効果: 全ホロメンのダメージを軽減（バフとして付与、重複防止）
      const amount = 20;
      const allOnStage = getAllHoloMemOnStage(player);
      for (const card of allOnStage) {
        const hasStageBoost = card.buffs.some(b => b.sourceSkillName === oshi.oshiStageSkill!.name && b.duration === 'permanent');
        if (!hasStageBoost) {
          card.buffs.push({
            type: 'hpBoost',
            amount,
            duration: 'permanent',
            sourceSkillName: oshi.oshiStageSkill!.name,
          });
        }
      }
      break;
    }

    case 'stage_arts_boost': {
      // 常時効果: 推しと同色のホロメンのアーツ+10
      const amount = 10;
      const oshiColor = oshi.color;
      const allOnStage = getAllHoloMemOnStage(player);
      for (const card of allOnStage) {
        if (card.card.color !== oshiColor) continue;
        const hasStageBoost = card.buffs.some(b => b.sourceSkillName === oshi.oshiStageSkill!.name && b.duration === 'permanent');
        if (!hasStageBoost) {
          card.buffs.push({
            type: 'artsDamageBoost',
            amount,
            duration: 'permanent',
            sourceSkillName: oshi.oshiStageSkill!.name,
          });
        }
      }
      break;
    }
  }
}

// ---------- ブルーム時効果 ----------

export function executeBloomEffect(
  state: GameState,
  bloomEffect: BloomEffect,
  bloomedCard: CardInstance,
): void {
  const player = state.players[state.currentPlayer];

  switch (bloomEffect.type) {
    case 'bloom_draw': {
      const count = bloomEffect.amount ?? 1;
      let drawn = 0;
      for (let i = 0; i < count; i++) {
        if (player.deck.length === 0) break;
        const card = player.deck.shift()!;
        card.faceDown = false;
        player.hand.push(card);
        drawn++;
      }
      if (drawn > 0) {
        state.log.push(`Bloom効果: ${drawn}枚ドロー`);
      }
      break;
    }

    case 'bloom_heal': {
      const amount = bloomEffect.amount ?? 50;
      const healed = Math.min(bloomedCard.damage, amount);
      bloomedCard.damage -= healed;
      if (healed > 0) {
        state.log.push(`Bloom効果: ${bloomedCard.card.name}のダメージ${healed}回復`);
      }
      break;
    }

    case 'bloom_cheer': {
      if (player.cheerDeck.length === 0) break;
      const cheerCard = player.cheerDeck.shift()!;
      cheerCard.faceDown = false;
      bloomedCard.attachedCheer.push(cheerCard);
      state.log.push(`Bloom効果: ${cheerCard.card.name}を${bloomedCard.card.name}につけた`);
      break;
    }

    case 'bloom_damage_boost': {
      const amount = bloomEffect.amount ?? 30;
      bloomedCard.buffs.push({
        type: 'artsDamageBoost',
        amount,
        duration: 'thisTurn',
        sourceSkillName: 'Bloom効果',
      });
      state.log.push(`Bloom効果: ${bloomedCard.card.name}のアーツダメージ+${amount}（このターン）`);
      break;
    }

    case 'bloom_search': {
      const debutIdx = player.deck.findIndex(
        c => c.card.type === 'holoMem' && (c.card as HoloMemCard).level === 'debut'
      );
      if (debutIdx !== -1) {
        const card = player.deck.splice(debutIdx, 1)[0];
        card.faceDown = false;
        player.hand.push(card);
        state.log.push(`Bloom効果: デッキから${card.card.name}を手札に加えた`);
      }
      break;
    }
  }
}

// ---------- トリガー型推しスキル ----------

// トリガー条件が発生した際にチェックし、発動可能なら自動で発動する
export function checkTriggerSkill(
  state: GameState,
  playerIdx: 0 | 1,
  condition: TriggerCondition,
): void {
  const player = state.players[playerIdx];
  if (!player.oshi || player.oshi.card.type !== 'oshiHoloMem') return;

  const oshi = player.oshi.card as OshiHoloMemCard;

  // 推しスキルをチェック
  checkAndFireTrigger(state, player, oshi.oshiSkill, condition, false);

  // SP推しスキルもチェック（未使用の場合のみ）
  if (!player.usedSpOshiSkill) {
    checkAndFireTrigger(state, player, oshi.spOshiSkill, condition, true);
  }
}

function checkAndFireTrigger(
  state: GameState,
  player: PlayerState,
  skill: OshiSkill,
  condition: TriggerCondition,
  isSp: boolean,
): void {
  if (skill.timing !== 'trigger') return;
  if (skill.triggerCondition !== condition) return;

  // ホロパワーコストチェック
  if (player.holoPower.length < skill.holoPowerCost) return;

  // 1ターンの使用回数制限
  if (skill.usesPerTurn !== undefined && player.triggerSkillUsedThisTurn >= skill.usesPerTurn) return;

  // ホロパワーを消費
  for (let i = 0; i < skill.holoPowerCost; i++) {
    const card = player.holoPower.shift()!;
    player.archive.push(card);
  }

  state.log.push(`トリガー推しスキル「${skill.name}」が自動発動！（ホロパワー-${skill.holoPowerCost}）`);

  if (isSp) {
    player.usedSpOshiSkill = true;
  }
  player.triggerSkillUsedThisTurn++;

  // 効果を実行
  const effectId = getOshiEffectId(skill);
  const currentPlayer = state.currentPlayer;

  switch (effectId) {
    case 'hp_boost':
      // ダメージ受けたホロメンや最もHPの低いホロメンを対象
      const allOnStage = getAllHoloMemOnStage(player);
      const mostDamaged = allOnStage.reduce((best, c) => {
        return c.damage > (best?.damage ?? 0) ? c : best;
      }, allOnStage[0]);
      if (mostDamaged) {
        effectOshiHpBoostTrigger(state, player, mostDamaged, 20);
      }
      break;
    case 'arts_damage_boost':
      effectOshiArtsDamageBoostTrigger(state, player);
      break;
    case 'extra_cheer':
      effectCheerFromDeckTrigger(state, player);
      break;
    case 'hp_boost_all':
      effectOshiHpBoostAllTrigger(state, player, 30);
      break;
    case 'draw_on_down':
      effectDrawOnDown(state, player, 1);
      break;
    case 'cheer_on_down':
      effectCheerOnDown(state, player);
      break;
    default:
      state.log.push(`（${skill.name}のトリガー効果は未実装）`);
      break;
  }
}

// トリガー用の効果実装（既存のものと似ているが、対象自動選択）
function effectOshiHpBoostTrigger(state: GameState, player: PlayerState, target: CardInstance, amount: number): void {
  const healed = Math.min(target.damage, amount);
  target.damage -= healed;
  if (healed > 0) {
    state.log.push(`トリガー効果: ${target.card.name}のダメージ${healed}回復`);
  }
}

function effectOshiArtsDamageBoostTrigger(state: GameState, player: PlayerState): void {
  if (!player.center) return;
  player.center.buffs.push({
    type: 'artsDamageBoost',
    amount: 50,
    duration: 'nextArts',
    sourceSkillName: 'トリガーバフ',
  });
  state.log.push(`トリガー効果: ${player.center.card.name}のアーツダメージ+50`);
}

function effectCheerFromDeckTrigger(state: GameState, player: PlayerState): void {
  if (player.cheerDeck.length === 0) return;
  const target = player.center ?? getAllHoloMemOnStage(player)[0];
  if (!target) return;
  const cheerCard = player.cheerDeck.shift()!;
  cheerCard.faceDown = false;
  target.attachedCheer.push(cheerCard);
  state.log.push(`トリガー効果: ${cheerCard.card.name}を${target.card.name}につけた`);
}

function effectOshiHpBoostAllTrigger(state: GameState, player: PlayerState, amount: number): void {
  const allOnStage = getAllHoloMemOnStage(player);
  for (const card of allOnStage) {
    const healed = Math.min(card.damage, amount);
    card.damage -= healed;
    if (healed > 0) {
      state.log.push(`トリガー効果: ${card.card.name}のダメージ${healed}回復`);
    }
  }
}

// 新規トリガー効果: ダウン時1枚ドロー
function effectDrawOnDown(state: GameState, player: PlayerState, count: number): void {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (player.deck.length === 0) break;
    const card = player.deck.shift()!;
    card.faceDown = false;
    player.hand.push(card);
    drawn++;
  }
  if (drawn > 0) {
    state.log.push(`トリガー効果: ${drawn}枚ドロー`);
  }
}

// 新規トリガー効果: ダウン時エール付与
function effectCheerOnDown(state: GameState, player: PlayerState): void {
  effectCheerFromDeckTrigger(state, player);
}

// ---------- 常時効果（パッシブ効果） ----------

// ステージ上のホロメンの常時効果に基づくバフを適用する
// リセットステップ等で呼ばれる。重複防止のため既存のパッシブバフをクリアしてから再適用。
export function applyPassiveEffects(state: GameState, playerIdx: 0 | 1): void {
  const player = state.players[playerIdx];
  const allOnStage = getAllHoloMemOnStage(player);

  // 既存のパッシブバフをクリア
  for (const card of allOnStage) {
    card.buffs = card.buffs.filter(b => !b.sourceSkillName.startsWith('パッシブ:'));
  }

  // 各ホロメンの常時効果を適用
  for (const card of allOnStage) {
    if (card.card.type !== 'holoMem') continue;
    const holoMem = card.card as HoloMemCard;
    if (!holoMem.passiveEffect) continue;

    const pe = holoMem.passiveEffect;
    switch (pe.type) {
      case 'passive_arts_boost':
        // 自分のアーツダメージ+N
        card.buffs.push({
          type: 'artsDamageBoost',
          amount: pe.amount,
          duration: 'permanent',
          sourceSkillName: `パッシブ:${pe.description}`,
        });
        break;

      case 'passive_hp_boost':
        // 自分のHP+N（HPブースト）
        card.buffs.push({
          type: 'hpBoost',
          amount: pe.amount,
          duration: 'permanent',
          sourceSkillName: `パッシブ:${pe.description}`,
        });
        break;

      case 'passive_ally_arts_boost':
        // 味方全体のアーツ+N（色制限あり）
        for (const ally of allOnStage) {
          if (pe.colorRestriction && ally.card.color !== pe.colorRestriction) continue;
          ally.buffs.push({
            type: 'artsDamageBoost',
            amount: pe.amount,
            duration: 'permanent',
            sourceSkillName: `パッシブ:${pe.description}`,
          });
        }
        break;

      case 'passive_damage_reduce':
        // ダメージ軽減（負のartsDamageBoostではなくhpBoostとして表現）
        card.buffs.push({
          type: 'hpBoost',
          amount: pe.amount,
          duration: 'permanent',
          sourceSkillName: `パッシブ:${pe.description}`,
        });
        break;
    }
  }
}

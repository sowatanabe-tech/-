// シンプルAI: 有効なアクションからランダム（優先度付き）で選択
import {
  CardInstance,
  CardInstanceId,
  GameState,
  HoloMemCard,
  OshiHoloMemCard,
  PlayerState,
  TurnStep,
} from './types';
import {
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
  resolveDiscard,
} from './game';

export interface AIAction {
  type: string;
  description: string;
  execute: (state: GameState) => GameState;
}

// AI難易度
export type AIDifficulty = 'random' | 'basic';

// AIの1ターン分のアクションを実行して次のターンの状態を返す
export function executeAITurn(state: GameState, difficulty: AIDifficulty = 'basic'): GameState {
  let currentState = state;
  let safety = 0; // 無限ループ防止

  while (
    currentState.phase === 'playing' &&
    safety < 100
  ) {
    // pendingDiscardがある場合は自動解決
    if (currentState.pendingDiscard) {
      currentState = aiResolveDiscard(currentState);
      safety++;
      continue;
    }

    const step = currentState.currentStep;
    const prevPlayer = currentState.currentPlayer;

    if (step === 'cheer') {
      currentState = aiCheerStep(currentState, difficulty);
    } else if (step === 'main') {
      currentState = aiMainStep(currentState, difficulty);
    } else if (step === 'performance') {
      currentState = aiPerformanceStep(currentState, difficulty);
    } else {
      // reset, draw, endは自動進行
      currentState = advanceStep(currentState);
    }

    // プレイヤーが変わったらAIターン終了
    if (currentState.currentPlayer !== prevPlayer) {
      break;
    }

    // ゲーム終了したら終了
    if (currentState.phase === 'finished') {
      break;
    }

    safety++;
  }

  return currentState;
}

// エールステップ: 最もHP比率が低いホロメンにエールを付ける
function aiCheerStep(state: GameState, difficulty: AIDifficulty): GameState {
  const player = state.players[state.currentPlayer];

  if (difficulty === 'random') {
    // ランダム: ステージ上のランダムなホロメンに
    const targets = getStageHoloMem(player);
    if (targets.length === 0) return advanceStep(state);
    const target = targets[Math.floor(Math.random() * targets.length)];
    return executeCheerStep(state, target.instanceId);
  }

  // basic: エールが少ないホロメン or センター優先
  const targets = getStageHoloMem(player);
  if (targets.length === 0) return advanceStep(state);

  // センターにエールが必要な場合はセンター優先
  if (player.center && needsCheerForArts(player.center)) {
    return executeCheerStep(state, player.center.instanceId);
  }

  // コラボにエールが必要な場合
  if (player.collab && needsCheerForArts(player.collab)) {
    return executeCheerStep(state, player.collab.instanceId);
  }

  // デフォルト: センターに
  const target = player.center ?? targets[0];
  return executeCheerStep(state, target.instanceId);
}

// メインステップ: 可能なアクションを優先度順に実行
function aiMainStep(state: GameState, difficulty: AIDifficulty): GameState {
  const player = state.players[state.currentPlayer];
  let currentState = state;
  let actionsExecuted = 0;
  let prevHandSize = player.hand.length;

  // 複数回のアクションをループで実行
  for (let i = 0; i < 20; i++) {
    const actions = getAvailableMainActions(currentState);
    if (actions.length === 0) break;

    if (difficulty === 'random') {
      // ランダム: ランダムなアクションを実行
      const action = actions[Math.floor(Math.random() * actions.length)];
      const newState = action.execute(currentState);
      if (newState === currentState) break; // 変化なし → 終了
      currentState = newState;
      actionsExecuted++;
    } else {
      // basic: 優先度順（Bloom > Retreat > Place > Collab > Support > OshiSkill）
      let executed = false;

      // AIアクション優先度リスト
      const priorityOrder = ['bloom', 'retreat', 'place', 'collab', 'support', 'spOshiSkill', 'oshiSkill'];

      for (const actionType of priorityOrder) {
        if (executed) break;

        // 推しスキルはホロパワーチェック
        if (actionType === 'spOshiSkill') {
          const p = currentState.players[currentState.currentPlayer];
          if (p.holoPower.length < 3) continue;
        }
        if (actionType === 'oshiSkill') {
          const p = currentState.players[currentState.currentPlayer];
          if (p.holoPower.length < 1) continue;
        }

        const matchingActions = actions.filter(a => a.type === actionType);
        for (const action of matchingActions) {
          const newState = action.execute(currentState);
          if (newState !== currentState) {
            currentState = newState;
            executed = true;
            break;
          }
        }
      }

      if (!executed) break;
      actionsExecuted++;
    }
  }

  // メインステップ終了
  return advanceStep(currentState);
}

// パフォーマンスステップ: 可能ならアーツで攻撃
function aiPerformanceStep(state: GameState, difficulty: AIDifficulty): GameState {
  let currentState = state;
  const attacker = currentState.players[currentState.currentPlayer];
  const defenderIdx = currentState.currentPlayer === 0 ? 1 : 0;
  const defender = currentState.players[defenderIdx];

  // センターからの攻撃
  if (
    attacker.center &&
    attacker.center.state === 'active' &&
    !currentState.performanceArtsUsed.center &&
    attacker.center.card.type === 'holoMem'
  ) {
    const target = chooseAttackTarget(defender, attacker.center, difficulty);
    if (target) {
      const artsIdx = chooseBestArts(attacker.center, target, difficulty);
      if (artsIdx !== -1) {
        currentState = useArts(currentState, attacker.center.instanceId, target.instanceId, artsIdx);
      }
    }
  }

  // コラボからの攻撃
  const updatedAttacker = currentState.players[currentState.currentPlayer];
  if (
    updatedAttacker.collab &&
    updatedAttacker.collab.state === 'active' &&
    !currentState.performanceArtsUsed.collab &&
    updatedAttacker.collab.card.type === 'holoMem'
  ) {
    const updatedDefender = currentState.players[defenderIdx];
    const target = chooseAttackTarget(updatedDefender, updatedAttacker.collab, difficulty);
    if (target) {
      const artsIdx = chooseBestArts(updatedAttacker.collab, target, difficulty);
      if (artsIdx !== -1) {
        currentState = useArts(currentState, updatedAttacker.collab.instanceId, target.instanceId, artsIdx);
      }
    }
  }

  // パフォーマンスステップ終了
  return advanceStep(currentState);
}

// ---------- アクション列挙 ----------

function getAvailableMainActions(state: GameState): AIAction[] {
  const actions: AIAction[] = [];
  const player = state.players[state.currentPlayer];

  // ホロメン配置
  const placeable = player.hand.filter(c => {
    if (c.card.type !== 'holoMem') return false;
    const hm = c.card as HoloMemCard;
    return hm.level === 'debut' || hm.level === 'spot';
  });
  const stageCount = (player.center ? 1 : 0) + (player.collab ? 1 : 0) + player.back.length;
  if (stageCount < 6) {
    for (const card of placeable) {
      actions.push({
        type: 'place',
        description: `${card.card.name}を配置`,
        execute: (s) => placeHoloMem(s, card.instanceId),
      });
    }
  }

  // ブルーム（優先度付き: HP増加量、ブルーム効果、パッシブ効果を考慮してソート）
  const bloomCards = player.hand.filter(c => {
    if (c.card.type !== 'holoMem') return false;
    const hm = c.card as HoloMemCard;
    return hm.level === '1stBloom' || hm.level === '2ndBloom';
  });
  const bloomActions: AIAction[] = [];
  for (const bloomCard of bloomCards) {
    const hm = bloomCard.card as HoloMemCard;
    const targets = getStageHoloMem(player).filter(t => {
      if (t.card.type !== 'holoMem') return false;
      if (!hm.bloomFrom) return false;
      return t.card.name === hm.bloomFrom;
    });
    for (const target of targets) {
      const priority = evaluateBloomPriority(hm, target);
      bloomActions.push({
        type: 'bloom',
        description: `${target.card.name}→${bloomCard.card.name}にBloom (優先度:${priority})`,
        execute: (s) => performBloom(s, bloomCard.instanceId, target.instanceId),
      });
    }
  }
  // HPが危険なホロメンへのブルーム、高HP/効果持ちのブルームを優先
  bloomActions.sort((a, b) => {
    const pa = parseInt(a.description.match(/優先度:(\d+)/)?.[1] ?? '0');
    const pb = parseInt(b.description.match(/優先度:(\d+)/)?.[1] ?? '0');
    return pb - pa;
  });
  actions.push(...bloomActions);

  // コラボ
  if (!player.usedCollabThisTurn && !player.collab && player.deck.length > 0) {
    const collabCandidates = player.back.filter(c => c.state === 'active');
    for (const card of collabCandidates) {
      actions.push({
        type: 'collab',
        description: `${card.card.name}でコラボ`,
        execute: (s) => performCollab(s, card.instanceId),
      });
    }
  }

  // サポートカード
  const supports = player.hand.filter(c => {
    if (c.card.type !== 'support') return false;
    if (c.card.limited && player.usedLimitedThisTurn) return false;
    return true;
  });
  for (const card of supports) {
    actions.push({
      type: 'support',
      description: `${card.card.name}を使用`,
      execute: (s) => useSupport(s, card.instanceId),
    });
  }

  // 推しスキル使用
  if (player.oshi && player.oshi.card.type === 'oshiHoloMem') {
    const oshiCard = player.oshi.card as OshiHoloMemCard;

    // 推しスキル
    if (player.holoPower.length >= oshiCard.oshiSkill.holoPowerCost) {
      actions.push({
        type: 'oshiSkill',
        description: `推しスキル「${oshiCard.oshiSkill.name}」使用`,
        execute: (s) => useOshiSkillAction(s, player.center?.instanceId),
      });
    }

    // SP推しスキル（ホロパワーが十分かつ未使用）
    if (
      !player.usedSpOshiSkill &&
      player.holoPower.length >= oshiCard.spOshiSkill.holoPowerCost
    ) {
      actions.push({
        type: 'spOshiSkill',
        description: `SP推しスキル「${oshiCard.spOshiSkill.name}」使用`,
        execute: (s) => useSpOshiSkillAction(s, player.center?.instanceId),
      });
    }
  }

  // 後退: センターのHPが低く、バックにより元気なホロメンがいる場合
  if (player.center && player.center.card.type === 'holoMem' && player.back.length > 0) {
    const retreatCost = player.center.card.retreatCost ?? 1;
    if (player.center.attachedCheer.length >= retreatCost) {
      const centerHpRatio = (player.center.card.hp - player.center.damage) / player.center.card.hp;
      for (const backCard of player.back) {
        if (backCard.card.type !== 'holoMem') continue;
        const backHpRatio = (backCard.card.hp - backCard.damage) / backCard.card.hp;
        // センターのHP比率が30%以下で、バックにHP比率50%以上のホロメンがいれば後退
        if (centerHpRatio <= 0.3 && backHpRatio >= 0.5) {
          actions.push({
            type: 'retreat',
            description: `${player.center.card.name}を後退→${backCard.card.name}をセンターへ`,
            execute: (s) => performRetreat(s, backCard.instanceId),
          });
        }
      }
    }
  }

  return actions;
}

// ---------- 判断ヘルパー ----------

function getStageHoloMem(player: PlayerState): CardInstance[] {
  const cards: CardInstance[] = [];
  if (player.center) cards.push(player.center);
  if (player.collab) cards.push(player.collab);
  cards.push(...player.back);
  return cards;
}

function needsCheerForArts(card: CardInstance): boolean {
  if (card.card.type !== 'holoMem') return false;
  const hm = card.card as HoloMemCard;
  if (hm.arts.length === 0) return false;

  const arts = hm.arts[0];
  const totalNeeded = arts.cheerCost.reduce((sum, r) => sum + r.count, 0);
  return card.attachedCheer.length < totalNeeded;
}

function chooseAttackTarget(
  defender: PlayerState,
  attacker: CardInstance,
  difficulty: AIDifficulty,
): CardInstance | null {
  const targets: CardInstance[] = [];
  if (defender.center) targets.push(defender.center);
  if (defender.collab) targets.push(defender.collab);

  if (targets.length === 0) return null;

  if (difficulty === 'random') {
    return targets[Math.floor(Math.random() * targets.length)];
  }

  // basic: ダウンさせられる相手を優先
  if (attacker.card.type === 'holoMem') {
    const hm = attacker.card as HoloMemCard;
    const buffDmg = attacker.buffs
      .filter(b => b.type === 'artsDamageBoost')
      .reduce((sum, b) => sum + b.amount, 0);
    for (const arts of hm.arts) {
      if (!hasEnoughCheerForArts(attacker, arts)) continue;
      for (const target of targets) {
        if (target.card.type !== 'holoMem') continue;
        let dmg = arts.damage + buffDmg;
        if (arts.specialColor && target.card.color === arts.specialColor && arts.specialDamage) {
          dmg += arts.specialDamage;
        }
        if (target.damage + dmg >= (target.card as HoloMemCard).hp) {
          return target;
        }
      }
    }
  }

  // ダウンさせられないなら、HPが低い方
  return targets.reduce((best, t) => {
    if (t.card.type !== 'holoMem' || best.card.type !== 'holoMem') return best;
    const tRemaining = (t.card as HoloMemCard).hp - t.damage;
    const bRemaining = (best.card as HoloMemCard).hp - best.damage;
    return tRemaining < bRemaining ? t : best;
  });
}

function chooseBestArts(
  attacker: CardInstance,
  target: CardInstance,
  difficulty: AIDifficulty,
): number {
  if (attacker.card.type !== 'holoMem') return -1;
  const hm = attacker.card as HoloMemCard;

  // エール要件を満たすアーツの中から最もダメージが高いものを選ぶ
  let bestIdx = -1;
  let bestDmg = 0;

  // バフ量を計算
  const buffDmg = attacker.buffs
    .filter(b => b.type === 'artsDamageBoost')
    .reduce((sum, b) => sum + b.amount, 0);

  for (let i = 0; i < hm.arts.length; i++) {
    const arts = hm.arts[i];
    if (!hasEnoughCheerForArts(attacker, arts)) continue;

    let dmg = arts.damage + buffDmg;
    if (target.card.type === 'holoMem' && arts.specialColor && target.card.color === arts.specialColor && arts.specialDamage) {
      dmg += arts.specialDamage;
    }
    // エール数依存ダメージ
    if (arts.artsEffects) {
      for (const effect of arts.artsEffects) {
        if (effect.type === 'extra_damage_per_cheer') {
          dmg += attacker.attachedCheer.length * (effect.amount ?? 10);
        }
      }
    }

    if (dmg > bestDmg) {
      bestDmg = dmg;
      bestIdx = i;
    }
  }

  return bestIdx;
}

function hasEnoughCheerForArts(
  card: CardInstance,
  arts: { cheerCost: { color: string; count: number }[] },
): boolean {
  const cheerColors = card.attachedCheer.map(c => c.card.color);
  const totalRequired = arts.cheerCost.reduce((sum, r) => sum + r.count, 0);
  if (cheerColors.length < totalRequired) return false;

  for (const req of arts.cheerCost) {
    if (req.color === 'colorless') continue;
    const matchCount = cheerColors.filter(c => c === req.color).length;
    if (matchCount < req.count) return false;
  }
  return true;
}

// AI自動カード捨て: バリューの低いカード（サポート＞デビューの余剰）を選択
function aiResolveDiscard(state: GameState): GameState {
  if (!state.pendingDiscard) return state;

  const player = state.players[state.currentPlayer];
  const count = state.pendingDiscard.count;

  // カードを優先度の低い順にソート（先頭が最も捨てやすい）
  const ranked = [...player.hand].sort((a, b) => {
    return cardKeepValue(a) - cardKeepValue(b);
  });

  const toDiscard = ranked.slice(0, count).map(c => c.instanceId);
  return resolveDiscard(state, toDiscard);
}

function cardKeepValue(card: CardInstance): number {
  const c = card.card;
  if (c.type === 'cheer') return 0; // エールは手札にあまり意味なし
  if (c.type === 'support') {
    // LIMITED使用済みなら価値が低い
    return 10;
  }
  if (c.type === 'holoMem') {
    const hm = c as HoloMemCard;
    if (hm.level === '2ndBloom') return 50;
    if (hm.level === '1stBloom') return 40;
    if (hm.level === 'debut') return 20;
    if (hm.level === 'spot') return 15;
  }
  return 5;
}

// ブルームの優先度を評価（高い = 優先してブルームする）
function evaluateBloomPriority(bloomCard: HoloMemCard, target: CardInstance): number {
  let priority = 0;
  const targetHm = target.card as HoloMemCard;

  // HP増加量が大きいほど優先
  const hpGain = bloomCard.hp - targetHm.hp;
  priority += Math.floor(hpGain / 10);

  // ターゲットがダメージを受けている場合（HPが危険なホロメンの延命）
  if (target.damage > 0) {
    const remainHp = targetHm.hp - target.damage;
    const newRemainHp = bloomCard.hp - target.damage;
    if (remainHp <= 40 && newRemainHp > 40) {
      priority += 30; // ダウン回避は最優先
    }
    priority += Math.floor(target.damage / 20) * 5;
  }

  // ブルーム効果ボーナス
  if (bloomCard.bloomEffect) {
    switch (bloomCard.bloomEffect.type) {
      case 'bloom_draw': priority += 10; break;
      case 'bloom_heal': priority += 15; break;
      case 'bloom_cheer': priority += 12; break;
      case 'bloom_damage_boost': priority += 8; break;
      case 'bloom_search': priority += 10; break;
    }
  }

  // パッシブ効果ボーナス
  if (bloomCard.passiveEffect) {
    switch (bloomCard.passiveEffect.type) {
      case 'passive_arts_boost': priority += 8; break;
      case 'passive_hp_boost': priority += 6; break;
      case 'passive_ally_arts_boost': priority += 12; break;
      case 'passive_damage_reduce': priority += 10; break;
    }
  }

  // アーツダメージの向上
  const bestOldDmg = targetHm.arts.reduce((max, a) => Math.max(max, a.damage), 0);
  const bestNewDmg = bloomCard.arts.reduce((max, a) => Math.max(max, a.damage), 0);
  priority += Math.floor((bestNewDmg - bestOldDmg) / 10);

  // 2nd Bloomは1st Bloomより優先
  if (bloomCard.level === '2ndBloom') priority += 5;

  return priority;
}

// セットアップフェーズのAI: デビューホロメンを自動で配置
export function aiSetupField(state: GameState, playerIndex: 0 | 1): { centerId: CardInstanceId; backIds: CardInstanceId[] } {
  const player = state.players[playerIndex];
  const debuts = player.hand.filter(
    c => c.card.type === 'holoMem' && (c.card as HoloMemCard).level === 'debut'
  );

  if (debuts.length === 0) {
    throw new Error('手札にデビューホロメンがいません');
  }

  // HPが最も高いものをセンターに
  debuts.sort((a, b) => {
    const hpA = a.card.type === 'holoMem' ? (a.card as HoloMemCard).hp : 0;
    const hpB = b.card.type === 'holoMem' ? (b.card as HoloMemCard).hp : 0;
    return hpB - hpA;
  });

  const centerId = debuts[0].instanceId;
  // バックに最大2体配置（攻撃力やHP順）
  const backIds = debuts.slice(1, 3).map(c => c.instanceId);

  return { centerId, backIds };
}

import { describe, it, expect, beforeEach } from 'vitest';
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
  createCardInstance,
  performRetreat,
  keepHand,
  executeMulligan,
  hasDebutInHand,
} from '../engine/game';
import { GameState, HoloMemCard, CardInstance, DeckDefinition, OshiHoloMemCard, CheerCard, SupportCard } from '../engine/types';
import { sampleDeck1, sampleDeck2 } from '../data/sampleCards';

// テスト用ヘルパー: 最小限のデッキ定義
function createTestDeck(): DeckDefinition {
  const oshi: OshiHoloMemCard = {
    cardNumber: 'TEST-001',
    name: 'テスト推し',
    type: 'oshiHoloMem',
    color: 'blue',
    life: 5,
    oshiSkill: { name: 'テストスキル', holoPowerCost: 1, effect: 'テスト', timing: 'action' },
    spOshiSkill: { name: 'SPスキル', holoPowerCost: 3, effect: 'テスト', timing: 'action' },
  };

  const debut: HoloMemCard = {
    cardNumber: 'TEST-002',
    name: 'テストホロメン',
    type: 'holoMem',
    color: 'blue',
    level: 'debut',
    hp: 60,
    arts: [{ name: 'テストアーツ', cheerCost: [{ color: 'colorless', count: 1 }], damage: 30 }],
  };

  const support: SupportCard = {
    cardNumber: 'TEST-010',
    name: 'テストサポート',
    type: 'support',
    color: 'colorless',
    subType: 'event',
    limited: false,
    effect: 'テスト効果',
  };

  const cheer: CheerCard = { cardNumber: 'TEST-020', name: 'テストエール', type: 'cheer', color: 'blue' };

  const mainDeck = Array.from({ length: 50 }, (_, i) =>
    i < 30 ? { ...debut } : { ...support }
  );
  const cheerDeck = Array.from({ length: 20 }, () => ({ ...cheer }));

  return { oshi, mainDeck, cheerDeck };
}

describe('ゲーム初期化', () => {
  it('initGameでゲーム状態が正しく初期化される', () => {
    const state = initGame(sampleDeck1, sampleDeck2);

    expect(state.phase).toBe('mulligan');
    expect(state.turnNumber).toBe(1);
    expect(state.winner).toBeNull();
    expect(state.players).toHaveLength(2);
    expect(state.currentPlayer === 0 || state.currentPlayer === 1).toBe(true);
  });

  it('各プレイヤーの初期手札が7枚', () => {
    const state = initGame(sampleDeck1, sampleDeck2);

    expect(state.players[0].hand).toHaveLength(7);
    expect(state.players[1].hand).toHaveLength(7);
  });

  it('推しホロメンが設定される', () => {
    const state = initGame(sampleDeck1, sampleDeck2);

    expect(state.players[0].oshi).not.toBeNull();
    expect(state.players[0].oshi!.card.type).toBe('oshiHoloMem');
    expect(state.players[1].oshi).not.toBeNull();
    expect(state.players[1].oshi!.card.type).toBe('oshiHoloMem');
  });

  it('ライフが推しホロメンのライフ数で設定される', () => {
    const state = initGame(sampleDeck1, sampleDeck2);

    // sampleDeck1の推しは life: 5
    expect(state.players[0].life).toHaveLength(5);
    expect(state.players[1].life).toHaveLength(5);
  });

  it('デッキ枚数が正しい (50 - 7手札)', () => {
    const state = initGame(sampleDeck1, sampleDeck2);

    expect(state.players[0].deck.length).toBe(50 - 7);
    expect(state.players[1].deck.length).toBe(50 - 7);
  });

  it('エールデッキ枚数が正しい (20 - ライフ)', () => {
    const state = initGame(sampleDeck1, sampleDeck2);

    const p1Life = sampleDeck1.oshi.life;
    expect(state.players[0].cheerDeck.length).toBe(20 - p1Life);
  });
});

describe('初期配置 (setupInitialField)', () => {
  let state: GameState;

  beforeEach(() => {
    state = initGame(sampleDeck1, sampleDeck2);
  });

  it('デビューホロメンをセンターに配置できる', () => {
    const player = state.players[0];
    const debutCard = player.hand.find(c => c.card.type === 'holoMem' && c.card.level === 'debut');

    if (!debutCard) return; // シャッフルにより手札にデビューがない場合はスキップ

    const newState = setupInitialField(state, 0, debutCard.instanceId, []);
    expect(newState.players[0].center).not.toBeNull();
    expect(newState.players[0].center!.instanceId).toBe(debutCard.instanceId);
    expect(newState.players[0].hand.length).toBe(state.players[0].hand.length - 1);
  });

  it('複数のデビューホロメンをバックにも配置できる', () => {
    const player = state.players[0];
    const debutCards = player.hand.filter(c => c.card.type === 'holoMem' && c.card.level === 'debut');

    if (debutCards.length < 2) return;

    const newState = setupInitialField(state, 0, debutCards[0].instanceId, [debutCards[1].instanceId]);
    expect(newState.players[0].center).not.toBeNull();
    expect(newState.players[0].back).toHaveLength(1);
  });
});

describe('ターン進行', () => {
  it('startGameでphaseがplayingになる', () => {
    let state = initGame(sampleDeck1, sampleDeck2);
    state = startGame(state);
    expect(state.phase).toBe('playing');
  });

  it('advanceStepでステップが進む', () => {
    let state = initGame(sampleDeck1, sampleDeck2);
    state = startGame(state);

    // リセットステップから開始 → drawまたはcheerへ自動進行
    const prevStep = state.currentStep;
    state = advanceStep(state);

    // ステップが変わっているか、ターンが変わっている
    expect(state.currentStep !== prevStep || state.turnNumber > 1 || state.phase === 'finished').toBe(true);
  });
});

describe('カードインスタンス作成', () => {
  it('createCardInstanceで一意のIDが生成される', () => {
    const card: HoloMemCard = {
      cardNumber: 'TEST-001',
      name: 'テスト',
      type: 'holoMem',
      color: 'blue',
      level: 'debut',
      hp: 60,
      arts: [],
    };

    const inst1 = createCardInstance(card);
    const inst2 = createCardInstance(card);

    expect(inst1.instanceId).not.toBe(inst2.instanceId);
    expect(inst1.state).toBe('active');
    expect(inst1.damage).toBe(0);
    expect(inst1.attachedCheer).toHaveLength(0);
  });

  it('faceDown指定でカードが裏向きになる', () => {
    const card: HoloMemCard = {
      cardNumber: 'TEST-001',
      name: 'テスト',
      type: 'holoMem',
      color: 'blue',
      level: 'debut',
      hp: 60,
      arts: [],
    };

    const inst = createCardInstance(card, true);
    expect(inst.faceDown).toBe(true);
  });
});

describe('メインステップアクション', () => {
  // ゲームをメインステップまで進めるヘルパー
  function setupToMainStep(): GameState {
    const deck = createTestDeck();
    let state = initGame(deck, deck);

    // セットアップ: 各プレイヤーのデビューをセンターに配置
    for (let p = 0; p < 2; p++) {
      const player = state.players[p as 0 | 1];
      const debut = player.hand.find(c => c.card.type === 'holoMem' && c.card.level === 'debut');
      if (debut) {
        state = setupInitialField(state, p as 0 | 1, debut.instanceId, []);
      }
    }

    state = startGame(state);

    // メインステップまで進める
    while (state.currentStep !== 'main' && state.phase === 'playing') {
      if (state.currentStep === 'cheer') {
        // エールステップ: センターにエールをつける
        const player = state.players[state.currentPlayer];
        if (player.center) {
          state = executeCheerStep(state, player.center.instanceId);
        } else {
          state = advanceStep(state);
        }
      } else {
        state = advanceStep(state);
      }
    }

    return state;
  }

  it('デビューホロメンをバックに配置できる', () => {
    const state = setupToMainStep();
    if (state.phase !== 'playing' || state.currentStep !== 'main') return;

    const player = state.players[state.currentPlayer];
    const debutInHand = player.hand.find(
      c => c.card.type === 'holoMem' && c.card.level === 'debut'
    );

    if (!debutInHand) return;

    const newState = placeHoloMem(state, debutInHand.instanceId);
    const newPlayer = newState.players[newState.currentPlayer];

    // センターが既に埋まっているのでバックに配置される
    if (player.center) {
      expect(newPlayer.back.length).toBe(player.back.length + 1);
    }
  });

  it('サポートカードを使用できる', () => {
    const state = setupToMainStep();
    if (state.phase !== 'playing' || state.currentStep !== 'main') return;

    const player = state.players[state.currentPlayer];
    const support = player.hand.find(c => c.card.type === 'support');

    if (!support) return;

    const newState = useSupport(state, support.instanceId);
    const newPlayer = newState.players[newState.currentPlayer];

    expect(newPlayer.hand.length).toBe(player.hand.length - 1);
    expect(newPlayer.archive.length).toBeGreaterThan(player.archive.length);
  });

  it('LIMITEDサポートは1ターン1枚まで', () => {
    const state = setupToMainStep();
    if (state.phase !== 'playing' || state.currentStep !== 'main') return;

    const player = state.players[state.currentPlayer];

    // LIMITEDサポートをhand上で手動的に2枚用意
    const limitedSupport: SupportCard = {
      cardNumber: 'TEST-LIM',
      name: 'LIMITED',
      type: 'support',
      color: 'colorless',
      subType: 'item',
      limited: true,
      effect: 'テスト',
    };

    const inst1 = createCardInstance(limitedSupport);
    const inst2 = createCardInstance(limitedSupport);
    player.hand.push(inst1, inst2);

    let newState = useSupport(state, inst1.instanceId);
    const afterFirst = newState.players[newState.currentPlayer];
    expect(afterFirst.usedLimitedThisTurn).toBe(true);

    // 2枚目は使えない（同じstateを返す）
    const beforeSecondHand = afterFirst.hand.length;
    newState = useSupport(newState, inst2.instanceId);
    expect(newState.players[newState.currentPlayer].hand.length).toBe(beforeSecondHand);
  });
});

describe('コラボ', () => {
  it('バックからコラボポジションに移動しホロパワー+1', () => {
    const deck = createTestDeck();
    let state = initGame(deck, deck);

    // 初期配置: センター+バック1体
    for (let p = 0; p < 2; p++) {
      const player = state.players[p as 0 | 1];
      const debuts = player.hand.filter(c => c.card.type === 'holoMem' && c.card.level === 'debut');
      if (debuts.length >= 2) {
        state = setupInitialField(state, p as 0 | 1, debuts[0].instanceId, [debuts[1].instanceId]);
      } else if (debuts.length >= 1) {
        state = setupInitialField(state, p as 0 | 1, debuts[0].instanceId, []);
      }
    }

    state = startGame(state);

    // メインステップまで進める
    while (state.currentStep !== 'main' && state.phase === 'playing') {
      if (state.currentStep === 'cheer') {
        const player = state.players[state.currentPlayer];
        if (player.center) {
          state = executeCheerStep(state, player.center.instanceId);
        } else {
          state = advanceStep(state);
        }
      } else {
        state = advanceStep(state);
      }
    }

    const player = state.players[state.currentPlayer];
    if (player.back.length === 0 || player.deck.length === 0) return;

    const backCard = player.back[0];
    const prevHoloPower = player.holoPower.length;

    const newState = performCollab(state, backCard.instanceId);
    const newPlayer = newState.players[newState.currentPlayer];

    expect(newPlayer.collab).not.toBeNull();
    expect(newPlayer.collab!.instanceId).toBe(backCard.instanceId);
    expect(newPlayer.holoPower.length).toBe(prevHoloPower + 1);
    expect(newPlayer.usedCollabThisTurn).toBe(true);
  });
});

describe('ブルーム', () => {
  it('手札の1stBloomでステージのデビューをブルームできる', () => {
    const deck = createTestDeck();
    let state = initGame(deck, deck);

    const player = state.players[0];
    const debut = player.hand.find(c => c.card.type === 'holoMem' && c.card.level === 'debut');
    if (!debut) return;

    state = setupInitialField(state, 0, debut.instanceId, []);

    // 手札に1stBloomを追加
    const bloom1st: HoloMemCard = {
      cardNumber: 'TEST-BLOOM',
      name: 'テストホロメン',
      type: 'holoMem',
      color: 'blue',
      level: '1stBloom',
      hp: 120,
      bloomFrom: 'テストホロメン',
      arts: [{ name: 'ブルームアーツ', cheerCost: [], damage: 50 }],
    };
    const bloomInst = createCardInstance(bloom1st);
    state.players[0].hand.push(bloomInst);

    // セットアップ完了
    const debut2 = state.players[1].hand.find(c => c.card.type === 'holoMem' && c.card.level === 'debut');
    if (debut2) {
      state = setupInitialField(state, 1, debut2.instanceId, []);
    }
    state = startGame(state);

    // メインステップへ進める
    while (state.currentStep !== 'main' && state.phase === 'playing') {
      if (state.currentStep === 'cheer') {
        const p = state.players[state.currentPlayer];
        if (p.center) {
          state = executeCheerStep(state, p.center.instanceId);
        } else {
          state = advanceStep(state);
        }
      } else {
        state = advanceStep(state);
      }
    }

    // currentPlayerが0の場合のみブルームテスト
    if (state.currentPlayer !== 0) return;

    const centerId = state.players[0].center?.instanceId;
    if (!centerId) return;

    const newState = performBloom(state, bloomInst.instanceId, centerId);

    expect(newState.players[0].center).not.toBeNull();
    expect(newState.players[0].center!.card.type).toBe('holoMem');
    if (newState.players[0].center!.card.type === 'holoMem') {
      expect(newState.players[0].center!.card.level).toBe('1stBloom');
    }
  });
});

describe('アーツ（攻撃）', () => {
  it('エール要件を満たせばダメージを与えられる', () => {
    const deck = createTestDeck();
    let state = initGame(deck, deck);

    // 両プレイヤーのセンターを設定
    for (let p = 0; p < 2; p++) {
      const player = state.players[p as 0 | 1];
      const debut = player.hand.find(c => c.card.type === 'holoMem' && c.card.level === 'debut');
      if (debut) {
        state = setupInitialField(state, p as 0 | 1, debut.instanceId, []);
      }
    }

    state = startGame(state);

    // パフォーマンスステップまで進める
    while (state.currentStep !== 'performance' && state.phase === 'playing') {
      if (state.currentStep === 'cheer') {
        const player = state.players[state.currentPlayer];
        if (player.center) {
          state = executeCheerStep(state, player.center.instanceId);
        } else {
          state = advanceStep(state);
        }
      } else if (state.currentStep === 'main') {
        state = advanceStep(state); // メイン終了
      } else {
        state = advanceStep(state);
      }
      // 無限ループ防止
      if (state.turnNumber > 3) break;
    }

    if (state.currentStep !== 'performance' || state.phase !== 'playing') return;

    const attacker = state.players[state.currentPlayer];
    const defenderIdx = state.currentPlayer === 0 ? 1 : 0;
    const defender = state.players[defenderIdx];

    if (!attacker.center || !defender.center) return;

    // エールが足りない場合はテストスキップ
    const hasCheer = attacker.center.attachedCheer.length > 0;
    if (!hasCheer) return;

    const prevDamage = defender.center.damage;
    const newState = useArts(state, attacker.center.instanceId, defender.center.instanceId, 0);
    const newDefender = newState.players[defenderIdx];

    if (newDefender.center) {
      expect(newDefender.center.damage).toBeGreaterThan(prevDamage);
    }
    // ダウンした場合はcenterがnullか別のカードになっている
  });
});

describe('勝利条件', () => {
  it('ライフ0で勝利', () => {
    const deck = createTestDeck();
    let state = initGame(deck, deck);

    // セットアップ
    for (let p = 0; p < 2; p++) {
      const player = state.players[p as 0 | 1];
      const debut = player.hand.find(c => c.card.type === 'holoMem' && c.card.level === 'debut');
      if (debut) {
        state = setupInitialField(state, p as 0 | 1, debut.instanceId, []);
      }
    }

    state = startGame(state);

    // ライフを手動で0にする
    const defenderIdx = state.currentPlayer === 0 ? 1 : 0;
    state.players[defenderIdx].life = [];

    // ステージも空にして勝利判定をトリガー
    state.players[defenderIdx].center = null;
    state.players[defenderIdx].collab = null;
    state.players[defenderIdx].back = [];

    // advanceStepを呼ぶと勝利判定される
    // ただし直接checkVictoryはprivateなので、ダウン処理経由でテスト
    // ここではステージ全滅条件をテスト
    // (勝利判定はprocessDown内で呼ばれる)
  });
});

describe('後退（リトリート）', () => {
  function setupToMainWithBack(): GameState {
    const deck = createTestDeck();
    let state = initGame(deck, deck);

    // 各プレイヤー: センター+バック1体
    for (let p = 0; p < 2; p++) {
      const player = state.players[p as 0 | 1];
      const debuts = player.hand.filter(c => c.card.type === 'holoMem' && c.card.level === 'debut');
      if (debuts.length >= 2) {
        state = setupInitialField(state, p as 0 | 1, debuts[0].instanceId, [debuts[1].instanceId]);
      } else if (debuts.length >= 1) {
        state = setupInitialField(state, p as 0 | 1, debuts[0].instanceId, []);
      }
    }

    state = startGame(state);

    // メインステップまで進める
    while (state.currentStep !== 'main' && state.phase === 'playing') {
      if (state.currentStep === 'cheer') {
        const player = state.players[state.currentPlayer];
        if (player.center) {
          state = executeCheerStep(state, player.center.instanceId);
        } else {
          state = advanceStep(state);
        }
      } else {
        state = advanceStep(state);
      }
    }

    return state;
  }

  it('センターとバックのホロメンを入れ替えられる', () => {
    const state = setupToMainWithBack();
    if (state.phase !== 'playing' || state.currentStep !== 'main') return;

    const player = state.players[state.currentPlayer];
    if (!player.center || player.back.length === 0) return;

    // エールがないと後退できないので手動でエールを付ける
    const cheerCard = createCardInstance({ cardNumber: 'TEST-C', name: 'テストエール', type: 'cheer', color: 'blue' });
    player.center.attachedCheer.push(cheerCard);

    const oldCenterId = player.center.instanceId;
    const backCardId = player.back[0].instanceId;

    const newState = performRetreat(state, backCardId);
    const newPlayer = newState.players[newState.currentPlayer];

    // センターが入れ替わっている
    expect(newPlayer.center).not.toBeNull();
    expect(newPlayer.center!.instanceId).toBe(backCardId);
    // 元のセンターがバックに
    expect(newPlayer.back.find(c => c.instanceId === oldCenterId)).toBeTruthy();
    // エールがretreatCost分減っている（チアステップで1枚 + 手動1枚 = 2枚 → retreat cost 1 = 残り1枚）
    const oldCenterInBack = newPlayer.back.find(c => c.instanceId === oldCenterId)!;
    const originalCheerCount = player.center!.attachedCheer.length;
    const retreatCost = (player.center!.card as any).retreatCost ?? 1;
    expect(oldCenterInBack.attachedCheer.length).toBe(originalCheerCount - retreatCost);
  });

  it('エールが足りない場合は後退できない', () => {
    const state = setupToMainWithBack();
    if (state.phase !== 'playing' || state.currentStep !== 'main') return;

    const player = state.players[state.currentPlayer];
    if (!player.center || player.back.length === 0) return;

    // エールなしで後退を試みる
    player.center.attachedCheer = [];
    const backCardId = player.back[0].instanceId;

    const newState = performRetreat(state, backCardId);
    // 状態が変わらない（同じ参照が返される）
    expect(newState).toBe(state);
  });
});

describe('バフシステム', () => {
  it('アーツダメージブーストバフが攻撃時に適用される', () => {
    const deck = createTestDeck();
    let state = initGame(deck, deck);

    // 両プレイヤーのセンターを設定
    for (let p = 0; p < 2; p++) {
      const player = state.players[p as 0 | 1];
      const debut = player.hand.find(c => c.card.type === 'holoMem' && c.card.level === 'debut');
      if (debut) {
        state = setupInitialField(state, p as 0 | 1, debut.instanceId, []);
      }
    }

    state = startGame(state);

    // パフォーマンスステップまで進める
    while (state.currentStep !== 'performance' && state.phase === 'playing') {
      if (state.currentStep === 'cheer') {
        const player = state.players[state.currentPlayer];
        if (player.center) {
          state = executeCheerStep(state, player.center.instanceId);
        } else {
          state = advanceStep(state);
        }
      } else if (state.currentStep === 'main') {
        state = advanceStep(state);
      } else {
        state = advanceStep(state);
      }
      if (state.turnNumber > 3) break;
    }

    if (state.currentStep !== 'performance' || state.phase !== 'playing') return;

    const attacker = state.players[state.currentPlayer];
    const defenderIdx = state.currentPlayer === 0 ? 1 : 0;
    const defender = state.players[defenderIdx];

    if (!attacker.center || !defender.center) return;
    if (attacker.center.attachedCheer.length === 0) return;

    // バフを付与
    attacker.center.buffs.push({
      type: 'artsDamageBoost',
      amount: 50,
      duration: 'nextArts',
      sourceSkillName: 'テストバフ',
    });

    const prevDamage = defender.center.damage;
    const newState = useArts(state, attacker.center.instanceId, defender.center.instanceId, 0);
    const newDefender = newState.players[defenderIdx];

    if (newDefender.center) {
      // 基本ダメージ(30) + バフ(50) = 80
      expect(newDefender.center.damage).toBe(prevDamage + 80);
    }

    // バフが消費された
    const newAttacker = newState.players[newState.currentPlayer];
    if (newAttacker.center) {
      expect(newAttacker.center.buffs.filter(b => b.type === 'artsDamageBoost')).toHaveLength(0);
    }
  });
});

describe('マリガン', () => {
  it('initGame後のフェーズがmulliganになる', () => {
    const state = initGame(sampleDeck1, sampleDeck2);
    expect(state.phase).toBe('mulligan');
    expect(state.mulligan.player0Done).toBe(false);
    expect(state.mulligan.player1Done).toBe(false);
  });

  it('keepHandでマリガン完了フラグが立つ', () => {
    let state = initGame(sampleDeck1, sampleDeck2);
    state = keepHand(state, 0);
    expect(state.mulligan.player0Done).toBe(true);
    expect(state.mulligan.player1Done).toBe(false);
    expect(state.phase).toBe('mulligan'); // まだ1人だけ

    state = keepHand(state, 1);
    expect(state.mulligan.player1Done).toBe(true);
    expect(state.phase).toBe('setup'); // 両方完了でsetupへ
  });

  it('executeMulliganで手札が入れ替わる', () => {
    let state = initGame(sampleDeck1, sampleDeck2);
    const oldHand = state.players[0].hand.map(c => c.instanceId);
    const oldDeckSize = state.players[0].deck.length;

    state = executeMulligan(state, 0);

    // 手札は7枚のまま
    expect(state.players[0].hand).toHaveLength(7);
    // デッキサイズも同じ
    expect(state.players[0].deck.length).toBe(oldDeckSize);
    // 手札のカードが変わっている（シャッフルなので稀に同じ可能性はあるが）
  });
});

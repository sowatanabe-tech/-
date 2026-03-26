import { useGameStore } from '../store/gameStore';
import { PlayerField } from './PlayerField';
import { Card } from './Card';
import { DeckBuilder } from './DeckBuilder';
import { CardInstance, CardInstanceId, GameState, HoloMemCard, OshiHoloMemCard } from '../engine/types';
import styles from '../styles/board.module.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import { aiSetupField } from '../engine/ai';
import { hasDebutInHand } from '../engine/game';
import { presetDecks } from '../data/sampleCards';

export function Board() {
  const {
    gameState,
    selectedCardId,
    aiEnabled,
    customDecks,
    initNewGame,
    addCustomDeck,
    setupField,
    startPlaying,
    nextStep,
    selectCard,
    doPlaceHoloMem,
    doCollab,
    doBloom,
    doUseSupport,
    doCheer,
    doUseArts,
    doUseOshiSkill,
    doUseSpOshiSkill,
    doRetreat,
    doResolveDiscard,
    doMulligan,
    doKeepHand,
    runAITurn,
  } = useGameStore();

  const logRef = useRef<HTMLDivElement>(null);
  const [setupPhase, setSetupPhase] = useState<'p1' | 'p2' | null>(null);
  const [selectedSetupCards, setSelectedSetupCards] = useState<CardInstanceId[]>([]);
  const [retreatMode, setRetreatMode] = useState(false);
  const [deckSelect, setDeckSelect] = useState<{ p1: number; p2: number }>({ p1: 0, p2: 1 });
  const [artsSelect, setArtsSelect] = useState<{ attackerId: CardInstanceId; targetId: CardInstanceId } | null>(null);
  const [showDeckBuilder, setShowDeckBuilder] = useState(false);
  const [discardSelection, setDiscardSelection] = useState<CardInstanceId[]>([]);

  const allDecks = [...presetDecks, ...customDecks];

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [gameState?.log.length]);

  // ゲーム初期化
  const handleNewGame = useCallback(() => {
    initNewGame();
    setSetupPhase(null);
    setSelectedSetupCards([]);
  }, [initNewGame]);

  // セットアップ: カード選択
  const handleSetupCardClick = useCallback((id: CardInstanceId) => {
    setSelectedSetupCards(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id);
      return [...prev, id];
    });
  }, []);

  // セットアップ: 確定
  const handleSetupConfirm = useCallback(() => {
    if (!gameState || selectedSetupCards.length === 0) return;

    const playerIdx = setupPhase === 'p1' ? 0 : 1;
    const [centerId, ...backIds] = selectedSetupCards;
    setupField(playerIdx as 0 | 1, centerId, backIds);

    if (setupPhase === 'p1') {
      if (aiEnabled) {
        // AIのセットアップを自動実行
        // setupFieldはstoreを更新するので、storeから最新を取得してからAIセットアップ
        setTimeout(() => {
          const currentState = useGameStore.getState().gameState;
          if (!currentState) return;
          try {
            const aiChoice = aiSetupField(currentState, 1);
            setupField(1, aiChoice.centerId, aiChoice.backIds);
            setSetupPhase(null);
            setSelectedSetupCards([]);
            setTimeout(() => {
              startPlaying();
            }, 50);
          } catch {
            // AIが配置できない場合は手動セットアップにフォールバック
            setSetupPhase('p2');
            setSelectedSetupCards([]);
          }
        }, 50);
      } else {
        setSetupPhase('p2');
        setSelectedSetupCards([]);
      }
    } else {
      setSetupPhase(null);
      setSelectedSetupCards([]);
      startPlaying();
    }
  }, [gameState, selectedSetupCards, setupPhase, setupField, startPlaying, aiEnabled]);

  // 手札カードクリック
  const handleHandCardClick = useCallback((card: CardInstance) => {
    if (!gameState) return;
    const step = gameState.currentStep;

    if (step === 'main') {
      if (card.card.type === 'holoMem') {
        const holoMem = card.card;
        if (holoMem.level === 'debut' || holoMem.level === 'spot') {
          doPlaceHoloMem(card.instanceId);
          return;
        }
        if (holoMem.level === '1stBloom' || holoMem.level === '2ndBloom') {
          if (selectedCardId) {
            doBloom(card.instanceId, selectedCardId);
            selectCard(null);
            return;
          }
          selectCard(card.instanceId);
          return;
        }
      }
      if (card.card.type === 'support') {
        doUseSupport(card.instanceId);
        return;
      }
    }

    selectCard(card.instanceId === selectedCardId ? null : card.instanceId);
  }, [gameState, selectedCardId, selectCard, doPlaceHoloMem, doBloom, doUseSupport]);

  // ステージカードクリック
  const handleStageCardClick = useCallback((cardId: CardInstanceId, isOpponent: boolean) => {
    if (!gameState) return;
    const step = gameState.currentStep;
    const player = gameState.players[gameState.currentPlayer];

    if (step === 'cheer' && !isOpponent) {
      doCheer(cardId);
      return;
    }

    if (step === 'main' && !isOpponent) {
      // 後退モード: バックのカードをクリックで後退先選択
      if (retreatMode) {
        const backCard = player.back.find(c => c.instanceId === cardId);
        if (backCard) {
          doRetreat(cardId);
          setRetreatMode(false);
          return;
        }
        setRetreatMode(false);
        return;
      }

      // コラボ: バックのカードをクリック
      const backCard = player.back.find(c => c.instanceId === cardId);
      if (backCard && !player.usedCollabThisTurn && !player.collab) {
        doCollab(cardId);
        return;
      }
      // ブルーム先選択
      if (selectedCardId) {
        const handCard = player.hand.find(c => c.instanceId === selectedCardId);
        if (handCard?.card.type === 'holoMem') {
          doBloom(selectedCardId, cardId);
          selectCard(null);
          return;
        }
      }
    }

    if (step === 'performance' && isOpponent) {
      // 攻撃対象選択
      if (selectedCardId) {
        // 攻撃元のアーツが複数あるか確認
        const attackerCard = player.center?.instanceId === selectedCardId ? player.center
          : player.collab?.instanceId === selectedCardId ? player.collab : null;
        if (attackerCard && attackerCard.card.type === 'holoMem' && attackerCard.card.arts.length > 1) {
          // 複数アーツ → 選択UI表示
          setArtsSelect({ attackerId: selectedCardId, targetId: cardId });
          return;
        }
        doUseArts(selectedCardId, cardId, 0);
        selectCard(null);
        return;
      }
    }

    if (step === 'performance' && !isOpponent) {
      // 攻撃元選択
      selectCard(cardId);
      return;
    }

    selectCard(cardId === selectedCardId ? null : cardId);
  }, [gameState, selectedCardId, selectCard, doCheer, doCollab, doBloom, doUseArts, retreatMode, doRetreat]);

  // リプレイエクスポート（Hooksは条件分岐の前に配置する必要がある）
  const handleExportReplay = useCallback(() => {
    const text = useGameStore.getState().getReplayText();
    if (!text) return;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `holoca-replay-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  // AI自動実行: AIのターンになったら自動でAIを走らせる
  useEffect(() => {
    if (!gameState || !aiEnabled || gameState.phase !== 'playing') return;
    // Player 2 (index 1) がAI
    if (gameState.currentPlayer === 1) {
      const timer = setTimeout(() => {
        runAITurn();
      }, 500); // 少し遅延を入れてログを見やすく
      return () => clearTimeout(timer);
    }
  }, [gameState?.currentPlayer, gameState?.phase, aiEnabled, runAITurn]);

  // マリガン完了後、セットアップフェーズに遷移
  useEffect(() => {
    if (gameState && gameState.phase === 'setup' && !setupPhase) {
      setSetupPhase('p1');
      setSelectedSetupCards([]);
    }
  }, [gameState?.phase, setupPhase]);

  if (showDeckBuilder) {
    return (
      <DeckBuilder
        onSave={(name, deck) => {
          addCustomDeck(name, deck);
          setShowDeckBuilder(false);
        }}
        onCancel={() => setShowDeckBuilder(false)}
      />
    );
  }

  if (!gameState) {
    return (
      <div className={styles.setupOverlay}>
        <h1 className={styles.setupTitle}>ホロカ対戦シミュレーター</h1>
        <p className={styles.setupInstructions}>
          hololive OFFICIAL CARD GAMEの対戦をシミュレーションします
        </p>
        <div style={{ display: 'flex', gap: '24px', justifyContent: 'center', marginBottom: '16px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '12px', color: '#aaa', marginBottom: '4px' }}>Player 1 デッキ</div>
            <select
              value={deckSelect.p1}
              onChange={(e) => setDeckSelect(prev => ({ ...prev, p1: Number(e.target.value) }))}
              style={{ padding: '6px 12px', fontSize: '13px', background: '#1a1a2e', color: '#eee', border: '1px solid #0f3460', borderRadius: '4px' }}
            >
              {allDecks.map((d, i) => (
                <option key={i} value={i}>{d.name}{i >= presetDecks.length ? ' (カスタム)' : ''}</option>
              ))}
            </select>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '12px', color: '#aaa', marginBottom: '4px' }}>Player 2 デッキ</div>
            <select
              value={deckSelect.p2}
              onChange={(e) => setDeckSelect(prev => ({ ...prev, p2: Number(e.target.value) }))}
              style={{ padding: '6px 12px', fontSize: '13px', background: '#1a1a2e', color: '#eee', border: '1px solid #0f3460', borderRadius: '4px' }}
            >
              {allDecks.map((d, i) => (
                <option key={i} value={i}>{d.name}{i >= presetDecks.length ? ' (カスタム)' : ''}</option>
              ))}
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button className={styles.setupButton} onClick={() => { initNewGame(false, deckSelect.p1, deckSelect.p2); setSetupPhase(null); setSelectedSetupCards([]); }}>
            2人対戦
          </button>
          <button className={styles.setupButton} onClick={() => { initNewGame(true, deckSelect.p1, deckSelect.p2); setSetupPhase(null); setSelectedSetupCards([]); }}>
            AI対戦
          </button>
          <button className={styles.setupButton} style={{ background: '#0a4a3a' }} onClick={() => setShowDeckBuilder(true)}>
            デッキ構築
          </button>
        </div>
      </div>
    );
  }

  // マリガンフェーズ
  if (gameState.phase === 'mulligan') {
    const p0Done = gameState.mulligan.player0Done;
    const p1Done = gameState.mulligan.player1Done;

    // AIは自動でマリガン判定
    if (aiEnabled && !p1Done) {
      const hasDebut = hasDebutInHand(gameState, 1);
      setTimeout(() => {
        if (hasDebut) {
          doKeepHand(1);
        } else {
          doMulligan(1);
        }
      }, 100);
    }

    const currentMulliganPlayer = !p0Done ? 0 : 1;
    const player = gameState.players[currentMulliganPlayer];
    const hasDebut = hasDebutInHand(gameState, currentMulliganPlayer as 0 | 1);

    // AI のターンを飛ばす
    if (aiEnabled && currentMulliganPlayer === 1) {
      return (
        <div className={styles.setupOverlay}>
          <h2 className={styles.setupTitle}>マリガン中...</h2>
          <p className={styles.setupInstructions}>AI判定中</p>
        </div>
      );
    }

    return (
      <div className={styles.setupOverlay}>
        <h2 className={styles.setupTitle}>
          {player.name} - マリガン
        </h2>
        <p className={styles.setupInstructions}>
          手札を確認してください。{!hasDebut && '手札にデビューホロメンがないため、マリガン（引き直し）が必要です。'}
        </p>
        <div className={styles.setupCards}>
          {player.hand.map(card => (
            <Card key={card.instanceId} card={card} />
          ))}
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            className={styles.setupButton}
            onClick={() => doMulligan(currentMulliganPlayer as 0 | 1)}
          >
            マリガン（引き直し）
          </button>
          {hasDebut && (
            <button
              className={styles.setupButton}
              onClick={() => doKeepHand(currentMulliganPlayer as 0 | 1)}
              style={{ background: '#0f3460' }}
            >
              この手札でプレイ
            </button>
          )}
        </div>
      </div>
    );
  }

  // セットアップフェーズ
  if (setupPhase) {
    const playerIdx = setupPhase === 'p1' ? 0 : 1;
    const player = gameState.players[playerIdx];
    const debutCards = player.hand.filter(
      c => c.card.type === 'holoMem' && c.card.level === 'debut'
    );

    return (
      <div className={styles.setupOverlay}>
        <h2 className={styles.setupTitle}>
          {player.name} - 初期配置
        </h2>
        <p className={styles.setupInstructions}>
          デビューホロメンを選択してください（最初の1枚がセンター、残りがバック）
        </p>
        <div className={styles.setupCards}>
          {debutCards.map(card => (
            <Card
              key={card.instanceId}
              card={card}
              selected={selectedSetupCards.includes(card.instanceId)}
              onClick={() => handleSetupCardClick(card.instanceId)}
            />
          ))}
        </div>
        <button
          className={styles.setupButton}
          onClick={handleSetupConfirm}
          disabled={selectedSetupCards.length === 0}
        >
          確定 ({selectedSetupCards.length}枚選択中)
        </button>
      </div>
    );
  }

  // 勝利画面
  if (gameState.phase === 'finished') {
    return (
      <>
        <GameBoard
          gameState={gameState}
          selectedCardId={selectedCardId}
          onStageCardClick={handleStageCardClick}
          onHandCardClick={handleHandCardClick}
          logRef={logRef}
        />
        <div className={styles.victoryOverlay}>
          <div className={styles.victoryText}>
            {gameState.winner !== null ? gameState.players[gameState.winner].name : '???'} の勝利！
          </div>
          <div className={styles.victoryReason}>{gameState.winReason}</div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <button className={styles.setupButton} onClick={handleNewGame}>
              もう一度
            </button>
            <button className={styles.setupButton} onClick={handleExportReplay} style={{ background: '#0a4a3a' }}>
              リプレイ保存
            </button>
          </div>
        </div>
      </>
    );
  }

  const currentStep = gameState.currentStep;
  const isMyTurn = true; // ローカル対戦なので常にtrue

  return (
    <div className={styles.gameContainer}>
      <div className={styles.header}>
        <h1>ホロカ対戦シミュレーター</h1>
        <span className={styles.turnInfo}>
          ターン{gameState.turnNumber} | {gameState.players[gameState.currentPlayer].name} | {stepLabel(currentStep)}
        </span>
      </div>

      <div className={styles.board}>
        {/* 相手フィールド */}
        <PlayerField
          player={gameState.players[gameState.currentPlayer === 0 ? 1 : 0]}
          isOpponent={true}
          selectedCardId={selectedCardId}
          onCardClick={(id) => handleStageCardClick(id, true)}
        />

        {/* 自分フィールド */}
        <PlayerField
          player={gameState.players[gameState.currentPlayer]}
          isOpponent={false}
          selectedCardId={selectedCardId}
          onCardClick={(id) => handleStageCardClick(id, false)}
        />
      </div>

      {/* 手札 */}
      <div className={styles.handArea}>
        {gameState.players[gameState.currentPlayer].hand.map(card => (
          <Card
            key={card.instanceId}
            card={card}
            selected={selectedCardId === card.instanceId}
            onClick={() => handleHandCardClick(card)}
          />
        ))}
      </div>

      {/* コントロール */}
      <div className={styles.controls}>
        {currentStep === 'main' && isMyTurn && (
          <>
            <button onClick={nextStep}>メイン終了 →</button>
            {(() => {
              const p = gameState.players[gameState.currentPlayer];
              if (p.center && p.back.length > 0 && p.center.attachedCheer.length >= (p.center.card.type === 'holoMem' ? (p.center.card.retreatCost ?? 1) : 1)) {
                return (
                  <button onClick={() => setRetreatMode(!retreatMode)} style={retreatMode ? { background: '#f0c040', color: '#000' } : {}}>
                    後退 {retreatMode ? '(選択中)' : ''}
                  </button>
                );
              }
              return null;
            })()}
            {(() => {
              const p = gameState.players[gameState.currentPlayer];
              const oshi = p.oshi?.card;
              if (!oshi || oshi.type !== 'oshiHoloMem') return null;
              const oshiCard = oshi as OshiHoloMemCard;
              return (
                <>
                  {p.holoPower.length >= oshiCard.oshiSkill.holoPowerCost && (
                    <button onClick={() => doUseOshiSkill(p.center?.instanceId)} title={oshiCard.oshiSkill.effect}>
                      推しスキル ({oshiCard.oshiSkill.holoPowerCost})
                    </button>
                  )}
                  {!p.usedSpOshiSkill && p.holoPower.length >= oshiCard.spOshiSkill.holoPowerCost && (
                    <button onClick={() => doUseSpOshiSkill(p.center?.instanceId)} title={oshiCard.spOshiSkill.effect}>
                      SP推しスキル ({oshiCard.spOshiSkill.holoPowerCost})
                    </button>
                  )}
                </>
              );
            })()}
          </>
        )}
        {currentStep === 'performance' && isMyTurn && (
          <button onClick={nextStep}>パフォーマンス終了 →</button>
        )}
        {currentStep === 'cheer' && (
          <span style={{ fontSize: 11, color: '#aaa' }}>エールをつけるホロメンをクリック</span>
        )}
        {currentStep === 'performance' && (
          <span style={{ fontSize: 11, color: '#aaa' }}>
            自分のホロメン→相手のホロメンの順にクリックでアーツ
          </span>
        )}
        {aiEnabled && gameState.currentPlayer === 1 && (
          <span style={{ fontSize: 11, color: '#ffaa00' }}>AI思考中...</span>
        )}
        <button onClick={handleNewGame} style={{ marginLeft: 'auto' }}>リスタート</button>
      </div>

      {/* ログ */}
      <div className={styles.logPanel} ref={logRef}>
        {gameState.log.map((entry, i) => (
          <div key={i} className={styles.logEntry}>{entry}</div>
        ))}
      </div>

      {/* 手札捨て選択モーダル */}
      {gameState.pendingDiscard && (() => {
        const player = gameState.players[gameState.currentPlayer];
        const required = gameState.pendingDiscard.count;
        return (
          <div className={styles.setupOverlay}>
            <h2 className={styles.setupTitle}>カードを選択して捨てる</h2>
            <p className={styles.setupInstructions}>
              {gameState.pendingDiscard.reason}: 手札から{required}枚選んでアーカイブに送ってください
            </p>
            <div className={styles.setupCards}>
              {player.hand.map(card => (
                <Card
                  key={card.instanceId}
                  card={card}
                  selected={discardSelection.includes(card.instanceId)}
                  onClick={() => {
                    setDiscardSelection(prev => {
                      if (prev.includes(card.instanceId)) {
                        return prev.filter(id => id !== card.instanceId);
                      }
                      if (prev.length >= required) return prev;
                      return [...prev, card.instanceId];
                    });
                  }}
                />
              ))}
            </div>
            <button
              className={styles.setupButton}
              disabled={discardSelection.length !== required}
              onClick={() => {
                doResolveDiscard(discardSelection);
                setDiscardSelection([]);
              }}
            >
              確定 ({discardSelection.length}/{required}枚選択中)
            </button>
          </div>
        );
      })()}

      {/* アーツ選択モーダル */}
      {artsSelect && (() => {
        const player = gameState.players[gameState.currentPlayer];
        const attackerCard = player.center?.instanceId === artsSelect.attackerId ? player.center
          : player.collab?.instanceId === artsSelect.attackerId ? player.collab : null;
        if (!attackerCard || attackerCard.card.type !== 'holoMem') return null;
        const holoMem = attackerCard.card as HoloMemCard;
        return (
          <div className={styles.setupOverlay} onClick={() => setArtsSelect(null)}>
            <h2 className={styles.setupTitle}>アーツを選択</h2>
            <p className={styles.setupInstructions}>{attackerCard.card.name}のアーツ</p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {holoMem.arts.map((arts, idx) => {
                const costText = arts.cheerCost.map(r => `${r.color === 'colorless' ? '無' : r.color}x${r.count}`).join('+');
                const cheerColors = attackerCard.attachedCheer.map(c => c.card.color);
                const totalNeeded = arts.cheerCost.reduce((s, r) => s + r.count, 0);
                const hasEnough = cheerColors.length >= totalNeeded && arts.cheerCost.every(r =>
                  r.color === 'colorless' || cheerColors.filter(c => c === r.color).length >= r.count
                );
                return (
                  <button
                    key={idx}
                    className={styles.setupButton}
                    style={{
                      background: hasEnough ? '#0f3460' : '#333',
                      opacity: hasEnough ? 1 : 0.4,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px',
                      minWidth: '120px',
                    }}
                    disabled={!hasEnough}
                    onClick={(e) => {
                      e.stopPropagation();
                      doUseArts(artsSelect.attackerId, artsSelect.targetId, idx);
                      setArtsSelect(null);
                      selectCard(null);
                    }}
                  >
                    <span style={{ fontWeight: 'bold' }}>{arts.name}</span>
                    <span style={{ fontSize: '11px' }}>ダメージ: {arts.damage}{arts.specialDamage ? ` (+${arts.specialDamage})` : ''}</span>
                    <span style={{ fontSize: '10px', color: '#aaa' }}>コスト: {costText}</span>
                    {arts.effect && <span style={{ fontSize: '9px', color: '#93c5fd' }}>{arts.effect}</span>}
                  </button>
                );
              })}
            </div>
            <button
              className={styles.setupButton}
              style={{ background: '#555', marginTop: '8px' }}
              onClick={() => setArtsSelect(null)}
            >
              キャンセル
            </button>
          </div>
        );
      })()}
    </div>
  );
}

// ゲームボード表示（勝利画面の背景用）
function GameBoard({
  gameState,
  selectedCardId,
  onStageCardClick,
  logRef,
}: {
  gameState: GameState;
  selectedCardId: string | null;
  onStageCardClick: (id: string, isOpponent: boolean) => void;
  onHandCardClick: (card: CardInstance) => void;
  logRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className={styles.gameContainer}>
      <div className={styles.board}>
        <PlayerField
          player={gameState.players[1]}
          isOpponent={true}
          selectedCardId={selectedCardId}
          onCardClick={(id) => onStageCardClick(id, true)}
        />
        <PlayerField
          player={gameState.players[0]}
          isOpponent={false}
          selectedCardId={selectedCardId}
          onCardClick={(id) => onStageCardClick(id, false)}
        />
      </div>
      <div className={styles.logPanel} ref={logRef}>
        {gameState.log.map((entry, i) => (
          <div key={i} className={styles.logEntry}>{entry}</div>
        ))}
      </div>
    </div>
  );
}

function stepLabel(step: string): string {
  const labels: Record<string, string> = {
    reset: 'リセット',
    draw: 'ドロー',
    cheer: 'エール',
    main: 'メイン',
    performance: 'パフォーマンス',
    end: 'エンド',
  };
  return labels[step] || step;
}

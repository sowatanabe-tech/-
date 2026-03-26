import { PlayerState, CardInstanceId } from '../engine/types';
import { Card } from './Card';
import { Zone } from './Zone';
import styles from '../styles/board.module.css';

interface PlayerFieldProps {
  player: PlayerState;
  isOpponent: boolean;
  selectedCardId: CardInstanceId | null;
  onCardClick: (id: CardInstanceId) => void;
}

export function PlayerField({ player, isOpponent, selectedCardId, onCardClick }: PlayerFieldProps) {
  return (
    <div className={`${styles.playerField} ${isOpponent ? styles.opponent : styles.self}`}>
      {/* 左側: 推し + デッキ系 */}
      <div className={styles.sideZones}>
        <div className={styles.playerLabel}>{player.name}</div>
        {player.oshi && (
          <div className={styles.oshiSlot}>
            <Card card={player.oshi} onClick={() => onCardClick(player.oshi!.instanceId)} />
          </div>
        )}
        <Zone label="デッキ" count={player.deck.length} />
      </div>

      {/* 中央: ステージ */}
      <div className={styles.stage}>
        <div className={styles.frontRow}>
          <div className={styles.collabSlot}>
            {player.collab ? (
              <Card
                card={player.collab}
                selected={selectedCardId === player.collab.instanceId}
                onClick={() => onCardClick(player.collab!.instanceId)}
              />
            ) : (
              <span className={styles.slotLabel}>コラボ</span>
            )}
          </div>
          <div className={styles.centerSlot}>
            {player.center ? (
              <Card
                card={player.center}
                selected={selectedCardId === player.center.instanceId}
                onClick={() => onCardClick(player.center!.instanceId)}
              />
            ) : (
              <span className={styles.slotLabel}>センター</span>
            )}
          </div>
        </div>
        <div className={styles.backRow}>
          {player.back.map(card => (
            <Card
              key={card.instanceId}
              card={card}
              selected={selectedCardId === card.instanceId}
              onClick={() => onCardClick(card.instanceId)}
            />
          ))}
          {player.back.length === 0 && (
            <span className={styles.slotLabel}>バック (空)</span>
          )}
        </div>
      </div>

      {/* 右側: エール・ライフ・ホロパワー */}
      <div className={styles.rightZones}>
        <Zone label="エール" count={player.cheerDeck.length} />
        <Zone label="ライフ" count={player.life.length} />
        <Zone label="ホロパワー" count={player.holoPower.length} />
        <Zone label="アーカイブ" count={player.archive.length} />
      </div>
    </div>
  );
}

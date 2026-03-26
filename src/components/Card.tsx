import { CardInstance, HoloMemCard, OshiHoloMemCard, SupportCard } from '../engine/types';
import styles from '../styles/board.module.css';

interface CardProps {
  card: CardInstance;
  selected?: boolean;
  onClick?: () => void;
  small?: boolean;
}

const colorClass: Record<string, string> = {
  blue: styles.colorBlue,
  red: styles.colorRed,
  green: styles.colorGreen,
  purple: styles.colorPurple,
  white: styles.colorWhite,
  yellow: styles.colorYellow,
  colorless: styles.colorColorless,
};

const cheerColorClass: Record<string, string> = {
  blue: styles.cheerBlue,
  red: styles.cheerRed,
  green: styles.cheerGreen,
  purple: styles.cheerPurple,
  white: styles.cheerWhite,
  yellow: styles.cheerYellow,
  colorless: styles.cheerColorless,
};

export function Card({ card, selected, onClick }: CardProps) {
  if (card.faceDown) {
    return (
      <div
        className={`${styles.card} ${styles.faceDown} ${card.state === 'rest' ? styles.resting : ''}`}
        onClick={onClick}
      >
        <span style={{ textAlign: 'center', color: '#666', fontSize: '8px' }}>???</span>
      </div>
    );
  }

  const isHoloMem = card.card.type === 'holoMem';
  const isOshi = card.card.type === 'oshiHoloMem';

  return (
    <div
      className={`${styles.card} ${colorClass[card.card.color] || ''} ${selected ? styles.selected : ''} ${card.state === 'rest' ? styles.resting : ''}`}
      onClick={onClick}
      title={getCardTooltip(card)}
    >
      {isHoloMem && (
        <div className={styles.cardLevel}>{(card.card as HoloMemCard).level}</div>
      )}
      {isOshi && (
        <div className={styles.cardLevel}>推し</div>
      )}
      <div className={styles.cardName}>{card.card.name}</div>

      {isHoloMem && (() => {
        const hm = card.card as HoloMemCard;
        return (
          <>
            <div className={styles.cardStats}>
              <span className={styles.cardHp}>
                HP{hm.hp - card.damage}/{hm.hp}
              </span>
            </div>
            {hm.arts.length > 0 && (
              <div className={styles.cardArts}>
                {hm.arts.map((a, i) => (
                  <div key={i}>{a.name} {a.damage}dmg</div>
                ))}
              </div>
            )}
          </>
        );
      })()}

      {isOshi && (
        <div className={styles.cardStats}>
          <span className={styles.cardHp}>Life {(card.card as OshiHoloMemCard).life}</span>
        </div>
      )}

      {card.card.type === 'support' && (
        <div className={styles.cardArts}>
          {(card.card as SupportCard).limited ? 'LIMITED' : ''} {(card.card as SupportCard).subType}
        </div>
      )}

      {card.card.type === 'cheer' && (
        <div className={styles.cardArts}>エール</div>
      )}

      {card.attachedCheer.length > 0 && (
        <div className={styles.cheerBadges}>
          {card.attachedCheer.map((c, i) => (
            <div
              key={i}
              className={`${styles.cheerBadge} ${cheerColorClass[c.card.color] || ''}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function getCardTooltip(card: CardInstance): string {
  const c = card.card;
  const lines: string[] = [c.name, `色: ${c.color}`];

  if (c.type === 'holoMem') {
    lines.push(`Lv: ${c.level}`, `HP: ${c.hp - card.damage}/${c.hp}`);
    for (const arts of c.arts) {
      const cost = arts.cheerCost.map(r => `${r.color}x${r.count}`).join('+');
      lines.push(`アーツ: ${arts.name} [${cost}] ${arts.damage}dmg`);
    }
  }
  if (c.type === 'oshiHoloMem') {
    lines.push(`ライフ: ${c.life}`);
  }
  if (c.type === 'support') {
    lines.push(c.limited ? 'LIMITED' : '', c.effect);
  }
  if (card.attachedCheer.length > 0) {
    lines.push(`エール: ${card.attachedCheer.length}枚`);
  }
  return lines.filter(Boolean).join('\n');
}

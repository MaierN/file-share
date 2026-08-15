import { useEffect, useState, ReactNode } from "react";
import styles from "./ActionField.module.css";
import { IconType } from "react-icons/lib";

export default function ActionField({
  text,
  onAction,
  IconLegend,
  IconPassive,
  IconActive,
  disabled = false,
  className,
}: {
  text: string;
  onAction: () => void;
  IconLegend?: IconType;
  IconPassive: IconType;
  IconActive: IconType;
  disabled?: boolean;
  className?: string;
}) {
  const [animate, setAnimate] = useState(false);
  const [done, setDone] = useState(false);
  const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [timeoutId]);

  const handleClick = () => {
    if (disabled) return;

    setAnimate(true);
    setDone(true);
    onAction();

    setTimeoutId(
      setTimeout(() => {
        setDone(false);
      }, 1000)
    );
  };

  return (
    <span className={styles.field}>
      {IconLegend === undefined ? null : (
        <div className={styles.legend}>
          <IconLegend className={styles.legendIcon} />
        </div>
      )}
      <div className={`${styles.text} ${className}`}>{text}</div>
      <div>
        {done ? (
          <IconActive
            className={`${styles.icon} ${styles.iconActive} ${animate ? styles.animatedAppear : ""}`}
          />
        ) : (
          <IconPassive
            className={`${styles.icon} ${styles.iconPassive} ${
              disabled ? styles.disabled : ""
            } ${animate ? styles.animatedAppear : ""}`}
            onClick={handleClick}
          />
        )}
      </div>
    </span>
  );
}

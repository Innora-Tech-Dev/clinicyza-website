"use client";

import { useState } from "react";
import { Collapse } from "antd";
import { Minus, Plus } from "lucide-react";
import styles from "./feedback.module.css";

/**
 * FAQ accordion — items = [{ key, question, answer }].
 * Open item shows a navy "−", closed items a lavender "+".
 * One item open at a time, controlled here: antd's own `accordion` mode adds role="tablist"
 * to a list of buttons, which is invalid ARIA (Lighthouse accessibility).
 */
export default function Accordion({ items = [], defaultActiveKey, accordion = true, className = "" }) {
  const [active, setActive] = useState(() => {
    const k = defaultActiveKey ?? items[0]?.key;
    return k == null ? [] : [k];
  });
  return (
    <Collapse
      activeKey={active}
      onChange={(keys) => setActive(accordion ? keys.filter((k) => !active.includes(k)).slice(-1) : keys)}
      expandIconPlacement="end"
      bordered={false}
      className={`${styles.accordion} ${className}`}
      expandIcon={({ isActive }) => (
        <span className={`${styles.accordionIcon} ${isActive ? styles.accordionIconOpen : ""}`}>
          {isActive ? <Minus size={16} strokeWidth={2} /> : <Plus size={16} strokeWidth={2} />}
        </span>
      )}
      items={items.map((item) => ({
        key: item.key,
        label: item.question,
        children: <p className={styles.accordionAnswer}>{item.answer}</p>,
      }))}
    />
  );
}

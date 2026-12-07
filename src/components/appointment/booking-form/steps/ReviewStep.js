"use client";

import { useEffect, useState } from "react";
import { Input } from "antd";
import { applyCoupon, removeCoupon } from "@/services/patient";
import Button from "@/ui-components/buttons/Button";
import Icon from "@/ui-components/icons/Icon";
import styles from "../bookingFlow.module.css";

export const euro = (cents) => `€${(cents / 100).toFixed(2)}`;
const mmss = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** Live countdown to `until`; calls onExpire once when it reaches zero. */
function useCountdown(until, onExpire) {
  const [left, setLeft] = useState(() => (until ? new Date(until).getTime() - Date.now() : 0));
  useEffect(() => {
    if (!until) return undefined;
    let fired = false;
    const tick = () => {
      const ms = new Date(until).getTime() - Date.now();
      setLeft(ms);
      if (ms <= 0 && !fired) {
        fired = true;
        onExpire?.();
      }
    };
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [until]); // eslint-disable-line react-hooks/exhaustive-deps
  return left;
}

/**
 * Step 4 · Review & confirm (spec §3.1; Patient p.11-12). The time is held for 10 minutes with a visible
 * countdown; a coupon can be applied. Online payment isn't switched on yet (DECISIONS #53), so confirming
 * books without charging — the Revolut checkout will sit here.
 */
export default function ReviewStep({ booking, whenLabel, onBooking, onExpired, onConfirm, confirming, expired }) {
  const left = useCountdown(expired ? null : booking.holdExpiresAt, onExpired);
  const [code, setCode] = useState("");
  const [couponError, setCouponError] = useState(null);
  const [busy, setBusy] = useState(false);

  const apply = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    setCouponError(null);
    try {
      onBooking(await applyCoupon(booking.id, code));
      setCode("");
    } catch (error) {
      if (error.code === "HOLD_EXPIRED") onExpired();
      else setCouponError(error.message);
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    setBusy(true);
    try {
      onBooking(await removeCoupon(booking.id));
    } catch (error) {
      if (error.code === "HOLD_EXPIRED") onExpired();
      else setCouponError(error.message);
    } finally {
      setBusy(false);
    }
  };

  const urgent = left < 60_000;
  return (
    <div className={styles.stack}>
      {!expired && (
        <p className={`${styles.holdBar} ${urgent ? styles.holdUrgent : ""}`} role="timer" aria-live={urgent ? "assertive" : "off"}>
          <Icon name="clock" size={18} />
          <span>
            We&apos;re holding <strong>{whenLabel}</strong> for you
          </span>
          <strong className="tabular" data-testid="hold-countdown">
            {mmss(left)}
          </strong>
        </p>
      )}

      <div className={styles.card}>
        <form className={styles.couponRow} onSubmit={apply}>
          <div className={styles.couponField}>
            <label className={styles.fieldLabel} htmlFor="coupon-code">
              Coupon code
            </label>
            <Input id="coupon-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="e.g. WELCOME5" maxLength={40} status={couponError ? "error" : undefined} disabled={expired || Boolean(booking.price.coupon)} autoComplete="off" />
          </div>
          <Button type="submit" variant="soft" loading={busy} disabled={expired || !code.trim() || Boolean(booking.price.coupon)}>
            Apply
          </Button>
        </form>
        {couponError && (
          <p className={styles.errorLine} role="alert" data-testid="coupon-error">
            <Icon name="alert" size={16} /> {couponError}
          </p>
        )}
        {booking.price.coupon && (
          <p className={styles.okLine} role="status">
            <Icon name="check" size={16} /> {booking.price.coupon} applied · {euro(booking.price.discount)} off
            <button type="button" className={styles.linkButton} onClick={remove} disabled={busy || expired}>
              Remove
            </button>
          </p>
        )}

        <dl className={styles.breakdown}>
          <div>
            <dt>{booking.service.name}</dt>
            <dd className="tabular">{euro(booking.price.list)}</dd>
          </div>
          {booking.price.coupon && (
            <div>
              <dt>Coupon {booking.price.coupon}</dt>
              <dd className="tabular">−{euro(booking.price.discount)}</dd>
            </div>
          )}
          <div className={styles.breakdownTotal}>
            <dt>Total</dt>
            <dd className="tabular" data-testid="booking-total">
              {euro(booking.price.total)}
            </dd>
          </div>
        </dl>
        <p className={styles.note}>Free cancellation up to 24 h before. Moving your time once is free up to 24 h before.</p>
      </div>

      <div className={styles.paymentsOff}>
        <Icon name="info" size={20} />
        <p>
          <strong>No payment is taken right now.</strong> Online payment isn&apos;t switched on yet — confirm and your consultation is booked. You won&apos;t be charged for it.
        </p>
      </div>

      {!expired && (
        <Button size="lg" block iconLeft="lock" loading={confirming} onClick={onConfirm}>
          Confirm booking
        </Button>
      )}
    </div>
  );
}

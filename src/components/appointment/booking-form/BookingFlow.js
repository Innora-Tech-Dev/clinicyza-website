"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Modal } from "antd";
import { bookingProfile, confirmBooking, getMe, getSlots, holdSlot, logout, releaseBooking } from "@/services/patient";
import Button from "@/ui-components/buttons/Button";
import Icon from "@/ui-components/icons/Icon";
import IconTile from "@/ui-components/icons/IconTile";
import { SelectField } from "@/ui-components/inputs";
import SearchField from "@/ui-components/inputs/SearchField";
import StepIndicator from "@/ui-components/navigation/StepIndicator";
import AccountStep from "./steps/AccountStep";
import DoneStep from "./steps/DoneStep";
import HealthStep from "./steps/HealthStep";
import ReviewStep, { euro } from "./steps/ReviewStep";
import styles from "./bookingFlow.module.css";

/**
 * Booking (spec §3.1): 5 steps, for guests and signed-in patients (the patient portal's "Book" opens this).
 *   1 What you need · 2 Doctor & time (live slots in the patient's time zone) · 3 Health details (guests
 *   create their account here first) · 4 Review & confirm (slot held 10 min, coupon) · 5 Confirmation.
 * Online payment isn't switched on yet (DECISIONS #53): step 4 confirms without charging.
 * One account = one person — there is no "who is this for" step.
 */
const STEPS = ["What you need", "Doctor & time", "Health details", "Review & confirm", "Confirmation"];
const EMPTY_HEALTH = { reason: "", duration: null, files: [], allergies: [], medications: [], healthConfirmed: false, pharmacy: null };
const whenIn = (iso, timeZone) => new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone });
const URGENCY = [
  { value: "routine", title: "Routine", text: "In the next few days" },
  { value: "soon", title: "Soon", text: "Today or tomorrow" },
  { value: "urgent", title: "Urgent", text: "Next available — usually within 1 hour" },
];
const LANGUAGES = ["English", "Italiano", "Français", "Español", "Deutsch"].map((l) => ({ value: l, label: l }));
const ZONES = ["Europe/Rome", "Europe/Madrid", "Europe/Lisbon", "Europe/Paris", "Europe/Berlin", "Europe/Brussels", "Europe/Amsterdam", "Europe/Vienna", "Europe/Dublin", "Europe/London", "Atlantic/Canary"];

const noop = () => () => {};
const browserZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Rome";
const dateLabel = (date, options) => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", ...options });
const addDays = (date, n) => {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const todayIn = (timeZone) => new Date().toLocaleDateString("en-CA", { timeZone });
const PARTS = [
  { key: "morning", label: "Morning", test: (t) => t < "12:00" },
  { key: "afternoon", label: "Afternoon", test: (t) => t >= "12:00" && t < "17:00" },
  { key: "evening", label: "Evening", test: (t) => t >= "17:00" },
];

export default function BookingFlow({ initialService, services = [], countries = [] }) {
  const detectedZone = useSyncExternalStore(noop, browserZone, () => null);
  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState(services.some((s) => s.id === initialService) ? initialService : null);
  const [countryChoice, setCountryChoice] = useState(null);
  const [zoneChoice, setZoneChoice] = useState(null);
  const [query, setQuery] = useState("");
  const [urgency, setUrgency] = useState("soon");
  const [doctorMode, setDoctorMode] = useState("next");
  const [doctorId, setDoctorId] = useState(null);
  const [from, setFrom] = useState(null);
  const [day, setDay] = useState(null);
  const [slot, setSlot] = useState(null); // { start, time, doctorId }
  const [language, setLanguage] = useState("English");
  const [result, setResult] = useState({ key: null, data: null, error: null });
  const [knownDoctors, setKnownDoctors] = useState([]); // every eligible doctor, kept while one is chosen
  const [me, setMe] = useState(undefined); // undefined = checking · null = guest · user
  const [health, setHealth] = useState(EMPTY_HEALTH);
  const [healthErrors, setHealthErrors] = useState({});
  const [prefilled, setPrefilled] = useState(false);
  const [booking, setBooking] = useState(null);
  const [holding, setHolding] = useState(false);
  const [holdError, setHoldError] = useState(null);
  const [taken, setTaken] = useState(null); // { message, alternatives }
  const [expired, setExpired] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState(null);

  // Signed in already (e.g. from the patient portal)? Health details then skip the account step.
  useEffect(() => {
    let cancelled = false;
    getMe()
      .then((u) => !cancelled && setMe(u))
      .catch(() => !cancelled && setMe(null));
    return () => {
      cancelled = true;
    };
  }, []);

  const timezone = zoneChoice ?? detectedZone ?? "Europe/Rome";
  const country = countryChoice ?? countries.find((c) => c.timezone === detectedZone)?.code ?? countries[0]?.code ?? "IT";
  const countryName = countries.find((c) => c.code === country)?.name ?? country;
  const priceIn = (s) => s.prices.find((p) => p.country === country)?.amount ?? null;
  const available = services.filter((s) => priceIn(s) != null);
  const list = available.filter((s) => !query || `${s.title} ${s.description} ${s.treats.join(" ")}`.toLowerCase().includes(query.toLowerCase()));
  const service = available.find((s) => s.id === serviceId) ?? null;
  const gp = available.find((s) => s.id === "gp-video") ?? available.find((s) => s.category === "general");
  const zoneOptions = [...new Set([timezone, detectedZone, ...countries.map((c) => c.timezone), ...ZONES].filter(Boolean))].map((z) => ({ value: z, label: z.replace("_", " ") }));

  // Load free times for step 2. `loading` is derived from the request key, so no state is set synchronously here.
  const requestKey = step === 1 && service ? JSON.stringify([service.id, country, timezone, from, doctorMode === "choose" ? doctorId : null]) : null;
  useEffect(() => {
    if (!requestKey) return undefined;
    let cancelled = false;
    const doctor = doctorMode === "choose" ? doctorId ?? undefined : undefined;
    getSlots({ service: service.id, country, timezone, from: from ?? undefined, days: 7, doctor })
      .then((data) => {
        if (cancelled) return;
        setResult({ key: requestKey, data, error: null });
        if (!doctor) setKnownDoctors(data.doctors);
      })
      .catch((error) => !cancelled && setResult({ key: requestKey, data: null, error: error.message }));
    return () => {
      cancelled = true;
    };
  }, [requestKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Pre-fill allergies, medications and pharmacy from the profile once signed in (Patient p.11).
  useEffect(() => {
    if (!me || prefilled || step !== 2) return undefined;
    let cancelled = false;
    bookingProfile(country)
      .then((p) => {
        if (cancelled) return;
        setPrefilled(true);
        setHealth((h) => ({ ...h, allergies: h.allergies.length ? h.allergies : p.allergies, medications: h.medications.length ? h.medications : p.medications, pharmacy: h.pharmacy ?? p.pharmacy }));
      })
      .catch(() => !cancelled && setPrefilled(true));
    return () => {
      cancelled = true;
    };
  }, [me, prefilled, step, country]);

  const current = result.key === requestKey ? result : { data: null, error: null };
  const loading = Boolean(requestKey) && result.key !== requestKey;
  const data = current.data;
  const doctors = knownDoctors.length ? knownDoctors : data?.doctors ?? [];
  const activeDay = data?.days.find((d) => d.date === day) ?? data?.days.find((d) => d.count > 0) ?? data?.days[0];
  const grouped = useMemo(() => PARTS.map((p) => ({ ...p, slots: (activeDay?.slots ?? []).filter((s) => p.test(s.time)) })).filter((p) => p.slots.length), [activeDay]);
  const doctor = doctors.find((d) => d.id === (slot?.doctorId ?? doctorId));
  const noTimes = data && !data.days.some((d) => d.count > 0);

  const pickSlot = (s) => {
    // Several doctors can share a time; "next available" takes the first eligible one the server listed.
    const id = doctorMode === "choose" && doctorId ? doctorId : s.doctors[0];
    setSlot({ start: s.start, time: s.time, date: activeDay.date, doctorId: id });
  };
  const resetTime = () => {
    setSlot(null);
    setDay(null);
  };

  /** Step 3 → 4: check the form, then hold the time (409 → "Someone just booked …" with alternatives). */
  const hold = async (choice = slot) => {
    const errors = {};
    if (health.reason.trim().length < 5) errors.reason = "Tell the doctor a little about why you're booking";
    if (!health.healthConfirmed) errors.healthConfirmed = "Please confirm your allergies and medications";
    setHealthErrors(errors);
    if (Object.keys(errors).length) return;
    setHolding(true);
    setHoldError(null);
    try {
      const b = await holdSlot({
        service: service.id,
        country,
        timezone,
        start: choice.start,
        doctor: choice.doctorId,
        anyDoctor: doctorMode === "next",
        urgency,
        language,
        intake: { reason: health.reason.trim(), duration: health.duration ?? undefined, files: health.files.map((f) => f.id), allergies: health.allergies, medications: health.medications, healthConfirmed: health.healthConfirmed, pharmacy: health.pharmacy?.id ?? null },
      });
      setSlot({ start: b.startsAt, time: new Date(b.startsAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: timezone }), date: new Date(b.startsAt).toLocaleDateString("en-CA", { timeZone: timezone }), doctorId: b.doctor.id });
      setBooking(b);
      setExpired(false);
      setTaken(null);
      setConfirmError(null);
      setStep(3);
    } catch (error) {
      if (error.code === "SLOT_TAKEN") setTaken({ message: error.message, alternatives: error.details?.alternatives ?? [] });
      else if (error.status === 401) setMe(null);
      else setHoldError(error.message);
    } finally {
      setHolding(false);
    }
  };

  const confirm = async () => {
    setConfirming(true);
    setConfirmError(null);
    try {
      setBooking(await confirmBooking(booking.id));
      setStep(4);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      if (error.code === "HOLD_EXPIRED") setExpired(true);
      else setConfirmError(error.message);
    } finally {
      setConfirming(false);
    }
  };

  const back = () => {
    if (step === 3 && booking) {
      releaseBooking(booking.id);
      setBooking(null);
      setExpired(false);
    }
    setStep((s) => s - 1);
  };

  const signOut = async () => {
    await logout();
    setMe(null);
    setPrefilled(false);
    setHealth(EMPTY_HEALTH);
  };

  return (
    <div className={styles.layout}>
      <div className={styles.main}>
        <StepIndicator steps={STEPS} current={step} className={styles.steps} />

        {step === 0 && (
          <section aria-labelledby="step1">
            <h2 id="step1" className={styles.h2}>
              What do you need?
            </h2>
            <div className={styles.toolbarRow}>
              <SearchField id="booking-search" placeholder="Search a service or symptom" aria-label="Search services" value={query} onChange={(e) => setQuery(e.target.value)} fieldClassName={styles.search} />
              {countries.length > 1 && (
                <SelectField
                  id="booking-country"
                  aria-label="Country you're in"
                  value={country}
                  onChange={(v) => {
                    setCountryChoice(v);
                    resetTime();
                  }}
                  options={countries.map((c) => ({ value: c.code, label: c.name }))}
                  fieldClassName={styles.country}
                />
              )}
            </div>
            <div className={styles.services} role="radiogroup" aria-label="Service">
              {gp && (
                <button type="button" role="radio" aria-checked={serviceId === gp.id && !query} className={`${styles.option} ${styles.notSure} ${serviceId === gp.id ? styles.selected : ""}`} onClick={() => setServiceId(gp.id)}>
                  <IconTile name="stetho" size="sm" tone="white" />
                  <span className={styles.optionText}>
                    <strong>Not sure? Start a GP consultation</strong>
                    <small>A GP will assess you and guide you</small>
                  </span>
                </button>
              )}
              {list.map((s) => (
                <button key={s.id} type="button" role="radio" aria-checked={serviceId === s.id} className={`${styles.option} ${serviceId === s.id ? styles.selected : ""}`} onClick={() => setServiceId(s.id)}>
                  <IconTile name={s.icon} size="sm" />
                  <span className={styles.optionText}>
                    <strong>{s.title}</strong>
                    <small>{s.description}</small>
                  </span>
                  <span className={`${styles.price} tabular`}>
                    €{priceIn(s)}
                    <small>{s.minutes} min</small>
                  </span>
                </button>
              ))}
              {!available.length && <p className={styles.empty}>Online consultations aren&apos;t open in {countryName} yet.</p>}
              {available.length > 0 && !list.length && <p className={styles.empty}>No services match “{query}”. Try the GP consultation above.</p>}
            </div>

            <h3 className={styles.h3}>How soon do you need care?</h3>
            <div className={styles.urgency} role="radiogroup" aria-label="Urgency">
              {URGENCY.map((u) => (
                <button key={u.value} type="button" role="radio" aria-checked={urgency === u.value} className={`${styles.option} ${urgency === u.value ? styles.selected : ""}`} onClick={() => setUrgency(u.value)}>
                  <span className={styles.optionText}>
                    <strong>{u.title}</strong>
                    <small>{u.text}</small>
                  </span>
                </button>
              ))}
            </div>
            <p className={styles.note}>Urgency doesn&apos;t change the price. Prices are for consultations in {countryName}.</p>
          </section>
        )}

        {step === 1 && (
          <section aria-labelledby="step2">
            <h2 id="step2" className={styles.h2}>
              Doctor & time
            </h2>
            <div className={styles.urgency} role="radiogroup" aria-label="Doctor">
              <button type="button" role="radio" aria-checked={doctorMode === "next"} className={`${styles.option} ${doctorMode === "next" ? styles.selected : ""}`} onClick={() => { setDoctorMode("next"); setDoctorId(null); resetTime(); }}>
                <span className={styles.optionText}>
                  <strong>Next available doctor</strong>
                  <small>Earliest time with a doctor licensed for {countryName}</small>
                </span>
              </button>
              <button type="button" role="radio" aria-checked={doctorMode === "choose"} className={`${styles.option} ${doctorMode === "choose" ? styles.selected : ""}`} onClick={() => { setDoctorMode("choose"); resetTime(); }} disabled={doctorMode === "next" && data && !doctors.length}>
                <span className={styles.optionText}>
                  <strong>Choose a doctor</strong>
                  <small>{doctorMode === "next" && data ? (doctors.length ? `${doctors.length} doctor${doctors.length === 1 ? " offers" : "s offer"} this` : "No doctors listed yet") : "See profiles and pick one"}</small>
                </span>
              </button>
            </div>

            {doctorMode === "choose" && (
              <ul className={styles.doctorList} role="radiogroup" aria-label="Choose a doctor">
                {doctors.map((d) => (
                  <li key={d.id}>
                    <button type="button" role="radio" aria-checked={doctorId === d.id} className={`${styles.option} ${doctorId === d.id ? styles.selected : ""}`} onClick={() => { setDoctorId(d.id); resetTime(); }}>
                      <span className={styles.optionText}>
                        <strong>{d.name}</strong>
                        <small>
                          {d.specialty}
                          {d.languages?.length ? ` · ${d.languages.join(" · ")}` : ""}
                        </small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className={styles.dayHead}>
              <h3 className={styles.h3}>Day</h3>
              <div className={styles.weekNav}>
                <Button size="sm" variant="ghost" iconLeft="left" disabled={!from} onClick={() => { const earlier = addDays(from, -7); setFrom(earlier <= todayIn(timezone) ? null : earlier); resetTime(); }}>
                  Earlier
                </Button>
                <Button size="sm" variant="ghost" icon="right" disabled={!data} onClick={() => { setFrom(addDays(data.days.at(-1).date, 1)); resetTime(); }}>
                  Later
                </Button>
              </div>
            </div>

            {loading && <p className={styles.loadingLine} role="status">Finding free times…</p>}
            {current.error && (
              <p className={styles.errorLine} role="alert">
                <Icon name="alert" size={18} /> {current.error}
              </p>
            )}

            {data && (
              <>
                <div className={styles.dates} role="radiogroup" aria-label="Day">
                  {data.days.map((d, i) => {
                    const selected = activeDay?.date === d.date;
                    const isToday = !from && i === 0;
                    return (
                      <button key={d.date} type="button" role="radio" aria-checked={selected} disabled={!d.count} className={`${styles.date} ${selected ? styles.selected : ""}`} onClick={() => { setDay(d.date); setSlot(null); }}>
                        <small>{isToday ? "Today" : !from && i === 1 ? "Tomorrow" : dateLabel(d.date, { weekday: "short" })}</small>
                        <strong>{dateLabel(d.date, { day: "numeric" })}</strong>
                        <small>{d.count ? `${d.count} free` : "Full"}</small>
                      </button>
                    );
                  })}
                </div>

                {noTimes ? (
                  <div className={styles.slotsSoon}>
                    <Icon name="calendar" size={20} />
                    <p>
                      <strong>No free times this week{doctorMode === "choose" && doctor ? ` with ${doctor.name}` : ""}.</strong>{" "}
                      {data.nextFreeDate ? (
                        <>
                          The next free day is {dateLabel(data.nextFreeDate, { weekday: "long", day: "numeric", month: "long" })}.{" "}
                          <button type="button" className={styles.linkButton} onClick={() => { setFrom(data.nextFreeDate); resetTime(); }}>
                            Show that week
                          </button>
                        </>
                      ) : doctorMode === "choose" ? (
                        <>
                          Try{" "}
                          <button type="button" className={styles.linkButton} onClick={() => { setDoctorMode("next"); setDoctorId(null); resetTime(); }}>
                            the next available doctor
                          </button>
                          .
                        </>
                      ) : (
                        `We don't have doctors for this service in ${countryName} yet — please try another service or contact us.`
                      )}
                    </p>
                  </div>
                ) : (
                  <div className={styles.slotGroups}>
                    {grouped.map((g) => (
                      <div key={g.key}>
                        <p className={styles.partLabel}>{g.label}</p>
                        <div className={styles.slots} role="radiogroup" aria-label={`${g.label} times`}>
                          {g.slots.map((s) => (
                            <button key={s.start} type="button" role="radio" aria-checked={slot?.start === s.start} className={`${styles.slot} ${slot?.start === s.start ? styles.slotOn : ""} tabular`} onClick={() => pickSlot(s)}>
                              {s.time}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className={styles.zoneRow}>
                  <Icon name="globe" size={16} />
                  <span>Times shown in</span>
                  <SelectField
                    id="booking-timezone"
                    aria-label="Time zone"
                    value={timezone}
                    onChange={(v) => {
                      setZoneChoice(v);
                      resetTime();
                    }}
                    options={zoneOptions}
                    showSearch
                    fieldClassName={styles.zone}
                  />
                </div>
              </>
            )}

            <h3 className={styles.h3}>Consultation language</h3>
            <SelectField options={LANGUAGES} value={language} onChange={setLanguage} aria-label="Consultation language" className={styles.language} />
          </section>
        )}

        {step === 2 && (
          <section aria-labelledby="step3">
            <h2 id="step3" className={styles.h2}>
              {me ? `Tell ${doctor?.name ?? "the doctor"} what's going on` : "Health details"}
            </h2>
            {me === undefined && <p className={styles.loadingLine} role="status">Checking your account…</p>}
            {me === null && <AccountStep country={country} onSignedIn={(u) => setMe(u)} />}
            {me && (
              <>
                <p className={styles.signedIn}>
                  <Icon name="user" size={16} /> Booking as <strong>{me.name}</strong> ({me.email}).{" "}
                  <button type="button" className={styles.linkButton} onClick={signOut}>
                    Not you?
                  </button>
                </p>
                <HealthStep value={health} onChange={setHealth} doctorName={doctor?.name} country={country} errors={healthErrors} />
                {holdError && (
                  <p className={styles.errorLine} role="alert">
                    <Icon name="alert" size={18} /> {holdError}
                  </p>
                )}
              </>
            )}
          </section>
        )}

        {step === 3 && booking && (
          <section aria-labelledby="step4">
            <h2 id="step4" className={styles.h2}>
              Review &amp; confirm
            </h2>
            {expired ? (
              <div className={styles.slotsSoon} role="alert">
                <Icon name="clock" size={20} />
                <div>
                  <p>
                    <strong>Your 10-minute hold has run out.</strong> We released {whenIn(booking.startsAt, timezone)} so others could book it.
                  </p>
                  <div className={styles.actionsRow}>
                    <Button size="sm" loading={holding} onClick={() => hold({ start: booking.startsAt, doctorId: booking.doctor.id })}>
                      Hold this time again
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => { releaseBooking(booking.id); setBooking(null); setExpired(false); resetTime(); setStep(1); }}>
                      Choose another time
                    </Button>
                  </div>
                </div>
              </div>
            ) : null}
            <ReviewStep booking={booking} whenLabel={whenIn(booking.startsAt, timezone)} onBooking={setBooking} onExpired={() => setExpired(true)} onConfirm={confirm} confirming={confirming} expired={expired} />
            {confirmError && (
              <p className={styles.errorLine} role="alert">
                <Icon name="alert" size={18} /> {confirmError}
              </p>
            )}
          </section>
        )}

        {step === 4 && booking && <DoneStep booking={booking} firstName={me?.name?.split(" ")[0]} whenLabel={`${whenIn(booking.startsAt, timezone)} · ${timezone.replace("_", " ")}`} />}

        {step < 4 && (
          <div className={styles.nav}>
            {step > 0 && (
              <Button variant="ghost" iconLeft="left" onClick={back}>
                Back
              </Button>
            )}
            {step < 2 && (
              <Button icon="arrow" disabled={step === 0 ? !service : !slot} onClick={() => setStep((s) => s + 1)}>
                Continue
              </Button>
            )}
            {step === 2 && me && (
              <Button icon="arrow" loading={holding} onClick={() => hold()}>
                Continue to review
              </Button>
            )}
          </div>
        )}

        <Modal open={Boolean(taken)} onCancel={() => setTaken(null)} footer={null} centered title={null} width={440}>
          {taken && (
            <div className={styles.takenSheet}>
              <IconTile name="clock" size="md" />
              <h3 className={styles.h3}>{taken.message.split(".")[0]}</h3>
              {taken.alternatives.length ? (
                <>
                  <p className={styles.note}>Sorry about that. These times are still free:</p>
                  <div className={styles.slots} role="radiogroup" aria-label="Free times">
                    {taken.alternatives.map((a) => (
                      <button key={a.start} type="button" className={`${styles.slot} tabular`} onClick={() => hold({ start: a.start, doctorId: a.doctorId })} disabled={holding}>
                        {new Date(a.start).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: timezone })}
                      </button>
                    ))}
                  </div>
                  <p className={styles.note}>Your health details are saved.</p>
                </>
              ) : (
                <p className={styles.note}>There are no other free times that day. Your health details are saved.</p>
              )}
              <Button variant="secondary" block onClick={() => { setTaken(null); resetTime(); setStep(1); }}>
                See other days
              </Button>
            </div>
          )}
        </Modal>
      </div>

      <aside className={styles.summary} aria-label="Booking summary">
        <p className={styles.summaryLabel}>Your booking</p>
        {service ? (
          <>
            <p className={styles.summaryTitle}>{service.title}</p>
            <dl>
              <div>
                <dt>Duration</dt>
                <dd>{service.minutes} min video</dd>
              </div>
              <div>
                <dt>Urgency</dt>
                <dd>{URGENCY.find((u) => u.value === urgency).title}</dd>
              </div>
              {step > 0 && (
                <>
                  <div>
                    <dt>Doctor</dt>
                    <dd>{doctor?.name ?? "Next available"}</dd>
                  </div>
                  {slot && (
                    <div>
                      <dt>Time</dt>
                      <dd className="tabular">
                        {dateLabel(slot.date, { weekday: "short", day: "numeric", month: "short" })}, {slot.time}
                        <small className={styles.zoneNote}>{timezone}</small>
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt>Language</dt>
                    <dd>{language}</dd>
                  </div>
                </>
              )}
              {booking?.price.coupon && (
                <div>
                  <dt>Coupon {booking.price.coupon}</dt>
                  <dd className="tabular">−{euro(booking.price.discount)}</dd>
                </div>
              )}
              <div className={styles.total}>
                <dt>Total</dt>
                <dd className="tabular">{booking ? euro(booking.price.total) : `€${priceIn(service)}`}</dd>
              </div>
            </dl>
            <p className={styles.note}>
              <Icon name="shield" size={14} /> Free cancellation up to 24 h before. The price shown is the price for {countryName}.
            </p>
          </>
        ) : (
          <p className={styles.note}>Choose a service to see the price.</p>
        )}
      </aside>
    </div>
  );
}

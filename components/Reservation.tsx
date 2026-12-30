"use client";

import Image from "next/image";
import { FormEvent, useEffect, useState } from "react";
import { Copy, MessageCircle } from "lucide-react";
import { SITE } from "@/data/site";
import { whatsappLink } from "@/lib/order";

const TIMES = ["1:00 PM", "1:30 PM", "3:00 PM", "5:30 PM", "7:00 PM", "8:15 PM"];
const GUESTS = ["2 guests", "4 guests", "6 to 8 guests", "10 to 15 guests", "16 or more guests"];
const SEATING = ["Garden", "Indoors", "Best available table"];
const OCCASIONS = ["Casual meal", "Birthday", "Bride to be or bridal shower", "Date night or anniversary", "Business or team dinner"];
const EMPTY = { name: "", phone: "", date: "", time: "7:00 PM", guests: "4 guests", seating: "Best available table", occasion: "Casual meal", notes: "" };
type Form = typeof EMPTY;

/** Date and minutes past midnight in Sri Lanka, whatever the visitor's own time zone */
const galleNow = () => {
  const t = new Date(Date.now() + 5.5 * 3600e3).toISOString();
  return { date: t.slice(0, 10), minutes: +t.slice(11, 13) * 60 + +t.slice(14, 16) };
};
const minutesOf = (t: string) => { const [h, m] = t.split(/[: ]/).map(Number); return ((h % 12) + 12) * 60 + m; };

function check(f: Form) {
  const e: Partial<Record<keyof Form, string>> = {};
  const now = galleNow();
  if (f.name.trim().length < 2) e.name = "Please enter your name.";
  if (!/^\+?\d{9,15}$/.test(f.phone.replace(/[\s()-]/g, ""))) e.phone = "Enter a phone number we can reach, such as 071 234 5678.";
  if (!f.date) e.date = "Choose a date.";
  else if (f.date < now.date) e.date = "Choose today or a later date.";
  else if (f.date === now.date && minutesOf(f.time) <= now.minutes) e.time = "That time has passed today. Pick a later one.";
  return e;
}

export default function Reservation({ level = "h2" }: { level?: "h1" | "h2" }) {
  const H = level;
  const [f, setF] = useState<Form>(EMPTY);
  const [min, setMin] = useState("");
  const [errors, setErrors] = useState<ReturnType<typeof check>>({});
  const [pass, setPass] = useState<Form | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => { const { date } = galleNow(); setMin(date); setF((p) => ({ ...p, date })); }, []);

  const rows = (p: Form): [string, string][] => [["Name", p.name.trim()], ["Phone", p.phone.trim()], ["Date", p.date], ["Time", p.time], ["Guests", p.guests], ["Seating", p.seating], ["Occasion", p.occasion], ...(p.notes.trim() ? [["Requests", p.notes.trim()] as [string, string]] : [])];
  const message = (p: Form) => ["*HEAVENLY PIZZA GALLE: TABLE RESERVATION REQUEST*", ...rows(p).map(([k, v]) => `${k}: ${v}`), "Status: Pending, please confirm"].join("\n");
  const submit = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const e = check(f);
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) (ev.currentTarget.elements.namedItem(first) as HTMLElement)?.focus();
    else setPass(f);
  };
  const set = (k: keyof Form) => (e: { target: { value: string } }) => { setF({ ...f, [k]: e.target.value }); setErrors({ ...errors, [k]: undefined }); };
  const field = (k: keyof Form, label: string, node: (p: object) => React.ReactNode, wide = false) => (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label htmlFor={`r-${k}`} className="mb-1.5 block text-[14px] font-semibold text-white/85">{label}</label>
      {node({ id: `r-${k}`, name: k, value: f[k], onChange: set(k), className: "field", "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `e-${k}` : undefined })}
      {errors[k] && <p id={`e-${k}`} role="alert" className="mt-1.5 text-[14px] text-[#FFB38A]">{errors[k]}</p>}
    </div>
  );
  const select = (o: string[]) => (p: object) => <select {...p}>{o.map((v) => <option key={v}>{v}</option>)}</select>;

  return (
    <section id="reserve" className="relative overflow-hidden bg-charcoal py-16 text-white sm:py-24">
      <div className="wrap grid gap-10 lg:grid-cols-[.8fr_1fr] lg:gap-20">
        <div className="flex flex-col">
          <H className="text-section" data-words>Save a table under the tree</H>
          <p className="mt-4 max-w-[42ch] text-white/75" data-rise>Sit in the garden or inside. Tell us when you are coming and we will confirm your table on WhatsApp.</p>
          <div className="relative mt-8 min-h-[260px] flex-1" ><div data-mask className="absolute inset-0 overflow-hidden rounded-feature"><Image src="/images/gallery/heavenly-pizza-garden-seating.webp" alt="Garden seating under a lit tree at Heavenly Pizza, Galle" fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" /></div></div>
        </div>
        {pass ? (
          <div className="pass self-center rounded-feature bg-ivory text-charcoal" role="status" data-testid="pass">
            <div className="flex items-start justify-between gap-4 p-6 sm:p-8">
              <div><h3 className="text-[26px] leading-tight">Your booking pass</h3><p className="mt-1 text-stone">Heavenly Pizza, {SITE.address}</p></div>
              <span className="shrink-0 rounded-full bg-orange/20 px-3 py-1.5 text-[13px] font-bold text-[#7A3E05]">Pending</span>
            </div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-y-2 border-dashed border-charcoal/15 p-6 sm:p-8">
              {rows(pass).map(([k, v]) => <div key={k} className={k === "Requests" ? "col-span-2" : ""}><dt className="text-[13px] text-stone">{k}</dt><dd className="break-words font-semibold">{v}</dd></div>)}
            </dl>
            <div className="p-6 sm:p-8">
              <p className="mb-4">This table is not booked yet. Send the request, and the restaurant will confirm it.</p>
              <div className="flex flex-wrap gap-3">
                <a href={whatsappLink(message(pass))} target="_blank" rel="noopener noreferrer" className="btn-primary"><MessageCircle size={19} />Send on WhatsApp</a>
                <button type="button" className="btn-line" onClick={() => navigator.clipboard?.writeText(message(pass)).then(() => setCopied(true), () => {})}><Copy size={17} />{copied ? "Copied" : "Copy details"}</button>
              </div>
              <button type="button" onClick={() => { setPass(null); setCopied(false); }} className="mt-3 min-h-[44px] font-semibold text-burgundy">Change something</button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="grid content-start gap-4 sm:grid-cols-2" data-rise>
            {field("name", "Your name", (p) => <input {...p} autoComplete="name" maxLength={80} />)}
            {field("phone", "Phone or WhatsApp", (p) => <input {...p} type="tel" autoComplete="tel" inputMode="tel" maxLength={20} />)}
            {field("date", "Date", (p) => <input {...p} type="date" min={min} style={{ colorScheme: "dark" }} />)}
            {field("time", "Time", select(TIMES))}
            {field("guests", "Guests", select(GUESTS))}
            {field("seating", "Seating", select(SEATING))}
            {field("occasion", "Occasion", select(OCCASIONS), true)}
            {field("notes", "Special requests (optional)", (p) => <textarea {...p} rows={3} maxLength={500} className="field py-3" />, true)}
            <button type="submit" className="btn-light sm:col-span-2">Create booking pass</button>
          </form>
        )}
      </div>
    </section>
  );
}

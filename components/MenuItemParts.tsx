"use client";

import React, { useState } from "react";
import { MenuItem, MenuOption } from "@/types/menu";
import { cartLine } from "@/data/menuData";

/** Chosen option and add-ons for one menu card */
export function useMenuSelection(item: MenuItem) {
  const [option, setOption] = useState<MenuOption | undefined>(item.options?.[0]);
  const [addons, setAddons] = useState<MenuOption[]>([]);

  const toggleAddon = (addon: MenuOption) =>
    setAddons((prev) =>
      (item.addons ?? []).filter((a) =>
        a.label === addon.label ? !prev.includes(a) : prev.includes(a)
      )
    );

  return { option, setOption, addons, toggleAddon, line: cartLine(item, option, addons) };
}

export function MenuItemMedia({ item, className }: { item: MenuItem; className: string }) {
  if (item.img) {
    return <img src={item.img} alt={item.name} loading="lazy" className={className} />;
  }
  return (
    <div
      aria-hidden="true"
      className="w-full h-full flex items-center justify-center px-8 pb-6 text-center bg-[radial-gradient(circle_at_30%_20%,rgba(232,74,39,0.38),transparent_60%),radial-gradient(circle_at_80%_90%,rgba(217,119,6,0.28),transparent_55%)] bg-obsidian-900"
    >
      <span className="font-serif italic text-2xl sm:text-3xl leading-tight text-amber-100/90">
        {item.tier}
      </span>
    </div>
  );
}

const chip = (active: boolean) =>
  `min-h-[40px] px-3 py-2 rounded-xl border text-xs font-semibold transition ${
    active
      ? "bg-ember-500/20 border-ember-500 text-white"
      : "bg-white/5 border-white/10 text-stone-300 hover:border-white/30"
  }`;

export function MenuItemChoices({
  item,
  selection,
}: {
  item: MenuItem;
  selection: ReturnType<typeof useMenuSelection>;
}) {
  if (!item.options && !item.addons) return null;
  const { option, setOption, addons, toggleAddon } = selection;
  const samePrice = item.options?.every((o) => o.price === item.price);

  return (
    <div className="space-y-2 mb-3">
      {item.options && (
        <div role="group" aria-label={`Choose an option for ${item.name}`} className="flex flex-wrap gap-1.5">
          {item.options.map((o) => (
            <button
              key={o.label}
              type="button"
              aria-pressed={option?.label === o.label}
              onClick={() => setOption(o)}
              className={chip(option?.label === o.label)}
            >
              {o.label}
              {!samePrice && (
                <span className="ml-1.5 font-normal text-amber-300">{o.price.toLocaleString("en-LK")}</span>
              )}
            </button>
          ))}
        </div>
      )}
      {item.addons && (
        <div role="group" aria-label={`Extras for ${item.name}`} className="flex flex-wrap gap-1.5">
          {item.addons.map((a) => (
            <button
              key={a.label}
              type="button"
              aria-pressed={addons.includes(a)}
              onClick={() => toggleAddon(a)}
              className={chip(addons.includes(a))}
            >
              + {a.label}
              <span className="ml-1.5 font-normal text-amber-300">{a.price}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

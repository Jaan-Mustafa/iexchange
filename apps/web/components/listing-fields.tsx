"use client";

import { CATEGORIES, CONDITIONS } from "@iexchange/shared";

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-background px-3.5 text-[15px] outline-none transition-colors focus:border-brand";

export type ListingFieldsValue = {
  title: string;
  category: string;
  model: string;
  storage: string;
  color: string;
  condition: string;
  price: string;
  batteryHealth: string;
  description: string;
  area: string;
  activationLockFree: boolean;
  hasBill: boolean;
  hasWarranty: boolean;
};

export function ListingFields({
  value,
  onChange,
}: {
  value: ListingFieldsValue;
  onChange: <K extends keyof ListingFieldsValue>(
    key: K,
    next: ListingFieldsValue[K],
  ) => void;
}) {
  return (
    <>
      <section className="space-y-4 rounded-[18px] bg-surface p-5 sm:p-6">
        <h2 className="text-[17px] font-semibold">Device details</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Title</span>
            <input
              className={inputClass}
              value={value.title}
              onChange={(event) => onChange("title", event.target.value)}
              placeholder="iPhone 14 Pro 256GB Deep Purple"
              required
              minLength={5}
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Category</span>
            <select
              className={inputClass}
              value={value.category}
              onChange={(event) => onChange("category", event.target.value)}
            >
              {CATEGORIES.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Model</span>
            <input
              className={inputClass}
              value={value.model}
              onChange={(event) => onChange("model", event.target.value)}
              placeholder="iPhone 14 Pro"
              required
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Storage</span>
            <input
              className={inputClass}
              value={value.storage}
              onChange={(event) => onChange("storage", event.target.value)}
              placeholder="256GB"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Colour</span>
            <input
              className={inputClass}
              value={value.color}
              onChange={(event) => onChange("color", event.target.value)}
              placeholder="Deep Purple"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Condition</span>
            <select
              className={inputClass}
              value={value.condition}
              onChange={(event) => onChange("condition", event.target.value)}
            >
              {CONDITIONS.map((condition) => (
                <option key={condition.value} value={condition.value}>
                  {condition.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Price (₹)</span>
            <input
              className={inputClass}
              type="number"
              value={value.price}
              onChange={(event) => onChange("price", event.target.value)}
              placeholder="45000"
              required
              min={1}
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Battery health (%)</span>
            <input
              className={inputClass}
              type="number"
              value={value.batteryHealth}
              onChange={(event) =>
                onChange("batteryHealth", event.target.value)
              }
              min={0}
              max={100}
            />
          </label>
        </div>

        <label className="block space-y-1 text-sm">
          <span className="text-muted-foreground">Description</span>
          <textarea
            className="min-h-28 w-full rounded-xl border border-border bg-background p-3.5 text-[15px] outline-none transition-colors focus:border-brand"
            value={value.description}
            onChange={(event) => onChange("description", event.target.value)}
            placeholder="Condition details, accessories included, reason for selling…"
          />
        </label>
      </section>

      <section className="space-y-4 rounded-[18px] bg-surface p-5 sm:p-6">
        <h2 className="text-[17px] font-semibold">Location & trust</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Area</span>
            <input
              className={inputClass}
              value={value.area}
              onChange={(event) => onChange("area", event.target.value)}
              placeholder="Koramangala"
            />
          </label>
          <div className="flex flex-col justify-end gap-2 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={value.activationLockFree}
                onChange={(event) =>
                  onChange("activationLockFree", event.target.checked)
                }
              />
              Activation Lock is OFF
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={value.hasBill}
                onChange={(event) => onChange("hasBill", event.target.checked)}
              />
              Original bill available
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={value.hasWarranty}
                onChange={(event) =>
                  onChange("hasWarranty", event.target.checked)
                }
              />
              Under warranty
            </label>
          </div>
        </div>
      </section>
    </>
  );
}

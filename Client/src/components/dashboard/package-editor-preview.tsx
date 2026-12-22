"use client";

import { useState } from "react";
import { InfoIcon } from "@/components/ui/icons";
import type { DemoManagerPackage } from "@/lib/dashboard-demo-data";

const EDITOR_CATEGORIES = ["Wedding", "Corporate", "Family Event", "Community"];

type DraftMenuItem = {
  id: string;
  name: string;
  shortDescription: string;
  foodCategory: string;
};

type PackageEditorPreviewProps = {
  mode: "new" | "edit";
  initial?: DemoManagerPackage;
};

function toDraftItems(pkg?: DemoManagerPackage): DraftMenuItem[] {
  if (!pkg) return [];
  return pkg.menuHighlights.map((name, index) => ({
    id: `${pkg.id}-item-${index + 1}`,
    name,
    shortDescription: "Demo description placeholder",
    foodCategory: "Pending definition",
  }));
}

export function PackageEditorPreview({ mode, initial }: PackageEditorPreviewProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState(initial?.category ?? EDITOR_CATEGORIES[0]);
  const [pricePerPerson, setPricePerPerson] = useState(
    initial ? String(initial.pricePerPerson) : "",
  );
  const [minimumGuestCount, setMinimumGuestCount] = useState(
    initial ? String(initial.minimumGuestCount) : "",
  );
  const [menuItems, setMenuItems] = useState<DraftMenuItem[]>(toDraftItems(initial));

  function addMenuItem() {
    setMenuItems((items) => [
      ...items,
      {
        id: `draft-item-${Date.now()}-${items.length}`,
        name: "",
        shortDescription: "",
        foodCategory: "",
      },
    ]);
  }

  function updateMenuItem(id: string, field: keyof Omit<DraftMenuItem, "id">, value: string) {
    setMenuItems((items) =>
      items.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
  }

  function removeMenuItem(id: string) {
    setMenuItems((items) => items.filter((item) => item.id !== id));
  }

  return (
    <div className="space-y-8">
      <section className="surface-card space-y-5 p-6 sm:p-8" aria-labelledby="package-basics-title">
        <div>
          <h2 id="package-basics-title" className="font-serif text-2xl text-ink">
            Package details
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Local draft editor only. Inputs are not validated against backend rules and are
            never saved.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="pkg-name" className="field-label">
              Package name
            </label>
            <input
              id="pkg-name"
              type="text"
              className="field-input"
              placeholder="Demo package name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="pkg-description" className="field-label">
              Description
            </label>
            <textarea
              id="pkg-description"
              rows={3}
              className="field-input"
              placeholder="Demo package description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="pkg-category" className="field-label">
              Category
            </label>
            <select
              id="pkg-category"
              className="field-input"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              {EDITOR_CATEGORIES.map((cat) => (
                <option key={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pkg-image" className="field-label">
              Package image
            </label>
            <input
              id="pkg-image"
              type="text"
              className="field-input"
              placeholder="Image upload not connected"
              disabled
            />
          </div>

          <div>
            <label htmlFor="pkg-price" className="field-label">
              Fixed price per person (BDT)
            </label>
            <input
              id="pkg-price"
              type="number"
              min={0}
              className="field-input"
              placeholder="Demo amount"
              value={pricePerPerson}
              onChange={(event) => setPricePerPerson(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="pkg-min-guests" className="field-label">
              Minimum guest count
            </label>
            <input
              id="pkg-min-guests"
              type="number"
              min={0}
              className="field-input"
              placeholder="Demo guest minimum"
              value={minimumGuestCount}
              onChange={(event) => setMinimumGuestCount(event.target.value)}
            />
          </div>
        </div>

        <div className="grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-[#faf4eb] p-4">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-ink-muted">
              Manager-controlled availabilityStatus
            </p>
            <p className="mt-2 text-sm text-ink">Pending definition (no value set in demo)</p>
            <p className="field-hint mt-1">
              Allowed values, transitions, and listing effects remain PENDING.
            </p>
          </div>
          <div className="rounded-xl border border-line bg-[#faf4eb] p-4">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-ink-muted">
              Admin-controlled visibility
            </p>
            <p className="mt-2 text-sm text-ink">Read-only · Pending definition</p>
            <p className="field-hint mt-1">
              Not editable by Catering Managers. Exact values and effects remain PENDING.
            </p>
          </div>
        </div>
      </section>

      <section className="surface-card space-y-5 p-6 sm:p-8" aria-labelledby="menu-editor-title">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="menu-editor-title" className="font-serif text-2xl text-ink">
              Embedded menu item editor
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Add, edit, or remove rows locally in this browser preview. Menu items are stored
              inside the package record in production, not through a separate menu route.
            </p>
          </div>
          <button type="button" className="btn-secondary w-fit" onClick={addMenuItem}>
            Add demo menu item
          </button>
        </div>

        {menuItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line bg-[#faf4eb] p-6 text-center text-sm text-ink-muted">
            No menu items in this local draft. Use &quot;Add demo menu item&quot; to preview the row
            editor.
          </div>
        ) : (
          <ul className="space-y-4">
            {menuItems.map((item, index) => (
              <li key={item.id} className="rounded-xl border border-line bg-[#faf4eb] p-4 sm:p-5">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <p className="text-xs font-bold uppercase tracking-[0.08em] text-ink-muted">
                    Menu item {index + 1}
                  </p>
                  <button
                    type="button"
                    className="text-xs font-semibold text-[#963c31] hover:underline"
                    onClick={() => removeMenuItem(item.id)}
                  >
                    Remove row (local draft)
                  </button>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor={`${item.id}-name`} className="field-label">
                      Item name
                    </label>
                    <input
                      id={`${item.id}-name`}
                      type="text"
                      className="field-input"
                      placeholder="Demo item name"
                      value={item.name}
                      onChange={(event) => updateMenuItem(item.id, "name", event.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor={`${item.id}-desc`} className="field-label">
                      Short description
                    </label>
                    <input
                      id={`${item.id}-desc`}
                      type="text"
                      className="field-input"
                      placeholder="Demo short description"
                      value={item.shortDescription}
                      onChange={(event) =>
                        updateMenuItem(item.id, "shortDescription", event.target.value)
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor={`${item.id}-category`} className="field-label">
                      Food category
                    </label>
                    <input
                      id={`${item.id}-category`}
                      type="text"
                      className="field-input"
                      placeholder="Demo food category"
                      value={item.foodCategory}
                      onChange={(event) =>
                        updateMenuItem(item.id, "foodCategory", event.target.value)
                      }
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="surface-card space-y-4 p-6 sm:p-8" aria-labelledby="package-submit-title">
        <h2 id="package-submit-title" className="font-serif text-2xl text-ink">
          {mode === "new" ? "Create package preview" : "Update package preview"}
        </h2>
        <div className="status-note flex gap-3" role="note">
          <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <p>
            <strong>Preview only.</strong> Draft edits remain in browser memory and are lost
            on refresh. No package is created, updated, validated, or saved.
            {mode === "edit"
              ? " Price changes will apply only to future bookings once connected; existing booking snapshots remain immutable."
              : ""}
          </p>
        </div>
        <button type="button" className="btn-primary" disabled>
          {mode === "new" ? "Create package (not connected)" : "Save changes (not connected)"}
        </button>
      </section>
    </div>
  );
}

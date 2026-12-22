"use client";
import { keys, get, del } from "idb-keyval";
import { useEffect, useState } from "react";

export function DraftList({ uid }: { uid: string }) {
  const [items, list] = useState<{ id: string; name: string }[]>([]);
  const prefix = "prabu8:" + uid + ":new:";
  useEffect(() => {
    let alive = true;
    async function load() {
      const rows = [];
      for (const key of await keys()) {
        if (typeof key !== "string" || !key.startsWith(prefix)) continue;
        const draft = await get(key);
        if (draft)
          rows.push({ id: key.slice(prefix.length), name: draft.slug });
      }
      if (alive) list(rows);
    }
    load().catch(() => {});
    return () => {
      alive = false;
    };
  }, [prefix]);
  if (!items.length) return null;
  return (
    <details>
      <summary>Draf di perangkat ini ({items.length})</summary>
      {items.map((item) => (
        <div className="row" key={item.id}>
          <a href={"/editor?draft=" + item.id}>
            Lanjutkan {item.name || "tanpa judul"}
          </a>
          <button
            onClick={async () => {
              if (confirm("Hapus draf ini?")) {
                await del(prefix + item.id);
                list(items.filter((x) => x.id !== item.id));
              }
            }}
          >
            Hapus draf
          </button>
        </div>
      ))}
    </details>
  );
}

"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { account } from "@/lib/supabase";
import "./dashboard.css";

type Invite = {
  slug: string;
  id: string;
  config: { groomName: string; brideName: string };
};
type Guest = { id: string; name: string; phone: string };
type Answer = { guest_name: string; attendance: string };
const title = (i: Invite) => i.config.groomName + " & " + i.config.brideName;

export default function Dashboard() {
  const [uid, user] = useState<string | null>(null);
  const [items, list] = useState<Invite[]>([]);
  const [index, choose] = useState(0);
  const [msg, say] = useState("Memuat akun…");
  useEffect(() => {
    let alive = true;
    async function load() {
      const client = account();
      const {
        data: { user: u },
      } = await client.auth.getUser();
      if (!alive) return;
      user(u?.id || "");
      if (!u) {
        say("");
        return;
      }
      const { data, error } = await client
        .from("invitations")
        .select("id,slug,config")
        .eq("owner_id", u.id)
        .order("slug");
      if (alive) {
        list(data || []);
        say(
          error
            ? "Gagal mengambil undangan."
            : data?.length
              ? ""
              : "Belum ada undangan yang terhubung.",
        );
      }
    }
    load().catch(() => say("Gagal memuat akun. Periksa konfigurasi Supabase."));
    return () => {
      alive = false;
    };
  }, []);
  const invite = items[index];
  return (
    <main className="customer">
      <header>
        <Link href="/">
          Undangan<b>Prabu</b>
        </Link>
        {uid && (
          <button
            onClick={async () => {
              const { error } = await account().auth.signOut({
                scope: "local",
              });
              if (error) say("Gagal keluar");
              else location.replace("/dashboard");
            }}
          >
            Keluar
          </button>
        )}
      </header>
      <section>
        <small>DASHBOARD PELANGGAN</small>
        <h1>{invite ? title(invite) : "Undangan saya"}</h1>
        {uid === "" && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const email = String(
                new FormData(e.currentTarget).get("email"),
              ).trim();
              say("Mengirim…");
              const { error } = await account().auth.signInWithOtp({
                email,
                options: { emailRedirectTo: location.origin + "/dashboard" },
              });
              say(
                error
                  ? "Gagal mengirim. Coba lagi beberapa saat lagi."
                  : "Cek email dan buka tautan di browser ini untuk masuk.",
              );
            }}
          >
            <p>Masuk atau daftar dengan tautan sekali pakai.</p>
            <input
              name="email"
              required
              type="email"
              aria-label="Email"
              placeholder="Email Anda"
            />
            <button className="solid">Kirim tautan masuk</button>
          </form>
        )}
        <p role="status">{msg}</p>
        {uid && (
          <div className="tools">
            {items.length > 1 && (
              <select
                aria-label="Pilih undangan"
                value={index}
                onChange={(e) => choose(Number(e.target.value))}
              >
                {items.map((i, k) => (
                  <option key={i.slug} value={k}>
                    /{i.slug}
                  </option>
                ))}
              </select>
            )}
            {invite && (
              <>
                <Link
                  className="solid"
                  href={"/editor?edit=" + encodeURIComponent(invite.slug)}
                >
                  Edit undangan
                </Link>
                <a href={"/" + invite.slug}>Lihat undangan</a>
              </>
            )}
            <Link href="/editor">+ Buat baru</Link>
          </div>
        )}
        {invite && <Roster key={invite.slug} invite={invite} />}
      </section>
    </main>
  );
}

function Roster({ invite }: { invite: Invite }) {
  const [guests, set] = useState<Guest[]>([]);
  const [answers, respond] = useState<Answer[]>([]);
  const [msg, say] = useState("Memuat…");
  const [ready, loaded] = useState(false);
  const [busy, lock] = useState(false);
  const [edit, select] = useState<Guest>();
  const [filter, search] = useState("");
  const [revision, refresh] = useState(0);
  const { slug, id } = invite;
  useEffect(() => {
    let alive = true;
    async function load() {
      const client = account();
      const roster: Guest[] = [],
        replies: Answer[] = [];
      for (let start = 0; ; start += 500) {
        const { data, error } = await client
          .from("invitation_guests")
          .select("id,name,phone")
          .eq("slug", slug)
          .order("name")
          .order("id")
          .range(start, start + 499);
        if (error) throw error;
        roster.push(...data);
        if (data.length < 500) break;
      }
      for (let start = 0; ; start += 500) {
        const { data, error } = await client
          .from("rsvps")
          .select("guest_name,attendance")
          .eq("invitation_id", id)
          .order("created_at", { ascending: false })
          .order("id")
          .range(start, start + 499);
        if (error) throw error;
        replies.push(...data);
        if (data.length < 500) break;
      }
      if (alive) {
        set(roster);
        respond(replies);
        loaded(true);
        say("");
        lock(false);
      }
    }
    load().catch(() => {
      if (alive) {
        say("Gagal memuat data. Coba muat ulang.");
        lock(false);
      }
    });
    return () => {
      alive = false;
    };
  }, [slug, id, revision]);
  function reload() {
    lock(true);
    refresh((n) => n + 1);
  }
  async function save(form: HTMLFormElement) {
    const f = new FormData(form);
    const name = String(f.get("name")).trim(),
      phone = String(f.get("phone"))
        .replace(/[+()\s-]/g, "")
        .replace(/^0/, "62");
    if (!name || (phone && !/^[1-9]\d{7,14}$/.test(phone))) {
      say("Cek nama dan nomor WhatsApp.");
      return;
    }
    lock(true);
    const table = account().from("invitation_guests");
    const { error } = await (
      edit
        ? table.update({ name, phone }).eq("slug", slug).eq("id", edit.id)
        : table.insert({ slug, name, phone })
    )
      .select("id")
      .single();
    if (error) {
      say("Gagal menyimpan tamu.");
      lock(false);
      return;
    }
    form.reset();
    select(undefined);
    search("");
    reload();
  }
  function wa(name: string, phone = "") {
    const link =
      location.origin +
      "/" +
      slug +
      (name ? "?to=" + encodeURIComponent(name) : "");
    return (
      "https://wa.me/" +
      phone +
      "?text=" +
      encodeURIComponent(
        "Halo " +
          (name || "Bapak/Ibu") +
          ",\n\nDengan bahagia kami mengundang Anda ke pernikahan " +
          title(invite) +
          ". Silakan buka undangan dan konfirmasi kehadiran melalui tautan berikut.\n\n" +
          link +
          "\n\nTerima kasih atas doa dan restunya.",
      )
    );
  }
  return (
    <>
      <div className="tools">
        <h2>Ringkasan</h2>
        <button disabled={busy} onClick={reload}>
          Perbarui
        </button>
      </div>
      <p role="status">{msg}</p>
      {ready && (
        <>
          <div className="numbers">
            {[
              ["Tamu terdaftar", guests.length],
              ["RSVP masuk", answers.length],
              ["Hadir", answers.filter((a) => a.attendance === "hadir").length],
              [
                "Berhalangan",
                answers.filter((a) => a.attendance === "tidak_hadir").length,
              ],
            ].map(([k, n]) => (
              <article key={k}>
                {k}
                <strong>{n}</strong>
              </article>
            ))}
          </div>
          <details>
            <summary>Riwayat RSVP · setiap kiriman dihitung</summary>
            {answers.map((a, i) => (
              <p key={i}>
                {a.guest_name} ·{" "}
                {a.attendance === "hadir"
                  ? "Hadir"
                  : a.attendance === "tidak_hadir"
                    ? "Berhalangan"
                    : a.attendance}
              </p>
            ))}
          </details>
          <div className="tools">
            <h2>Daftar tamu</h2>
            <a target="_blank" rel="noreferrer" href={wa("")}>
              Bagikan via WhatsApp
            </a>
          </div>
          <form
            id="guest"
            key={edit?.id || "new"}
            onSubmit={(e) => {
              e.preventDefault();
              void save(e.currentTarget);
            }}
          >
            <input
              name="name"
              aria-label="Nama tamu"
              required
              maxLength={100}
              defaultValue={edit?.name}
              placeholder="Nama tamu"
            />
            <input
              name="phone"
              type="tel"
              aria-label="WhatsApp"
              defaultValue={edit?.phone}
              placeholder="WhatsApp (opsional)"
            />
            <button disabled={busy} className="solid">
              {edit ? "Simpan" : "Tambah tamu"}
            </button>
            {edit && (
              <button type="button" onClick={() => select(undefined)}>
                Batal
              </button>
            )}
          </form>
          <input
            type="search"
            placeholder="Cari nama atau nomor"
            value={filter}
            onChange={(e) => search(e.target.value)}
          />
          {guests.length === 0 && (
            <p>Tambahkan tamu untuk membuat tautan pribadi.</p>
          )}
          {guests
            .filter((g) =>
              (g.name + " " + g.phone)
                .toLowerCase()
                .includes(filter.toLowerCase()),
            )
            .map((g) => (
              <div className="row" key={g.id}>
                <div>
                  <b>{g.name}</b>
                  <p>{g.phone}</p>
                </div>
                <a href={wa(g.name, g.phone)} target="_blank" rel="noreferrer">
                  WhatsApp ↗
                </a>
                <button
                  disabled={busy}
                  onClick={() => {
                    select(g);
                    document
                      .querySelector("#guest")
                      ?.scrollIntoView({ block: "center" });
                  }}
                >
                  Edit
                </button>
                <button
                  disabled={busy}
                  onClick={async () => {
                    if (!confirm("Hapus " + g.name + " dari daftar tamu?"))
                      return;
                    lock(true);
                    const { error } = await account()
                      .from("invitation_guests")
                      .delete()
                      .eq("slug", slug)
                      .eq("id", g.id)
                      .select("id")
                      .single();
                    if (error) {
                      say("Gagal menghapus tamu.");
                      lock(false);
                      return;
                    }
                    if (edit?.id === g.id) select(undefined);
                    reload();
                  }}
                >
                  Hapus
                </button>
              </div>
            ))}
        </>
      )}
    </>
  );
}

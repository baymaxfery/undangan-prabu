"use client";
import { useState, useEffect } from "react";
import { account } from "@/lib/supabase";

export default function SignIn({ draft }: { draft?: string }) {
  const [busy, lock] = useState(false);
  const [message, say] = useState("");
  const [google, enable] = useState(false);
  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (url && key)
      fetch(url + "/auth/v1/settings", { headers: { apikey: key } })
        .then((r) => r.json())
        .then((s) => enable(s.external?.google === true))
        .catch(() => {});
  }, []);
  async function login(email?: string) {
    lock(true);
    say("Menghubungkan…");
    try {
      const redirectTo = location.origin + (draft ? "/editor" : "/dashboard");
      if (draft) localStorage.setItem("prabu-return", draft);
      const { error } = email
        ? await account().auth.signInWithOtp({
            email,
            options: { emailRedirectTo: redirectTo },
          })
        : await account().auth.signInWithOAuth({
            provider: "google",
            options: { redirectTo },
          });
      if (error) throw error;
      say(
        email
          ? "Cek email dan buka tautan di browser ini. Periksa folder spam jika belum masuk."
          : "Membuka Google…",
      );
    } catch {
      say(
        "Belum bisa masuk. Periksa alamat email atau coba lagi sebentar lagi.",
      );
    } finally {
      lock(false);
    }
  }
  return (
    <form
      className="prabu-login"
      onSubmit={(e) => {
        e.preventDefault();
        void login(String(new FormData(e.currentTarget).get("email")).trim());
      }}
    >
      <p>
        {draft?.startsWith("start:") ? "Masuk atau daftar untuk membuka editor dan mengunggah foto." : draft?.startsWith("edit:")
          ? "Masuk dengan akun pemilik untuk melanjutkan."
          : draft
            ? "Masuk untuk menerbitkan. Draf akan dibuka kembali di browser ini. Data rekening perlu diisi ulang."
            : "Masuk atau daftar untuk mengelola undangan."}
      </p>
      {google && (
        <button type="button" disabled={busy} onClick={() => login()}>
          Masuk dengan Google
        </button>
      )}
      <input
        name="email"
        type="email"
        required
        autoComplete="email"
        aria-label="Email"
        placeholder="Email Anda"
      />
      <button className="solid" disabled={busy}>
        Kirim tautan masuk
      </button>
      <p role="status">{message}</p>
    </form>
  );
}

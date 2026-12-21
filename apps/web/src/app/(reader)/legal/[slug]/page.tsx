"use client";

// Metadata lives in the sibling layout.tsx (this page is a client component).
// Terms copy is trilingual via useT; Privacy, Cookies and GDPR / PDPA are
// English only and live in policy-content.tsx.

import type { ReactNode } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useT } from "@/lib/i18n";
import {
  ConfirmMarker,
  COOKIES_INTRO,
  COOKIES_SECTIONS,
  GDPR_INTRO,
  GDPR_SECTIONS,
  PRIVACY_INTRO,
  PRIVACY_PUBLISHED_ON,
  PRIVACY_SECTIONS,
  type PolicySection,
} from "./policy-content";

type LegalSlug = "privacy" | "terms" | "cookies" | "gdpr";

interface LegalPageContent {
  title: string;
  kicker: ReactNode;
  intro: string;
  body: ReadonlyArray<PolicySection>;
  /** Prefix headings with 01, 02… and give each section a `#section-NN` anchor. */
  numbered?: boolean;
  /** Copy exists in English only (the version counsel reviews). */
  englishOnly?: boolean;
}

function isLegalSlug(v: string): v is LegalSlug {
  return v === "privacy" || v === "terms" || v === "cookies" || v === "gdpr";
}

export default function LegalPage() {
  const t = useT();
  const params = useParams<{ slug: string }>();
  const raw = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const slug: LegalSlug = raw && isLegalSlug(raw) ? raw : "privacy";

  // Privacy, Cookies and GDPR / PDPA were rewritten together (APCG privacy
  // brief, 21 December 2026) and share one release date; Terms keep theirs.
  const policyUpdated = (
    <>
      {t("Last updated", "Cập nhật lần cuối", "Diperbarui")} ·{" "}
      {PRIVACY_PUBLISHED_ON ?? <ConfirmMarker>publication date</ConfirmMarker>}
    </>
  );
  const englishOnlyNote = t(
    "",
    "Chính sách này hiện chỉ có bản tiếng Anh.",
    "Kebijakan ini saat ini hanya tersedia dalam bahasa Inggris."
  );

  const updated = t(
    "Last updated · 1 June 2026",
    "Cập nhật lần cuối · 01/06/2026",
    "Diperbarui · 1 Juni 2026"
  );

  const PAGES: Record<LegalSlug, LegalPageContent> = {
    privacy: {
      title: t("Privacy Policy", "Chính sách quyền riêng tư", "Kebijakan Privasi"),
      kicker: policyUpdated,
      intro: PRIVACY_INTRO,
      body: PRIVACY_SECTIONS,
      numbered: true,
      englishOnly: true,
    },
    terms: {
      title: t("Terms of Service", "Điều khoản dịch vụ", "Ketentuan Layanan"),
      kicker: updated,
      intro: t(
        "These terms set out the agreement between you and Asia Press Centre Group (APCG) when you use Opentechwire. We have kept them short and readable on purpose. Using the site means you accept them.",
        "Các điều khoản này quy định thoả thuận giữa bạn và Asia Press Centre Group (APCG) khi bạn dùng Opentechwire. Chúng tôi cố ý giữ chúng ngắn gọn và dễ đọc. Việc sử dụng trang đồng nghĩa bạn chấp nhận chúng.",
        "Ketentuan ini mengatur perjanjian antara Anda dan Asia Press Centre Group (APCG) saat memakai Opentechwire. Kami sengaja membuatnya ringkas dan mudah dibaca. Menggunakan situs berarti Anda menerimanya."
      ),
      body: [
        [
          t("Using the site", "Sử dụng trang", "Menggunakan situs"),
          t(
            "You may read, share links to, and quote our journalism with attribution. You may not republish full articles, scrape the site at scale, or train commercial models on our content without a written licence. Reasonable personal use is always fine.",
            "Bạn được đọc, chia sẻ liên kết và trích dẫn nội dung của chúng tôi kèm ghi nguồn. Bạn không được đăng lại toàn bộ bài, thu thập dữ liệu quy mô lớn, hay huấn luyện mô hình thương mại trên nội dung của chúng tôi nếu không có giấy phép bằng văn bản. Việc dùng cá nhân hợp lý luôn được chấp nhận.",
            "Anda boleh membaca, membagikan tautan, dan mengutip jurnalisme kami dengan atribusi. Anda tidak boleh menerbitkan ulang artikel penuh, menyalin situs dalam skala besar, atau melatih model komersial pada konten kami tanpa lisensi tertulis. Penggunaan pribadi yang wajar selalu boleh."
          ),
        ],
        [
          t("Your account", "Tài khoản của bạn", "Akun Anda"),
          t(
            "You are responsible for activity under your account and for keeping your sign-in secure. Tell us promptly if you suspect unauthorised access. Accounts are for individuals; team and institutional access is available separately.",
            "Bạn chịu trách nhiệm cho hoạt động dưới tài khoản của mình và giữ an toàn thông tin đăng nhập. Hãy báo ngay nếu nghi ngờ bị truy cập trái phép. Tài khoản dành cho cá nhân; truy cập theo nhóm và tổ chức có gói riêng.",
            "Anda bertanggung jawab atas aktivitas di akun Anda dan menjaga keamanan login. Beri tahu kami segera jika curiga ada akses tak sah. Akun untuk individu; akses tim dan institusi tersedia terpisah."
          ),
        ],
        [
          t("Our content", "Nội dung của chúng tôi", "Konten kami"),
          t(
            "The journalism, data visualisations, and design on Opentechwire are owned by Asia Press Centre Group (APCG) or used under licence. Trademarks and the masthead remain ours. We license selected content for syndication. Licensing requests go to the address under Changes & contact.",
            "Nội dung báo chí, đồ hoạ dữ liệu và thiết kế trên Opentechwire thuộc sở hữu của Asia Press Centre Group (APCG) hoặc dùng theo giấy phép. Thương hiệu và măng-sét vẫn thuộc về chúng tôi. Chúng tôi cấp phép một số nội dung để đăng lại. Yêu cầu cấp phép gửi tới địa chỉ ở mục Thay đổi & liên hệ.",
            "Jurnalisme, visualisasi data, dan desain di Opentechwire dimiliki Asia Press Centre Group (APCG) atau dipakai berdasarkan lisensi. Merek dagang dan masthead tetap milik kami. Kami melisensikan konten tertentu untuk sindikasi. Permintaan lisensi dikirim ke alamat di bagian Perubahan & kontak."
          ),
        ],
        [
          t("Accuracy & corrections", "Độ chính xác & đính chính", "Akurasi & koreksi"),
          t(
            "We work hard to be accurate and we correct mistakes openly. The site is provided in good faith but without warranty that it is error-free or always available. Nothing we publish is investment, legal, or professional advice.",
            "Chúng tôi nỗ lực để chính xác và đính chính sai sót một cách công khai. Trang được cung cấp với thiện chí nhưng không bảo đảm hoàn toàn không lỗi hay luôn sẵn sàng. Không nội dung nào chúng tôi đăng là tư vấn đầu tư, pháp lý hay chuyên môn.",
            "Kami berupaya akurat dan mengoreksi kesalahan secara terbuka. Situs disediakan dengan itikad baik namun tanpa jaminan bebas galat atau selalu tersedia. Tak ada yang kami terbitkan merupakan nasihat investasi, hukum, atau profesional."
          ),
        ],
        [
          t("Changes & contact", "Thay đổi & liên hệ", "Perubahan & kontak"),
          t(
            "If we change these terms materially, we will say so on this page and, for account holders, by email. Continued use after a change means acceptance. Governing law is Singapore. Questions: info@asiapresscentre.com.",
            "Nếu chúng tôi thay đổi các điều khoản này một cách đáng kể, chúng tôi sẽ thông báo trên trang này và, với chủ tài khoản, qua email. Tiếp tục sử dụng sau thay đổi nghĩa là chấp nhận. Luật điều chỉnh là Singapore. Câu hỏi: info@asiapresscentre.com.",
            "Jika kami mengubah ketentuan ini secara material, kami akan menyampaikannya di halaman ini dan, bagi pemilik akun, lewat email. Penggunaan berlanjut setelah perubahan berarti penerimaan. Hukum yang berlaku adalah Singapura. Pertanyaan: info@asiapresscentre.com."
          ),
        ],
      ],
    },
    cookies: {
      title: t("Cookie Policy", "Chính sách cookie", "Kebijakan Cookie"),
      kicker: policyUpdated,
      intro: COOKIES_INTRO,
      body: COOKIES_SECTIONS,
      englishOnly: true,
    },
    gdpr: {
      title: t("GDPR & PDPA", "GDPR & PDPA", "GDPR & PDPA"),
      kicker: policyUpdated,
      intro: GDPR_INTRO,
      body: GDPR_SECTIONS,
      englishOnly: true,
    },
  };

  const page = PAGES[slug];

  const navItems: ReadonlyArray<readonly [LegalSlug, string]> = [
    ["privacy", t("Privacy", "Quyền riêng tư", "Privasi")],
    ["terms", t("Terms", "Điều khoản", "Ketentuan")],
    ["cookies", t("Cookies", "Cookie", "Cookie")],
    ["gdpr", t("GDPR / PDPA", "GDPR / PDPA", "GDPR / PDPA")],
  ];

  return (
    <div className="container" style={{ paddingTop: 24, paddingBottom: 48 }}>
      <div className="r-sidebar" style={{ display: "grid", gap: 48 }}>
        <nav style={{ position: "sticky", top: 160, alignSelf: "flex-start" }}>
          <div
            className="upper text-mute"
            style={{
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: ".14em",
              marginBottom: 12,
              textTransform: "uppercase",
            }}
          >
            {t("Legal", "Pháp lý", "Legal")}
          </div>
          {navItems.map(([k, label]) => (
            <Link
              key={k}
              href={`/legal/${k}`}
              aria-current={slug === k ? "page" : undefined}
              style={{
                display: "block",
                width: "100%",
                textAlign: "left",
                padding: "8px 10px",
                background: slug === k ? "var(--surface-2)" : "transparent",
                borderRadius: 4,
                fontSize: 13,
                color: slug === k ? "var(--ink)" : "var(--muted)",
                fontWeight: slug === k ? 600 : 400,
                borderLeft:
                  slug === k ? "2px solid var(--accent)" : "2px solid transparent",
                textDecoration: "none",
              }}
            >
              {label}
            </Link>
          ))}
          <div
            style={{
              marginTop: 24,
              padding: 14,
              background: "var(--surface)",
              border: "1px solid var(--hair)",
              borderRadius: 6,
            }}
          >
            <div className="text-mute" style={{ fontSize: 12, lineHeight: 1.5 }}>
              {t(
                "Questions about your data?",
                "Câu hỏi về dữ liệu của bạn?",
                "Pertanyaan soal data Anda?"
              )}
            </div>
            <a
              href="mailto:info@asiapresscentre.com"
              className="linkish mono"
              style={{
                fontSize: 12,
                color: "var(--accent)",
                display: "inline-block",
                marginTop: 6,
              }}
            >
              info@asiapresscentre.com
            </a>
          </div>
        </nav>

        <article style={{ maxWidth: 720, minWidth: 0 }}>
          <div className="kicker" style={{ marginBottom: 8 }}>
            {page.kicker}
          </div>
          <h1
            className="serif"
            style={{
              margin: "0 0 20px",
              fontSize: "clamp(30px, 8vw, 48px)",
              fontWeight: 650,
              letterSpacing: "-0.025em",
              lineHeight: 1.05,
            }}
          >
            {page.title}
          </h1>
          <p
            className="serif"
            style={{
              margin: "0 0 36px",
              fontSize: 19,
              lineHeight: 1.6,
              color: "var(--ink-2)",
            }}
          >
            {page.intro}
          </p>
          {page.englishOnly && englishOnlyNote ? (
            <p className="text-mute" style={{ margin: "-20px 0 32px", fontSize: 14 }}>
              {englishOnlyNote}
            </p>
          ) : null}
          <div style={{ fontFamily: "var(--font-serif)" }}>
            {page.body.map(([h, text], i) => {
              const num = String(i + 1).padStart(2, "0");
              const bodyStyle = { margin: 0, fontSize: 17, lineHeight: 1.65, color: "var(--ink-2)" };
              return (
                <section
                  key={h}
                  id={page.numbered ? `section-${num}` : undefined}
                  style={{ marginBottom: 32, scrollMarginTop: 160 }}
                >
                  <h2
                    style={{
                      margin: "0 0 8px",
                      fontSize: 22,
                      fontWeight: 600,
                      letterSpacing: "-0.01em",
                      color: "var(--ink)",
                    }}
                  >
                    {page.numbered ? (
                      <span
                        className="mono"
                        style={{ marginRight: 12, fontSize: 14, fontWeight: 600, color: "var(--accent)" }}
                      >
                        {num}
                      </span>
                    ) : null}
                    {h}
                  </h2>
                  {typeof text === "string" ? <p style={bodyStyle}>{text}</p> : <div style={bodyStyle}>{text}</div>}
                </section>
              );
            })}
          </div>
          <div
            className="text-mute mono"
            style={{
              marginTop: 24,
              paddingTop: 20,
              borderTop: "1px solid var(--hair)",
            }}
          >
            <span style={{ fontSize: 11 }}>
              {t(
                "Asia Press Centre Group (APCG) · Singapore",
                "Asia Press Centre Group (APCG) · Singapore",
                "Asia Press Centre Group (APCG) · Singapura"
              )}
            </span>
          </div>
        </article>
      </div>
    </div>
  );
}

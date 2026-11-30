"use client";

import { Icon } from "@/components/icons";
import { useT } from "@/lib/i18n";

// TODO: metadata — add generateMetadata() once marketing pages get SEO pass.

const EMAIL = "info@asiapresscentre.com";

export default function ContactPage() {
  const t = useT();

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 72, maxWidth: 920 }}>
      <header style={{ textAlign: "center", padding: "24px 0 0" }}>
        <div className="kicker" style={{ marginBottom: 10 }}>
          {t("Contact", "Liên hệ", "Kontak")}
        </div>
        <h1
          className="serif"
          style={{
            fontSize: "clamp(34px, 8vw, 54px)",
            fontWeight: 650,
            letterSpacing: "-0.03em",
            lineHeight: 1.05,
            maxWidth: 720,
            textWrap: "balance",
            margin: "0 auto 40px",
          }}
        >
          {t(
            "We'd like to hear from you",
            "Chúng tôi muốn nghe từ bạn",
            "Kami ingin mendengar dari Anda"
          )}
        </h1>
      </header>

      <a
        href={`mailto:${EMAIL}`}
        className="card-hover"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
          padding: 26,
          background: "var(--surface)",
          border: "1px solid var(--hair)",
          borderRadius: 10,
          textDecoration: "none",
          color: "var(--ink)",
        }}
      >
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 8,
            background: "color-mix(in oklab, var(--brand-navy) 12%, transparent)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name="mail" size={20} color="var(--brand-navy)" stroke={2} />
        </div>
        <div
          className="upper"
          style={{
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: ".12em",
            color: "var(--muted)",
          }}
        >
          {t(
            "Editorial, press & partnerships",
            "Biên tập, báo chí & hợp tác",
            "Editorial, pers & kemitraan"
          )}
        </div>
        <p
          style={{
            margin: 0,
            fontSize: 14,
            lineHeight: 1.55,
            color: "var(--ink-2)",
          }}
        >
          {t(
            "Editorial questions, corrections, story tips, press releases, advertising and partnerships all go to one inbox. Put the topic in the subject line.",
            "Câu hỏi biên tập, đính chính, mật báo, thông cáo báo chí, quảng cáo và hợp tác đều gửi về một hộp thư. Ghi chủ đề ở dòng tiêu đề.",
            "Pertanyaan editorial, koreksi, tip berita, siaran pers, iklan, dan kemitraan dikirim ke satu kotak masuk. Cantumkan topik di baris subjek."
          )}
        </p>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            paddingTop: 14,
            borderTop: "1px solid var(--hair)",
          }}
        >
          <Icon name="mail" size={14} color="var(--accent-ink)" />
          <span
            className="mono"
            style={{ fontSize: 12.5, fontWeight: 600, color: "var(--accent-ink)" }}
          >
            {EMAIL}
          </span>
        </div>
      </a>

      {/* Publisher · Response time */}
      <div
        style={{
          marginTop: 36,
          padding: "28px 32px",
          background: "var(--surface-2)",
          borderRadius: 10,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
          gap: 32,
        }}
      >
        <div>
          <div
            className="upper"
            style={{
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: ".14em",
              color: "var(--muted)",
              marginBottom: 8,
            }}
          >
            {t("Publisher", "Nhà xuất bản", "Penerbit")}
          </div>
          <div
            className="serif"
            style={{ fontSize: 17, fontWeight: 600, lineHeight: 1.5, color: "var(--ink)" }}
          >
            Asia Press Centre Group (APCG)
          </div>
          <div className="text-mute" style={{ fontSize: 13, marginTop: 4 }}>
            {t(
              "Bugis Cube · Singapore 188735",
              "Bugis Cube · Singapore 188735",
              "Bugis Cube · Singapura 188735"
            )}
          </div>
        </div>
        <div>
          <div
            className="upper"
            style={{
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: ".14em",
              color: "var(--muted)",
              marginBottom: 8,
            }}
          >
            {t("Response time", "Thời gian phản hồi", "Waktu respons")}
          </div>
          <div style={{ fontSize: 14, lineHeight: 1.6, color: "var(--ink-2)" }}>
            {t(
              "We aim to reply to every message within one business day. Sensitive tips are read first.",
              "Chúng tôi cố gắng trả lời mọi tin nhắn trong một ngày làm việc. Tin nhạy cảm được đọc trước.",
              "Kami berupaya membalas tiap pesan dalam satu hari kerja. Tip sensitif dibaca lebih dulu."
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { Fragment, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";

/*
 * Privacy Policy, Cookie Policy and GDPR / PDPA copy for /legal/[slug]
 * (APCG privacy pages tech brief, 21 December 2026). English only: the
 * English text is the one counsel reviews. Same 12 privacy sections as
 * World Archi Design.
 *
 * Facts below were checked against the code and the hosting accounts on
 * 21 December 2026:
 *   - GA4 (G-5H175FPLGR) loads through AnalyticsGate, which switches off
 *     Google signals and ad personalisation before gtag.js runs.
 *   - Cookies: Better-Auth sets __Secure-better-auth.session_token (7 days,
 *     src/lib/auth.ts) and, when "Remember me" is unticked, dont_remember.
 *     otw-read-count is the guest read meter (90 days, src/lib/paywall.ts).
 *     Theme, language, view de-duplication, nudge dismissal and the analytics
 *     human check live in browser storage. The cookie banner is not mounted.
 *   - Sign-in: email and password only (Google / GitHub buttons are off via
 *     NEXT_PUBLIC_GOOGLE_ENABLED / NEXT_PUBLIC_GITHUB_ENABLED). If either is
 *     turned on, add it to sections 02 and 05.
 *   - Hosting: Vercel functions in sin1 (vercel.json); reader database on
 *     Neon, AWS ap-southeast-1; web-vitals rows on Supabase, ap-southeast-2.
 *   - No data export in account settings; deletion is (settings-tab.tsx).
 * Update the copy and the date whenever one of these changes.
 *
 * Do not publish until every value below is filled in and counsel has cleared
 * section 04. While a value is null the pages show a visible [CONFIRM] marker.
 */
export const PRIVACY_PUBLISHED_ON: string | null = null; // e.g. "21 December 2026"
const MIN_AGE: number | null = null; // youngest age the site knowingly collects data from
const ENQUIRY_RETENTION: string | null = null; // e.g. "two years"
const DPO_NAME_OR_TITLE: string | null = null; // a name or a job title, e.g. "Data Protection Officer"
const COUNSEL_CLEARED_LEGAL_BASIS = false; // Privacy 04 and GDPR "Our legal basis"
/** Whether awards or OTW Studio enquiries are passed to Asia Awards
 *  Organization or another partner, and why. Replace with the final sentence,
 *  or with "" if nothing is passed on. */
const PARTNER_SENTENCE: ReactNode = null;

const SITE = "Opentechwire";
const EMAIL = "info@asiapresscentre.com";
const ENTITY = "Asia Press Centre Pte. Ltd.";
const ADDRESS = "470 North Bridge Road, #05-12, Bugis Cube, Singapore 188735";
/** GA4 property behind the `_ga_<id>` cookie (layout.tsx). */
const GA_COOKIE = "_ga_5H175FPLGR";

export type PolicySection = readonly [heading: string, body: ReactNode];

/** Visible placeholder for a fact that still needs sign-off before the policy
 *  is published. Rendered as `[CONFIRM: …]` so it cannot be missed on the page
 *  and is easy to grep for in code. */
export function ConfirmMarker({ children }: { children: ReactNode }) {
  return (
    <mark
      style={{
        background: "color-mix(in oklab, var(--accent) 14%, transparent)",
        color: "var(--accent-ink, var(--accent))",
        padding: "0 4px",
        borderRadius: 2,
        fontFamily: "var(--font-sans)",
        fontSize: "0.82em",
        fontWeight: 600,
        letterSpacing: "normal",
        textTransform: "none",
      }}
    >
      [CONFIRM: {children}]
    </mark>
  );
}
const Confirm = ConfirmMarker;

const link: CSSProperties = { color: "inherit", textDecoration: "underline", textUnderlineOffset: 2 };
/** Lets long cookie names wrap after "-" and "." instead of mid-word. */
function breakable(name: string): ReactNode {
  return name.split(/(?<=[-.])/).map((part, i) => (
    <Fragment key={i}>
      {i > 0 ? <wbr /> : null}
      {part}
    </Fragment>
  ));
}

const list: CSSProperties = { margin: 0, paddingLeft: 20, listStyle: "disc", display: "grid", gap: 12 };
const para: CSSProperties = { margin: "16px 0 0" };
const strong: CSSProperties = { fontWeight: 600, color: "var(--ink)" };

function Mail() {
  return (
    <a href={`mailto:${EMAIL}`} style={link}>
      {EMAIL}
    </a>
  );
}

function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} style={link} target="_blank" rel="noopener">
      {children}
    </a>
  );
}

const COOKIES: ReadonlyArray<readonly [name: string, kind: string, purpose: string, lifetime: string]> = [
  ["__Secure-better-auth.session_token", "Cookie, set by us", "Keeps you signed in.", "7 days, extended while you keep using the site"],
  ["__Secure-better-auth.dont_remember", "Cookie, set by us", "Signs you out when you close the browser, if you did not tick \u201cRemember me\u201d.", "Until you close the browser"],
  ["_ga, " + GA_COOKIE, "Cookies, set by Google Analytics", "Tell visits apart so we can count readers.", "2 years"],
  ["otw-read-count", "Cookie, set by us", "Counts the stories you read on this device each month without signing in, which we use to decide when to invite you to sign in. It holds story IDs only.", "90 days"],
  ["otw-theme", "Browser storage, set by us", "Remembers whether you chose light or dark mode.", "Until you clear it"],
  ["otw-lang", "Browser storage, set by us", "Remembers the language you chose for menus and labels.", "Until you clear it"],
  ["otw-viewed", "Browser storage, set by us", "Stops a story being counted twice on the same device in one day. It holds story IDs only.", "Until you clear it"],
  ["otw-nudge-dismissed", "Browser storage, set by us", "Remembers that you closed the sign-in invitation.", "Until you clear it"],
  ["ba-human", "Browser storage, set by us", "Notes that this visit passed our check for automated traffic, so analytics can start.", "Until you close the tab"],
];

function CookieTable() {
  const cell: CSSProperties = {
    borderBottom: "1px solid var(--hair)",
    padding: "10px 16px 10px 0",
    verticalAlign: "top",
    textAlign: "left",
  };
  return (
    <div style={{ marginTop: 16, overflowX: "auto" }}>
      <table
        style={{
          width: "100%",
          minWidth: 560,
          borderCollapse: "collapse",
          fontFamily: "var(--font-sans)",
          fontSize: 13.5,
          lineHeight: 1.5,
        }}
      >
        <thead>
          <tr
            className="upper text-mute"
            style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: ".12em", textTransform: "uppercase" }}
          >
            <th style={{ ...cell, width: "30%" }}>Name</th>
            <th style={cell}>Type</th>
            <th style={cell}>What it does</th>
            <th style={cell}>How long</th>
          </tr>
        </thead>
        <tbody>
          {COOKIES.map(([name, kind, purpose, lifetime]) => (
            <tr key={name}>
              <td className="mono" style={{ ...cell, overflowWrap: "anywhere", color: "var(--ink)", fontSize: 12.5 }}>
                {breakable(name)}
              </td>
              <td style={cell}>{kind}</td>
              <td style={cell}>{purpose}</td>
              <td style={cell}>{lifetime}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CounselNote({ children }: { children: ReactNode }) {
  return COUNSEL_CLEARED_LEGAL_BASIS ? null : (
    <>
      {" "}
      <Confirm>{children}</Confirm>
    </>
  );
}

const dpo = DPO_NAME_OR_TITLE ?? <Confirm>name or title</Confirm>;

export const PRIVACY_INTRO = `What personal data ${SITE} collects, why we collect it, and the choices you have.`;

export const PRIVACY_SECTIONS: ReadonlyArray<PolicySection> = [
  [
    "General",
    <p key="general" style={{ margin: 0 }}>
      {SITE} is published by {ENTITY} (&ldquo;we&rdquo;, &ldquo;us&rdquo;), {ADDRESS}. This policy explains what
      personal data we collect when you use our website, opentechwire.com, how we use it and what choices you have. We
      handle personal data in line with Singapore&rsquo;s Personal Data Protection Act 2012 (PDPA). &ldquo;Personal
      data&rdquo; means data about a person who can be identified from it, and &ldquo;processing&rdquo; means
      collecting, using, storing or disclosing it.
    </p>,
  ],
  [
    "Types of personal data",
    <>
      <ul style={list}>
        <li>
          <strong style={strong}>Account details:</strong> your name, email address and password (we store the
          password only as a salted hash). Your account also holds the stories you save, the sections you follow, the
          newsletters you subscribe to and your reading history, which lists the stories you open while signed in.
        </li>
        <li>
          <strong style={strong}>Newsletters and emails to us:</strong> your email address when you sign up for a
          newsletter, with a note of which sign-up form you used, and your name, company, job title and anything else
          you include when you email us about advertising, partnerships, press releases, OTW Studio or awards.
        </li>
        <li>
          <strong style={strong}>Technical and usage data:</strong> your IP address, browser and device details and
          the pages you view, collected in our server logs and through Google Analytics 4, which we run with Google
          signals and advertising personalisation switched off. When you are signed in, we also store your IP address
          and browser details with your sign-in session, to help keep your account secure. A first-party cookie,
          otw-read-count, counts the stories you read on this device each month without signing in, so that we can
          invite you to sign in after a set number of free stories; it holds story IDs only and lasts 90 days.
        </li>
      </ul>
      <p style={para}>
        We also count how often each story is read and which words are typed into our search box, without linking
        either to you.
      </p>
      <p style={para}>We do not ask for payment card details on this site.</p>
      <p style={para}>
        {SITE} is written for adults. We do not knowingly collect personal data from children under{" "}
        {MIN_AGE ?? <Confirm>age</Confirm>}. If you think a child has sent us personal data, email us and we will
        delete it.
      </p>
    </>,
  ],
  [
    "Purposes of data processing",
    <p key="purposes" style={{ margin: 0 }}>
      We use personal data to keep you signed in and keep your saved stories, follows and reading history in your
      account, decide when to invite you to sign in, send the newsletters you ask for, answer advertising, partnership,
      press-release, OTW Studio and awards emails, understand which stories readers value through Google Analytics 4,
      keep the site secure (including blocking automated sign-ups) and meet our legal duties. We use your data only for these purposes, or for others we tell you about
      and, where needed, ask your consent for.
    </p>,
  ],
  [
    "Legal basis for the data processing operations",
    <p key="legal-basis" style={{ margin: 0 }}>
      We collect, use and disclose personal data with your consent, including where you give us data for a purpose
      you would reasonably expect, such as creating an account or signing up for a newsletter. We also do so where the
      PDPA allows it without consent, for example to keep the site secure, and where the law requires it. You can
      withdraw your consent at any time (see 09 and 10).
      <CounselNote>counsel to clear the legal basis wording, and that it matches the GDPR / PDPA page</CounselNote>
    </p>,
  ],
  [
    "Disclosure of personal data to third parties",
    <>
      <p style={{ margin: 0 }}>
        We share personal data only with service providers who help run the site and our newsletters, under contract;
        where the law requires it or a court orders it; to protect our rights, our readers or the site; with your
        consent; and if our business is sold or reorganised.
      </p>
      <p style={para}>
        Our main service providers are Vercel (website hosting), Neon (database), Cloudflare (image delivery), Resend
        (account emails, such as email confirmations and password resets), Google (Google Analytics 4) and Supabase
        (anonymous page-speed measurements).
      </p>
      {PARTNER_SENTENCE === "" ? null : (
        <p style={para}>
          {PARTNER_SENTENCE ?? (
            <Confirm>
              if awards or OTW Studio enquiries are passed to Asia Awards Organization or another partner, say so here
              and name the purpose
            </Confirm>
          )}
        </p>
      )}
      <p style={para}>
        We do not sell your personal data, and advertisers and sponsors do not receive it from us unless you agree.
      </p>
    </>,
  ],
  [
    "Transmission abroad",
    <p key="abroad" style={{ margin: 0 }}>
      Our website runs on Vercel servers in Singapore, and our database is hosted by Neon in Singapore. Some providers
      process data elsewhere: Google (Google Analytics 4) and Resend may process data in the United States; Vercel and Cloudflare deliver pages and images through global networks that may handle your request in
      the location nearest to you; and Supabase stores our anonymous page-speed measurements in Australia. When data
      leaves Singapore, we take steps to make sure it receives protection comparable to what the PDPA requires, such as
      contractual data protection commitments from our providers.
    </p>,
  ],
  [
    "Storage period",
    <>
      <p style={{ margin: 0 }}>
        Server logs are kept for no more than 30 days. Google Analytics keeps usage data for no more than 14 months.
        Newsletter details are kept until you unsubscribe; after that we keep only a record of your email address, so
        that we do not email you again. Account details are kept while your account is open. When you delete your
        account, we delete your account details, saved stories, follows and reading history straight away, and they
        drop out of our database backups within 7 days; newsletter subscriptions stay active until you unsubscribe.
        Enquiries and submissions are kept for {ENQUIRY_RETENTION ?? <Confirm>period</Confirm>}. We delete or
        anonymise personal data when we no longer need it for its purpose or for legal reasons.
      </p>
      <p style={para}>
        We protect personal data with encryption in transit (HTTPS), passwords stored only as salted hashes, email
        confirmation for new accounts, checks that block automated sign-ups, and access to our systems restricted to
        the people and providers who need it. If a data breach is likely to cause significant harm or is of a
        significant scale, we notify the Personal Data Protection Commission and the people affected, as the law
        requires.
      </p>
    </>,
  ],
  [
    "Online offers",
    <>
      <p style={{ margin: 0 }}>
        You can read the site without an account. If you log in, we keep the account details described in 02.
      </p>
      <p style={para}>
        We use cookies and similar browser storage to keep the site working, keep you signed in, remember your
        preferences and measure readership through Google Analytics 4, a service from Google. It records which pages
        are viewed and how visitors reach the site, and Google acts as our service provider for this. Analytics starts
        only once a visit shows signs of a real reader, such as a scroll or a click, which keeps automated traffic out
        of our figures. We do not use advertising cookies.
      </p>
      <CookieTable />
      <p style={para}>
        We also measure how quickly our pages load on a sample of visits. These measurements record only the page
        address and timing figures, with no cookie or identifier.
      </p>
      <p style={para}>
        We use Google Search Console to see how
        our pages perform in Google Search; it works from Google&rsquo;s own search data and sets no cookie on your
        device. We post links to our stories on our own social media accounts; if you follow a link from there, that
        platform&rsquo;s policy applies to what it collects. Our pages carry no social media tracking pixels.
      </p>
      <p style={para}>
        You can block or delete cookies in your browser settings, but some features, such as staying signed in, may
        stop working. To stop Google Analytics on every website you visit, use Google&rsquo;s{" "}
        <External href="https://tools.google.com/dlpage/gaoptout">opt-out browser add-on</External>. Our{" "}
        <Link href="/legal/cookies" style={link}>
          Cookie Policy
        </Link>{" "}
        gives a short summary.
      </p>
    </>,
  ],
  [
    "Your rights",
    <>
      <p style={{ margin: 0 }}>
        You can ask for a copy of the personal data we hold about you, ask us to correct it, withdraw your consent to
        our using it, and ask us to delete it where we no longer need it. If you have an account, you can do much of
        this yourself in{" "}
        <Link href="/account/settings" style={link}>
          account settings
        </Link>
        : change your email address or password, manage your newsletters, clear your reading history and delete your
        account.
      </p>
      <p style={para}>
        For anything else, email <Mail /> with the subject &ldquo;Data request&rdquo;. We may ask you to confirm your
        identity first. If you are unhappy with our reply, you can contact Singapore&rsquo;s Personal Data Protection
        Commission at <External href="https://www.pdpc.gov.sg">pdpc.gov.sg</External>.
      </p>
    </>,
  ],
  [
    "Opting out and objection",
    <p key="opting-out" style={{ margin: 0 }}>
      Every marketing email includes a way to unsubscribe, and we stop sending to you within 10 business days of your
      request. If you have an account, you can also unsubscribe in account settings. You can withdraw consent to other
      uses of your data by emailing us as described in 09.
    </p>,
  ],
  [
    "Contact",
    <p key="contact" style={{ margin: 0 }}>
      For questions about this policy, contact our Data Protection Officer: {dpo}, <Mail />, {ENTITY}, {ADDRESS}.
    </p>,
  ],
  ["Changes to this policy", "We update this page when our practices change and show the date at the top."],
];

export const COOKIES_INTRO = `Cookies are small files a website stores in your browser. ${SITE} uses as few as it needs, and no advertising cookies.`;

export const COOKIES_SECTIONS: ReadonlyArray<PolicySection> = [
  [
    "Essential cookies and storage",
    "A sign-in cookie keeps you signed in, and a reading-count cookie (otw-read-count, 90 days) counts the stories you read without signing in, so we know when to invite you to sign in. Your browser\u2019s local storage remembers your light or dark setting and language. The site cannot work properly without them. They contain no advertising identifiers.",
  ],
  [
    "Analytics cookies",
    `We use Google Analytics 4 to count visits and understand, in aggregate, which stories readers value. It sets the _ga and ${GA_COOKIE} cookies, which last two years. Google acts as our service provider, and we have switched off Google signals and advertising personalisation. Analytics starts only once a visit shows signs of a real reader, such as a scroll or a click.`,
  ],
  [
    "What we don\u2019t set",
    "No advertising cookies. No cross-site pixels from social networks.",
  ],
  [
    "Managing cookies",
    <p key="managing" style={{ margin: 0 }}>
      You can block or delete cookies in your browser settings; blocking analytics cookies costs you no feature of the
      site. To stop Google Analytics on every website you visit, use Google&rsquo;s{" "}
      <External href="https://tools.google.com/dlpage/gaoptout">opt-out browser add-on</External>. Section 08 of our{" "}
      <Link href="/legal/privacy#section-08" style={link}>
        Privacy Policy
      </Link>{" "}
      lists every cookie, what it does and how long it lasts.
    </p>,
  ],
];

export const GDPR_INTRO =
  "Whether you read us from Europe under the GDPR or from Singapore under the PDPA, the same principle holds: your data is yours. This page sets out the rights those laws give you and how to use them.";

export const GDPR_SECTIONS: ReadonlyArray<PolicySection> = [
  [
    "The rights you hold",
    "Depending on where you live, you can ask to see the personal data we hold about you, correct it, delete it, restrict or object to how we use it, and receive it in a portable format. You can withdraw your consent at any time; this does not affect what we did before you withdrew it.",
  ],
  [
    "Our legal basis",
    <p key="legal-basis" style={{ margin: 0 }}>
      Under the PDPA, we collect, use and disclose personal data with your consent, including where you give us data
      for a purpose you would reasonably expect, such as creating an account or signing up for a newsletter, and
      without consent where the PDPA allows it, for example to keep the site secure. Where the GDPR applies, we rely on
      our contract with you to run your account, on your consent for newsletters, on our legitimate interests to keep
      the site secure and to measure readership in aggregate, and on legal obligations where the law requires it.
      <CounselNote>
        counsel to clear the legal basis wording, including analytics cookies for readers in the EU
      </CounselNote>
    </p>,
  ],
  [
    "Cross-border data",
    <p key="cross-border" style={{ margin: 0 }}>
      Our website runs in Singapore and our database is in Singapore. Some providers, including Google and Resend, may
      process data in the United States, and our anonymous page-speed measurements are stored in Australia; section 06
      of our{" "}
      <Link href="/legal/privacy#section-06" style={link}>
        Privacy Policy
      </Link>{" "}
      lists them. When personal data leaves Singapore, we rely on our providers&rsquo; contractual data protection
      terms, which include the European Commission&rsquo;s standard contractual clauses where data from the EU is
      involved.
    </p>,
  ],
  [
    "Making a request",
    <p key="request" style={{ margin: 0 }}>
      Email <Mail /> with the subject &ldquo;Data request&rdquo;, or delete your account yourself in account settings.
      Requests are handled within the period set by the applicable data protection law. A reasonable request carries
      no fee, and we verify your identity before releasing any data.
    </p>,
  ],
  [
    "Complaints",
    "If you believe we have mishandled your data, write to us first at the address under Making a request. You also have the right to complain to a data protection authority: your local supervisory authority in the EU or the Personal Data Protection Commission in Singapore.",
  ],
  [
    "Our Data Protection Officer",
    <p key="dpo" style={{ margin: 0 }}>
      Our Data Protection Officer, {dpo}, oversees how we handle personal data and is your direct line for anything on
      this page. Write to <Mail />.
    </p>,
  ],
];

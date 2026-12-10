# Storyscape site operations

Repository status as of 2026-11-14. The Cloudflare consultation backend and
operator inbox are implemented as an optional backend for the client profile.
The active host, deployed revision, and live intake and mail behavior still
need owner confirmation. For a static demonstration, leave intake disabled.
See [hosting configuration](hosting-ci-cd-gh-pages-setup.md) for build modes
and [readiness](readiness.md) for the acceptance ledger.

## Standard Cloudflare site stack

Every Cloudflare-hosted site Ryan builds uses the same stack unless he says
otherwise:

- **Images:** a public Backblaze B2 bucket on an `images.` subdomain, proxied
  through Cloudflare.
- **Mail:** a Zoho mailbox on the site's domain that forwards to Gmail (needs a
  paid Zoho plan).
- **Contact:** the Cloudflare form (`npm run build:cloudflare`) with Turnstile,
  a honeypot field, D1 storage, and an email notification to the Zoho mailbox.
  Leave `INTAKE_CONTACT_EMAIL` unset to keep the address off the public site;
  error messages then ask the visitor to retry instead of pointing to an email.

## December 10 cutover plan

Prepare Cloudflare DNS and Pages in TJ's account. The launch target is
`https://thestoryscape.com/`, with a permanent redirect from `www`, the
Turnstile consultation form with no public email address, and Zoho mail
forwarding to Gmail. Start the registrar transfer after the Cloudflare zone is
active and the site and mail pass their checks.

TJ receives the generated public site files for Pages Direct Upload. Ryan can
configure and deploy the managed consultation form from his own checkout
through invited access to TJ's Cloudflare account. [Public site handoff](#build-the-standalone-upload)

### Public checks on December 10, 2026

| Check | Observed around 12:03 p.m. Central |
| --- | --- |
| Registration | Verisign lists Wix.com Ltd. (IANA 3817), with registration through September 14, 2028. |
| Delegation | The `.com` registry returns `ns0.wixdns.net` and `ns1.wixdns.net`. Both `1.1.1.1` and `8.8.8.8` returned no DS record, as did the `.com` registry. |
| Website | The apex has A records `185.230.63.107`, `185.230.63.171`, and `185.230.63.186`. The `www` CNAME is `cdn3.wixdns.net`. Both HTTPS endpoints returned Wix 404s. |
| Mail | Both public resolvers returned no apex MX. The apex TXT query returned no records and `_dmarc` was absent on `1.1.1.1`. Verify the complete zone in Wix and the mailbox in Zoho. |

Public checks do not show TJ's dashboard access, the assigned Cloudflare
nameservers, or the deployed Pages revision. Export or capture the Wix zone
under TJ's login before changing the delegation. [Verisign registry record](https://rdap.verisign.com/com/v1/domain/thestoryscape.com) ·
[Wix DNS records](https://support.wix.com/en/article/managing-dns-records-in-your-wix-account)

| TJ owns | Ryan helps with |
| --- | --- |
| Wix login, domain registration and renewals, DNSSEC and nameserver changes | Inventory current records and prepare the Cloudflare zone |
| Cloudflare account, DNS zone, Pages project, D1, Turnstile, and billing | Build, deploy, and configure the site using his own invited login |
| Zoho Mail organization, mailbox, subscription, and recovery | Supply the setup steps and test mail and form notifications |
| Public site content, inquiry access and retention, and ongoing mailbox checks | Show TJ the inbox and how to recover a saved inquiry |

### DNSSEC before changing nameservers

The old delegation was signed on December 2. Allow its 24-hour DS TTL to
expire before changing nameservers. The December 10 check establishes that the
DS was absent by about 12:03 p.m. Central. RDAP shows a December 9 change at
4:08 p.m. Central, but does not identify what changed. If TJ has a timestamped
confirmation of when the DS cleared, use that time plus 24 hours. Otherwise,
use **after 12:05 p.m. Central on December 11** as the conservative switch time.
Recheck for `NOERROR` with no DS answer immediately before switching.

```sh
dig +noall +comments +answer +authority DS thestoryscape.com @a.gtld-servers.net
```

[Cloudflare DNSSEC migration guidance](https://developers.cloudflare.com/dns/dnssec/#migrate-to-cloudflare-with-dnssec-active)

### Before the switch

- [ ] **Confirm Wix access.** TJ opens **Domains → `thestoryscape.com` → Domain
  Actions → Manage DNS records**. Confirm the custom nameserver control is
  available, export or capture all DNS records and TTLs, and record any Wix
  site assignment for rollback. If TJ cannot see the domain, recover access to
  the Wix account that controls the registration.
  [Wix Domains](https://manage.wix.com/account/domains)
- [ ] **Confirm access.** TJ keeps MFA recovery codes and invites Ryan under
  his own Cloudflare login, and buys a Zoho plan with forwarding, such as Mail
  Lite: Zoho's help says new Free-plan accounts don't include it.
  [Cloudflare member roles](https://developers.cloudflare.com/fundamentals/manage-members/roles/)
  · [Zoho plans](https://www.zoho.com/mail/help/adminconsole/subscription.html)
- [ ] **Set up Zoho now.** Add the domain in Zoho Admin Console, verify it
  with the TXT record, and create `tj@thestoryscape.com`. Add Zoho's exact MX,
  SPF, DKIM, and a DMARC record wherever the live DNS is edited today. If TJ
  can't edit it, add them in the Cloudflare zone instead and mail starts at
  the cutover. Send from an outside
  account and reply from Zoho. Set **Settings → Email Forwarding** to TJ's
  Gmail, confirm it from Gmail, and send another test. Mail then works before
  the cutover and these records move with the zone.
  [Zoho domain setup](https://www.zoho.com/mail/how-to/setup-my-domain-with-zoho-mail.html)
  · [Zoho email forwarding](https://www.zoho.com/mail/help/email-forwarding.html)
- [ ] **Prepare the Cloudflare zone.** Add the domain in TJ's account (full
  setup). Record the two nameservers assigned on the zone's **Overview** page.
  Compare imported records with the Wix export, including mail and service
  verification records. Keep Cloudflare inbound Email Routing off when using
  Zoho MX. After Cloudflare takes over, replace the old Wix web records at `@`
  and `www` as part of Pages custom-domain setup.
  [Cloudflare DNS setup](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/)
- [ ] **Provision the form.** Create production and preview D1 databases,
  apply the migrations, and set each environment marker
  ([commands](#runtime-configuration-and-local-preview)). Create Turnstile
  widgets: production for `thestoryscape.com`, preview for the project's
  `pages.dev` hostname. Set the Pages Production and Preview bindings from the
  [binding table](#runtime-configuration-and-local-preview), with
  `NOTIFICATION_TO` set to `tj@thestoryscape.com` and a test recipient for
  preview.
- [ ] **Rehearse on preview.** Create a Pages Direct Upload project in TJ's
  account. Build with `INTAKE_ENV=preview`, the preview origin as
  `CF_PAGES_URL`, the preview site key, and `INTAKE_CONTACT_EMAIL` unset
  ([build modes](#build-modes)), then deploy to a preview branch from the
  repository root so Wrangler includes `functions/`:

  ```sh
  wrangler pages deploy public --project-name PROJECT --branch preview
  ```

  Submit a test inquiry. Verify Turnstile, the receipt, the D1 row, and
  `npm run inbox`. Notifications from the real domain wait for Thursday.

### Switch, connect, and verify

- [ ] **Switch nameservers** once the DS cache window has elapsed and the
  Cloudflare zone and Pages project are prepared. If Wix shows a site
  assignment, unassign the domain just before the switch as Wix directs. In
  **Wix → Domains → Domain Actions → Manage DNS records → Nameservers → Use
  custom nameservers**, enter both assigned Cloudflare nameservers. Wait for
  the zone to show **Active**. Wix says propagation can take up to 48 hours.
  [Wix nameserver steps](https://support.wix.com/en/article/changing-nameserver-ns-records-for-a-wix-domain)
- [ ] **Turn on notifications.** Onboard the domain in Cloudflare Email
  Service, add its records, and keep one SPF record per name that includes
  both Zoho and any Email Service requirement. Set `NOTIFICATION_FROM` to the
  verified sender and redeploy.
  [Cloudflare email DNS](https://developers.cloudflare.com/email-service/configuration/domains/)
- [ ] **Deploy production.** Build with `INTAKE_ENV=production`,
  `PRODUCTION_URL=https://thestoryscape.com/`, the production site key, and
  `INTAKE_CONTACT_EMAIL` unset. Deploy to the production branch and keep the
  previous deployment ID for rollback.
- [ ] **Connect domains.** Under **Workers & Pages → project → Custom domains**,
  add `thestoryscape.com` and `www.thestoryscape.com`. Resolve conflicts with the
  imported Wix web records if the wizard flags them. When both names serve
  HTTPS, create a Single Redirect with filter
  `http.host eq "www.thestoryscape.com"`, dynamic target
  `concat("https://thestoryscape.com", http.request.uri.path)`, status `301`,
  and **Preserve query string** enabled. The `www` DNS record must be proxied
  for the redirect rule to run.
  [Pages custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/) ·
  [Single Redirect settings](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/settings/)
- [ ] **Accept the launch.** Submit one live inquiry: check the D1 row, the
  notification in Zoho and Gmail with Reply-To set to the sender, and
  authentication headers. Check HTTPS, the www redirect, canonical URLs,
  `robots.txt`, the sitemap, CSP, and that preview stays noindexed. Follow the
  [rollback checklist](#cutover-and-rollback-checklist) if needed.

Run these public checks after the switch. Expect the assigned Cloudflare pair
in the `.com` referral, `200` on the apex, a `301` with matching path and query
on `www`, and Zoho MX values matching TJ's console.

```sh
dig +short NS thestoryscape.com @1.1.1.1
dig +noall +authority NS thestoryscape.com @a.gtld-servers.net
curl -sSI https://thestoryscape.com/
curl -sSI 'https://www.thestoryscape.com/about/?cutover=1'
dig +short MX thestoryscape.com @1.1.1.1
```

For a Pages release problem, roll back to a recorded good production deployment
if one exists and keep D1 available. If the delegation itself fails and Wix
registration is still in place, TJ can use **Reset to Wix** and restore the
captured DNS records and former site assignment as needed. The baseline for both
URLs was a Wix 404. Keep the old account and settings available during
propagation.

### After launch

- [ ] **Add the Backblaze B2 image host.** The bundled images launch with
  Pages. TJ creates a public B2 bucket under their billing and serves it as
  `images.thestoryscape.com` through a proxied Cloudflare DNS record. Egress
  from B2 to Cloudflare is free under the Bandwidth Alliance. Moving site
  references is a separate code change: the templates use bundled paths, and
  the CSP `img-src` must add the image host. ryanleej.com's `cdn_url` param is
  the pattern to copy.
  [Backblaze and Cloudflare](https://www.backblaze.com/blog/backblaze-and-cloudflare-partner-to-provide-free-data-transfer/)
- [ ] **Turn on Cloudflare Web Analytics** if wanted. Its beacon needs
  `static.cloudflareinsights.com` in `script-src` and
  `cloudflareinsights.com` in `connect-src`.
- [ ] **Transfer registration to Cloudflare Registrar.** Once the site and mail
  pass their checks and the zone is active, TJ checks eligibility, unlocks the
  domain in Wix, and uses **Domain Actions → Transfer away from Wix**. Enter
  the emailed authorization code privately in **Cloudflare → Domain
  Registration → Transfer Domains** and review the fee and renewal settings.
  Wix says completion usually takes up to seven days. Recheck HTTPS and mail
  after the registrar changes, then enable DNSSEC through Cloudflare.
  [Wix transfer steps](https://support.wix.com/en/article/transferring-your-wix-domain-away-from-wix-2477749)
  · [Cloudflare transfer requirements](https://developers.cloudflare.com/registrar/get-started/transfer-domain-to-cloudflare/)
- [ ] **Close the handoff.** TJ confirms access to the site, mailbox, and
  billing from their own login. Hand over the generated site, third-party
  notices, and deployment and rollback references, then remove Ryan's
  temporary access when the move is accepted.

### Build the standalone upload

Run this from the repository root.

```sh
npm run export:tj
```

The command creates `.local/handoff/thestoryscape-pages.zip`. The ZIP is the
portable copy of the public folder, with `index.html` at its root. To hand over
a folder, extract the ZIP into an empty folder named `public`. It builds for
`https://thestoryscape.com/` with
`tj@thestoryscape.com` as the contact address and keeps HTML, CSS, and
JavaScript readable. It checks the exact build inventory and includes only the
client site and the three third-party license notices. A successful run replaces
the previous ZIP. Keep a copy of the deployed ZIP for rollback.

Once the mailbox works and TJ has reviewed the public contact copy, drag the
public folder or its ZIP into TJ's Pages **Direct Upload** project. Check the rights for
any included artwork before external use. [Reuse policy](../REUSE.md) ·
[Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)

This static ZIP displays an email contact and leaves the form disabled. It is
the fallback if the form cannot launch; the
[December 10 plan](#december-10-cutover-plan) deploys the Cloudflare form build
with Wrangler instead. Git integration would require a new Pages project.

## Daily use and recovery

In Cloudflare mode, a successful consultation request returns a receipt after
D1 saves the validated inquiry. A separate background attempt sends a short
notification to the configured operator mailbox through the Cloudflare Email
Service REST API. Reply-To points to the client. The notification omits vision
and accommodation notes. Review complete inquiries in the authenticated CLI
below or the private D1 dashboard.

If the visitor loses the response, the same request ID and payload can be retried
without creating another inquiry. Session storage keeps the request ID and a
payload hash. Keep the page open to preserve the fields, or download a private
draft and restore it after a reload. The downloaded draft contains personal
data. It can only be restored against the same privacy notice version.
The form checks for a matching UUID in the server response before sending
the visitor to the next-steps page. If storage is blocked, keep the page open
or download a draft to preserve the request ID. If the original send is
unconfirmed, retry with its original details after verification, resolve it
through the contact address, or deliberately start a separate request. The
Cloudflare form uses JavaScript. The public contact address is the fallback.

From the repository root, load the target HTTPS `INTAKE_ORIGIN` and matching
`OPERATOR_TOKEN` through your private shell or secret manager.

```sh
npm run inbox -- i       # List up to 50 open inquiries
npm run inbox -- r 1     # Read inquiry 1 from that list
npm run inbox -- c 1     # Mark contacted AFTER you actually replied
npm run inbox -- i       # Refresh revisions after a status change
npm run inbox -- x 1     # Close the selected inquiry
npm run inbox -- n 1     # Retry its operator notification; can send email
```

Use `alias bi='npm run inbox --'` to shorten these commands to `bi i` or `bi r 1`.
The CLI caches IDs and revisions by origin in ignored `.local/` for 15 minutes.
List and read commands print private data in the terminal. `i closed` and `i all`
select other views. `i all 50` requests the next page of the all-inquiries view.
Refresh the list before changing status again. The inbox checks the revision
and rejects edits to closed records. Send client replies from your mail client
before marking an inquiry contacted.

The inbox list includes notification status and a stable error code when
available. To look for unfinished delivery across all inquiries, query the
matching D1 database.

```sql
SELECT id, created_at, notification_status, notification_attempts, notification_error
FROM consultations
WHERE purged_at IS NULL
  AND (
    notification_status IN ('pending', 'failed')
    OR (notification_status = 'sending' AND notification_lease_until < unixepoch() * 1000)
  )
ORDER BY created_at;
```

To retry ONE listed inquiry, set `INTAKE_ORIGIN` to the intended HTTPS site and
load `OPERATOR_TOKEN` from your secret manager into the shell environment, then:

```sh
npm run retry:notification -- INQUIRY_UUID
```

Use this command when you intend to send the operator notification.
`/api/notifications` handles retries and `/api/inbox` handles list, read, and
status updates. Both require the bearer token and a matching environment marker.
The delivery lease lasts 60 seconds and mail API requests time out after 10
seconds. `accepted` records that the provider reported delivery or queueing.
Confirm placement in the actual mailbox. Recovery skips accepted rows. If the
provider accepts mail before the status write fails, recovery can send a
duplicate after the lease expires. Match duplicates by inquiry ID.

## Site decisions still needed before launch

- Confirm TJ's Wix and Cloudflare dashboard access and the Pages production
  project. `hugo.yaml` uses a placeholder base URL for the exemplar. The
  Cloudflare build sets the real origin.
- Public contact address, verified notification sender, verified operator
  recipient, and a distinct verified preview recipient.
- Real Turnstile widgets for production and deployed preview hostnames.
- Separate D1 database IDs for production and preview, and mail API credentials.
- TJ's Zoho mailbox and authenticated From identity for human replies.
  Cloudflare Email Service handles application notifications separately.
- Retention duration and closure policy. Any purge is an operator decision.

Confirm provider eligibility, cost, sender validation, and delivery in the
actual account before enabling notifications.

## Build modes

Default builds and the GitHub Pages mirror disable intake. Netlify production
selects Netlify Forms and requires a fallback address. Netlify previews and
branch deploys disable intake. `npm run build:cloudflare` uses the client
profile, excludes the internal brand guide, and runs source and output checks.
Configure these values for the Cloudflare build.

| Variable | Production | Preview/local |
| --- | --- | --- |
| `HUGO_VERSION` | `0.164.0` Extended in hosted build | Same pinned version |
| `NODE_VERSION` | `22` (22.13+) | Same for hosted preview, Node 22.13+ locally |
| `INTAKE_ENV` | `production` | `preview` or loopback-only `local` |
| `PRODUCTION_URL` | Actual custom-domain HTTPS origin | Unused |
| `CF_PAGES_URL` | Unused | Deployment HTTPS origin or loopback for local |
| `TURNSTILE_SITE_KEY` | Real production site key | Real preview site key or local dummy key |
| `INTAKE_CONTACT_EMAIL` | Optional public contact (omit to hide) | Optional test contact (omit to hide) |
| `CONSENT_VERSION` | `cloudflare-intake-v1` after notice review | Must match runtime value |

The proposed Cloudflare Pages build command installs or reuses the pinned
native Dart Sass, runs the local site and intake checks, then builds the
Cloudflare output. It runs independently of the GitHub Actions validation job.

```sh
bash scripts/with-dart-sass.sh bash -e -c '
  bash scripts/check.sh
  npm run test:intake
  npm run build:cloudflare
'
```

Set the Pages output directory to `public`. The wrapper treats Hugo warnings
as failures and cleans the output destination. Production uses the custom
domain. Preview uses its deployment origin with noindex and no sitemap.

## Runtime configuration and local preview

`wrangler.local.jsonc` uses a zero database ID, loopback hostnames, and a public
dummy Turnstile secret. Use it only for local Wrangler commands. Record the
Wrangler version used for any release verification.

For local preview from the repository root, with Wrangler installed:

```sh
wrangler d1 migrations apply DB --local --config wrangler.local.jsonc
wrangler d1 execute DB --local --config wrangler.local.jsonc --command "INSERT OR IGNORE INTO intake_environment (singleton, environment) VALUES (1, 'local'); SELECT environment FROM intake_environment;"
INTAKE_ENV=local CF_PAGES_URL=http://localhost:8788 \
  INTAKE_CONTACT_EMAIL=test@example.com CONSENT_VERSION=cloudflare-intake-v1 \
  TURNSTILE_SITE_KEY=1x00000000000000000000AA npm run build:cloudflare
wrangler pages dev public --config wrangler.local.jsonc
```

Local mode calls Cloudflare's verification endpoint with the dummy token.
Local notifications record `failed/mail_configuration` and skip sending.
Use Wrangler D1 commands to inspect local rows. The operator CLI requires HTTPS
and the local fixture omits an operator token. For offline checks, run
`npm run test:intake`. The suite uses stubbed provider calls and in-memory
SQLite.

Configure independent Pages Production and Preview bindings in the dashboard.

| Runtime binding/variable | Purpose |
| --- | --- |
| `DB` | Corresponding D1 database, initialized with all three migrations and its matching environment marker |
| `INTAKE_ENV` | Explicit `production` or `preview`, matching the database marker |
| `TURNSTILE_HOSTNAMES` | Comma-separated exact site hostnames, no schemes or wildcard |
| `CONSENT_VERSION` | Same reviewed notice version as the form |
| `TURNSTILE_SECRET_KEY` | Secret for the corresponding real widget |
| `CF_ACCOUNT_ID` | Cloudflare account ID, 32 hexadecimal characters |
| `EMAIL_API_TOKEN` | Secret scoped to email sending in that account |
| `NOTIFICATION_FROM` | Fixed verified sender address |
| `NOTIFICATION_TO` | Verified operator destination; preview uses a test destination |
| `OPERATOR_TOKEN` | Separate random secret for each environment, at least 32 characters, for inbox and retry |

Keep secrets in the runtime environment. Missing intake security settings
block requests. Mail configuration failures preserve the inquiry for recovery.
Production and preview require real Turnstile keys. Set each widget's allowed
hostnames to the intended environment. The client sets the action to
`consultation`, and the worker checks it and the verified hostname on deployed
requests. Redeploy after binding changes.

For remote CLI administration, create a separate ignored `wrangler.production.jsonc`
(and `wrangler.preview.jsonc`) containing the actual database identity, for example:

```json
{
  "name": "storyscape-production-operations",
  "d1_databases": [{
    "binding": "DB",
    "database_name": "ACTUAL_DATABASE_NAME",
    "database_id": "ACTUAL_DATABASE_UUID",
    "migrations_dir": "migrations"
  }]
}
```

Set Pages runtime bindings in the dashboard. Before an authorized remote
migration, check that the CLI config identifies the intended database.

```sh
wrangler d1 migrations apply DB --remote --config wrangler.production.jsonc
```

After applying migrations to the intended database, initialize its environment
marker once. Use this SQL for the production database.

```sql
INSERT INTO intake_environment (singleton, environment) VALUES (1, 'production');
SELECT environment FROM intake_environment WHERE singleton = 1;
```

Use `preview` in the separate preview database. SQLite triggers prevent changes
to an existing marker. Resolve a mismatch by correcting the binding. A database
at migration 0001 needs both 0002 and 0003 before serving this code. The local
`INSERT OR IGNORE` is repeatable. Confirm it returns `local`.

Migration 0003 rebuilds the consultation table and copies every existing column,
including notification and lead metadata. It replaces the two-guest minimum with
a positive-integer requirement. Confirm service capacity with the client. Back
up before an authorized remote migration and verify the migration on an isolated
copy first.

## Leads, retention, and recovery

Notifications and lead lifecycle are separate. Use the inbox to record contacted
or closed status; it updates timestamps and revisions together. Direct SQL changes
must also increment `operator_revision` to invalidate cached selectors. Reopening
is intentionally absent from the CLI; any future reopening workflow must clear
`closed_at` and preserve an auditable reason.

Retention duration remains an owner decision. Once approved, preview eligible
IDs with `lead_status = 'closed' AND closed_at < datetime('now', '-90 days')`
if the chosen duration is 90 days. Never substitute `created_at` or purge an open
lead. A targeted purge should clear approved fields, set `purged_at`, and retain
only the minimal receipt/delivery metadata needed by the approved policy. Purged
records cannot generate new notifications. No automatic destructive procedure
is installed. Include mailbox copies, exports, logs, and backups in the
policy; delete sensitive copies consistently and respect that policy on restore.

For an authorized production backup, create the ignored `inquiries-exports`
directory with private permissions and use an explicit remote target:

```sh
umask 077
mkdir -p inquiries-exports
wrangler d1 export DB --remote --config wrangler.production.jsonc \
  --output inquiries-exports/consultations.sql
```

Treat the export as sensitive. Store it in an owner-approved independent location.
Restore into a separate scratch database and compare inquiry IDs, counts, and
sampled field values before claiming recovery verified. JSON query output is
available through `d1 execute --json`; do not use an unsupported `--csv` flag.

## Cutover and rollback checklist

1. Resolve the site decisions above and approve the public privacy copy and
   operator maintenance expectations. If there is a live host, keep it serving
   traffic during preparation.
2. Initialize isolated preview D1; configure real preview Turnstile and test
   notification destination. Verify browser errors, refresh/retry, Reply-To,
   database persistence, and manual notification recovery.
3. Record existing DNS records, nameservers, DNSSEC/registrar DS state, and
   the known-good deployment on the current host. If the current host is
   Netlify, record the Forms settings and automatic deploy configuration so
   rollback restores a working form.
4. Configure Cloudflare DNS and Zoho in a sequence that keeps the existing
   origin and mail working. Reconcile SPF for each sending name; verify
   MX, DKIM, and DMARC. Coordinate DNSSEC DS records if nameservers change.
5. Check that Zoho receives mail at the public address and sends with the
   intended From identity. If the app sends notifications, confirm their
   Reply-To directs a human reply to the inquiry sender.
6. Bind production D1 and secrets, apply the migration, build with the production
   custom domain, then perform the explicitly authorized production cutover.
7. Submit one authorized live test inquiry. Verify D1, inbox receipt, authentication
   headers, replies, CSP, redirects, canonical URLs, and preview isolation.
8. If rollback is needed, restore the recorded deployment and required DNS
   records. Allow for propagation. Preserve D1 with its migrated schema and
   retain access to inquiries on both hosts.

## Verification record

For a release check, the owner can run the full local gate on the pinned
toolchain.

```sh
npm run test:all
```

This runs source checks, production and preview output audits, module checks,
audit regressions, SQLite and provider mock tests, browser script harness
tests, and fixture builds for supported hosting modes. The October 5 review
used Hugo Extended 0.166.0. Verify the current source at the hosted pin of
0.164.0 before release, and record the source revision and tool versions with
the result. See the [October 5 review](project-review-2026-10-05.md) for the
historical results.

Open acceptance work includes the Wrangler runtime, deployed environment
bindings, Turnstile challenge and token expiry, mailbox placement and Reply-To,
browser draft restore, off-device backup restore, and rollback. Track those
results in the [readiness ledger](readiness.md).

Provider contract references:
[Pages bindings](https://developers.cloudflare.com/pages/functions/bindings/),
[Turnstile validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/),
[Turnstile test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/),
[Email REST contract](https://developers.cloudflare.com/api/resources/email_sending/methods/send/).

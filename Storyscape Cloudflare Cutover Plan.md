# Start the call

**Thursday, December 10, 2026 · Ryan and TJ · Central time**

Start with the Pages preview and DNS preparation. If the DNSSEC wait has elapsed, TJ can switch nameservers while you’re on the call. Once Cloudflare is active, both addresses pass, and the mailbox works, TJ can submit the registrar transfer. Wix usually takes up to seven days to complete it. [Wix transfer timing](https://support.wix.com/en/article/transferring-your-wix-domain-away-from-wix-2477749)

> [!CALLOUT]
>
> **Decide when to switch before touching Wix.** The old DNSSEC record was first verified absent at about 12:03 p.m. Central on December 10. If TJ has a timestamped confirmation that it cleared earlier, wait 24 hours from that time. Otherwise, the conservative switch time is **after 12:05 p.m. Central on Friday, December 11**. You can still finish the website preview, Cloudflare DNS review, and mail setup on today’s call. [Cloudflare DNSSEC migration guidance](https://developers.cloudflare.com/dns/dnssec/#migrate-to-cloudflare-with-dnssec-active)

- [ ] Open [TJ’s Wix Domains](https://manage.wix.com/account/domains), [TJ’s Cloudflare dashboard](https://dash.cloudflare.com/), and the `thestoryscape-pages.zip` Ryan prepared. The ZIP contains the public site. Use it as-is for this review.

- [ ] Decide who drives. **TJ** handles Wix, his registrant inbox, and payment. **Ryan** guides the preview, DNS, and Pages checks. TJ can pause sharing while retrieving and entering the transfer code or payment details.

# Upload and approve the site

- [ ] Sign in to your [Cloudflare dashboard](https://dash.cloudflare.com/) and open **Workers & Pages**.

- [ ] If the Storyscape Pages project already exists, open it and choose **Create a new deployment → Preview**. Use `review` as the branch name. If you’re creating the project, choose **Create application → Get started → Drag and drop your files** and name it `thestoryscape`.

- [ ] Drag in **`thestoryscape-pages.zip`** as-is. Click **Deploy site** or **Save and Deploy**. Open the exact `pages.dev` address Cloudflare shows and send that link to Ryan. [Cloudflare Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/#drag-and-drop)

- [ ] On that link, check that the home page loads with its styling and images. Use the menu to open **About**, **How It Works**, and **Consultation**. On a phone, check that the menu opens and the text is readable without sideways scrolling.

- [ ] On **Consultation**, check that `tj@thestoryscape.com` opens an email draft addressed to you. This ZIP uses email for inquiries and has form submission disabled. Open `/book` on the same `pages.dev` address and check that it leads to `/consultation/`.

- [ ] **Ryan** checks the main project `pages.dev` address. If TJ approved a **Preview** deployment, go to **Workers & Pages → Storyscape → Create a new deployment → Production**, upload the same ZIP, and confirm the main address shows the approved build.

# Prepare DNS and mail

- [ ] **TJ**, if Ryan needs dashboard access, invite him from **Cloudflare → Manage Account → Members → Invite members**. Scope DNS access to `thestoryscape.com` and grant Pages access if Ryan is handling the deployment. [Cloudflare member invitations](https://developers.cloudflare.com/fundamentals/manage-members/manage/)

- [ ] **TJ** opens [Wix Domains](https://manage.wix.com/account/domains), finds `thestoryscape.com`, and selects **⋯ → Manage DNS records → Export → Export as BIND zone file**. Keep the export available during the move. [Wix DNS export instructions](https://support.wix.com/en/article/managing-dns-records-in-your-wix-account)

- [ ] **TJ and Ryan** open the `thestoryscape.com` zone in TJ’s Cloudflare account. If needed, add it under **Domains → Onboard a domain**, using `thestoryscape.com` and the **Free** plan. Under **DNS → Records**, compare the records with the Wix export. For an empty zone, use **Import and Export** to import the BIND file and clear **Proxy imported DNS records**. Check mail, verification, and subdomain records. Copy the two assigned Cloudflare nameservers from the domain’s **Overview** page. [Cloudflare zone setup](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/) · [DNS record import](https://developers.cloudflare.com/dns/manage-dns-records/how-to/import-and-export/)

- [ ] **TJ and Ryan** confirm that `tj@thestoryscape.com` exists in Zoho and that the Cloudflare zone contains the MX and verification records shown in TJ’s Zoho console. If the mailbox still needs setup, use Zoho’s Admin Console to add the domain, verify it with Zoho’s TXT record, and create `tj@thestoryscape.com`. For mail to work before the nameserver switch, add the Zoho records in Wix while Wix is authoritative and mirror them in Cloudflare. Otherwise, stage them in Cloudflare and test mail after activation. Check SPF, DKIM, and DMARC against TJ’s Zoho settings. If forwarding is planned, confirm it in Gmail. [Zoho domain setup](https://www.zoho.com/mail/how-to/setup-my-domain-with-zoho-mail.html)

- [ ] Draft the `www` redirect under **Rules → Overview** if the zone offers that control while pending. Its settings are in the next section after the switch. Save it as a draft until both hostnames work.

# Switch the nameservers

- [ ] **Ryan** confirms the timing above and checks the registry again. Expect `NOERROR` with no DS record in the answer. If the cache window is still open, keep Wix in place and close out the call with the approved preview and reviewed Cloudflare zone.

```sh
dig +noall +comments +answer +authority DS thestoryscape.com @a.gtld-servers.net
```

- [ ] In **Wix → Domains**, if `thestoryscape.com` is assigned to a Wix site, select **⋯ → Unassign from this site → Unassign Domain** just before the switch. Review whether Wix lists any other addresses that would also be disconnected. [Wix unassign instructions](https://support.wix.com/en/article/unassigning-a-domain-from-your-site)

- [ ] Open **⋯ → Manage DNS records → Nameservers → Use custom nameservers**. Paste the two values from Cloudflare into **Nameserver 1** and **Nameserver 2**. Click **Continue**, check the confirmation box, then click **Switch nameservers**. [Wix nameserver instructions](https://support.wix.com/en/article/changing-nameserver-ns-records-for-a-wix-domain)

- [ ] **Ryan** opens the domain’s **Overview** in Cloudflare and requests a recheck if offered. Continue when the zone shows **Active**. If it stays **Pending**, compare the `.com` delegation with the exact pair assigned by Cloudflare. [Cloudflare activation troubleshooting](https://developers.cloudflare.com/dns/zone-setups/troubleshooting/pending-nameservers/)

# Connect and verify both addresses

- [ ] In **Workers & Pages → Storyscape → Custom domains → Set up a custom domain**, enter `thestoryscape.com`, select **Continue**, and confirm the DNS change. Repeat for `www.thestoryscape.com` in the same project. If a record conflicts, clear the old Wix web records for that address in **DNS → Records** and retry. These are the Wix A records at `@` and the Wix `www` CNAME to `cdn3.wixdns.net`. Keep mail and verification records. [Pages custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)

- [ ] Once both custom domains say **Active** and load over HTTPS, make sure the `www` record is **Proxied**. In **Rules → Overview**, deploy the saved `www to thestoryscape.com` rule. If it hasn’t been saved, choose **Create rule → Redirect Rule**, use the custom filter `http.host eq "www.thestoryscape.com"` and dynamic target `concat("https://thestoryscape.com", http.request.uri.path)`. Select **301** and enable **Preserve query string**. [Cloudflare redirect instructions](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/create-dashboard/)

- [ ] Open [the home page](https://thestoryscape.com/) and [the `www` redirect test](https://www.thestoryscape.com/about/?cutover=1) on a phone using cellular data. The second link should land at `https://thestoryscape.com/about/?cutover=1`. Confirm the approved site, then send a message to `tj@thestoryscape.com` from another account and have TJ reply.

```sh
dig +noall +authority NS thestoryscape.com @a.gtld-servers.net
curl -sSI https://thestoryscape.com/
curl -sSI 'https://www.thestoryscape.com/about/?cutover=1'
```

Expect the assigned Cloudflare pair, a `200` for the home page, and a `301` to `https://thestoryscape.com/about/?cutover=1`.

# Transfer registration

- [ ] After both addresses and the mailbox pass, verify you can receive mail at the registrant address under **Wix → Domains → ⋯ → Edit contact info**. If it’s correct, exit without editing it. A registrant change can trigger a 60-day transfer lock. [Wix contact information](https://support.wix.com/en/article/viewing-and-updating-your-wix-domain-contact-information)

- [ ] In Wix, choose **⋯ → Transfer away from Wix → Transfer Domain → I Still Want to Transfer**. Wix emails the **EPP authorization code** to the registrant. Keep the code private. If Cloudflare reports a transfer lock, ask Wix to confirm the lock status. [Wix transfer-out instructions](https://support.wix.com/en/article/transferring-your-wix-domain-away-from-wix-2477749)

- [ ] In the same Cloudflare account, confirm your email is verified and a valid payment method is on file. Open **Domain Registration → Transfer Domains**, select `thestoryscape.com`, and paste the code privately. Review the fee and registration term, enter the registrant information, and click **Confirm transfer**. [Cloudflare transfer-in instructions](https://developers.cloudflare.com/registrar/get-started/transfer-domain-to-cloudflare/#enter-your-authorization-code-and-confirm-payment)

- [ ] Watch the registrant inbox for Wix or Cloudflare approval and verification requests. Track progress in **Domain Registration → Transfer Domains**. Wix says completion usually takes up to seven days. Keep the registration active at Wix while the request is pending.

- [ ] After completion, open **Domain Registration → Manage Domains** and verify the expiration date and auto-renew setting. Check that the registrar is listed as Cloudflare in [ICANN Lookup](https://lookup.icann.org/en). Recheck both web addresses and send and reply to one test email.

- [ ] Turn DNSSEC back on in **Manage Domains → `thestoryscape.com` → Manage → Configuration → Enable DNSSEC**. Cloudflare says the registry update can take one to two days. [Cloudflare Registrar DNSSEC](https://developers.cloudflare.com/registrar/get-started/enable-dnssec/)

# Close the call

- [ ] Record the last completed step, the Pages deployment URL, and who owns the next action. If the DNSSEC wait or zone activation is still pending, note the next time Ryan and TJ can recheck it.

- [ ] If both addresses and mail work and the transfer was submitted, record the Cloudflare transfer status. TJ handles any inbox approval and confirms registrar, DNSSEC, and renewal after completion.

- [ ] If the deployment fails after activation, return to a known-good Pages production deployment if one exists. If the delegation itself needs reversing while Wix is still the registrar, TJ can use **Wix → Manage DNS records → Nameservers → Reset to Wix** and restore the saved Wix records and site assignment as needed. Before the cutover, both Storyscape addresses returned a Wix 404. [Wix nameserver rollback](https://support.wix.com/en/article/changing-nameserver-ns-records-for-a-wix-domain#how-do-i-go-back-to-wix-nameservers)

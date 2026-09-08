# Deploying

Static site, AWS Amplify Hosting, connected to GitHub. Push to `main` and it goes live.

There is no backend, no database and no infrastructure to define. The "I'm in" button is a
`mailto:` link, so signups land in an inbox rather than a service you have to run.

---

## 1. Connect the repo

AWS console → **Amplify** → **Create new app** → **GitHub** → authorise → pick
`flowency-live/klma-foundation-website`, branch `main`.

Amplify reads `amplify.yml` from the repo, so the build settings it offers will already be
right. Accept them.

First build takes about two minutes and gives you a URL like
`https://main.d1234abcd.amplifyapp.com`. Check the page loads before going further.

## 2. Add the SPA rewrite

**Hosting → Rewrites and redirects → Manage redirects → Add**:

| Source                                                                                          | Target        | Type          |
| ----------------------------------------------------------------------------------------------- | ------------- | ------------- |
| `</^[^.]+$\|\.(?!(css\|gif\|ico\|jpg\|js\|png\|txt\|svg\|woff2?\|xml\|webmanifest)$)([^.]+$)/>` | `/index.html` | 200 (Rewrite) |

That regex is Amplify's own SPA preset, and it is in the console's dropdown as
"Single page application", so pick that rather than typing it. Without it, anything other
than `/` returns 404.

## 3. Point the domain at it

**Hosting → Custom domains → Add domain** → `klma.foundation`.

- If the domain is in Route 53, Amplify creates the records itself.
- If it is still at your registrar, Amplify shows you the CNAME and validation records to
  add there.

Certificate issuance takes 15 to 30 minutes. Add `www` as a subdomain in the same screen and
Amplify will redirect it to the apex for you.

## 4. Redirect the other three domains

`klma.co.uk`, `keeplivemusicalive.co.uk` and `keepinglivemusicalive.co.uk` all 301 to
`klma.foundation`. Easiest route, no extra infrastructure:

Add each one to the same Amplify app under **Custom domains**, then in **Rewrites and
redirects** add a rule per domain:

| Source                   | Target                        | Type            |
| ------------------------ | ----------------------------- | --------------- |
| `https://klma.co.uk/<*>` | `https://klma.foundation/<*>` | 301 (Permanent) |

Repeat for the other two. Then check each:

```bash
curl -sI http://klma.co.uk | head -2
```

You want `301` and `location: https://klma.foundation/`.

## 5. Set up the join address

**This is the one thing that will silently break the page if you skip it.**

The button opens a mail to `join@klma.foundation`. That address is an alias, and it must
forward to **hey@bndy.co.uk**, which is where it actually gets read.

It has to work this way round. A `mailto:` link exposes its target in the href, on hover,
and in the visitor's mail client, so putting the bndy address in the code would show it to
everyone. Forwarding at the mail layer is invisible to the visitor.

Pick whichever is least work for you:

| Route                         | Cost                                   | Effort                                                                                                     |
| ----------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Google Workspace domain alias | Free (if bndy is already on Workspace) | Admin console → Domains → add `klma.foundation` as an alias domain. Best option if it applies.             |
| ImprovMX                      | Free                                   | Add two MX records and a TXT. Five minutes, no AWS involved.                                               |
| Amazon SES receipt rule       | Pennies                                | Verify the domain, receipt rule → SNS or Lambda → forward. AWS-native, but about 30 minutes for one alias. |

**Then check your reply address.** Replying from `hey@bndy.co.uk` puts the bndy address in
front of the person anyway, which defeats the point. Set up send-as for
`join@klma.foundation` in whatever client reads that inbox, and make it the default when
replying to these.

Test before announcing the site: send to `join@klma.foundation` from an outside address and
confirm it arrives.

## 6. Analytics (optional)

Amplify has basic traffic metrics built in under **Monitoring**. If you want more,
CloudWatch RUM plugs into an Amplify app without touching the code.

---

## Changing things later

**The domain, title, description or join address.** `src/site.config.ts`, nothing else.
`index.html`, `robots.txt`, `sitemap.xml` and the manifest are all generated from it.

**Rolling back.** Amplify keeps every build. **Hosting → Deployments** → pick a previous
one → **Redeploy this version**.

**When you want a real signup form.** Replace `src/components/signup-cta.tsx` with a form
that POSTs to a Lambda Function URL that publishes to your existing SNS topic. That is the
whole change; the rest of the page does not care.

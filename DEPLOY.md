# Deploying the KLMA Foundation site

Cloudflare Pages, connected to the GitHub repo, deploying on every push to `main`.
Total cost at the volume a holding page sees: nothing.

Work through this once. After that, deploying is `git push`.

---

## Before you start

You need:

- A Cloudflare account (free tier is fine)
- A GitHub repo with this code pushed to it
- The four domains at your registrar: `klma.foundation`, `klma.co.uk`,
  `keeplivemusicalive.co.uk`, `keepinglivemusicalive.co.uk`
- `npx wrangler login` run once locally, so the D1 commands below work

`klma.foundation` is the canonical domain. The other three redirect to it — step 7.

---

## 1. Create the D1 databases

Two of them: one for the real list, one so preview deployments never write test signups
into it.

```bash
npx wrangler d1 create klma-signups
npx wrangler d1 create klma-signups-preview
```

Each prints a `database_id`. Paste them into the two `REPLACE_WITH_...` slots in
`wrangler.toml` and commit. These IDs are identifiers, not credentials — they belong in
version control.

Then create the tables:

```bash
npx wrangler d1 execute klma-signups          --remote --file=./schema.sql
npx wrangler d1 execute klma-signups-preview  --remote --file=./schema.sql
```

## 2. Create the Pages project

Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**,
and pick the repo.

Build settings:

| Field                  | Value           |
| ---------------------- | --------------- |
| Framework preset       | None            |
| Build command          | `npm run build` |
| Build output directory | `dist`          |
| Root directory         | `/`             |

Save and let the first build run. It will succeed but the form will 500 — the secrets in
step 3 are not set yet. That is expected.

Bindings come from `wrangler.toml`, so there is nothing to configure by hand for D1.

## 3. Set the secrets

Two are required. Generate them:

```bash
openssl rand -hex 32   # IP_HASH_SALT
openssl rand -hex 32   # EXPORT_TOKEN
```

In the dashboard: **Settings → Variables and Secrets → Add**. Type **Secret**, not
plaintext. Add each one to **both** Production and Preview.

| Name           | Required | What it does                                                                |
| -------------- | -------- | --------------------------------------------------------------------------- |
| `IP_HASH_SALT` | Yes      | Salts the IP hashes used for rate limiting. Raw IPs are never stored.       |
| `EXPORT_TOKEN` | Yes      | Bearer token for `/api/export`. Without it, that endpoint refuses everyone. |

Changing `IP_HASH_SALT` later resets everyone's rate limit and orphans the old hashes.
That is harmless — set it once and leave it.

Redeploy after adding secrets (**Deployments → Retry deployment**); they are not picked up
by the build that is already live.

## 4. Wire up the signup email (optional)

**Read this first.** SNS sends you a message when someone joins. It is _not_ the list —
the list lives in D1, and it works whether or not you do this step. If you skip it, check
the list with step 8 whenever you want to see who has joined.

If you want the ping:

**a. Create the topic and subscribe yourself**

```bash
aws sns create-topic --name klma-signups --region eu-west-2
aws sns subscribe --region eu-west-2 \
  --topic-arn arn:aws:sns:eu-west-2:YOUR_ACCOUNT_ID:klma-signups \
  --protocol email --notification-endpoint you@example.com
```

Confirm the subscription from the email AWS sends. Nothing arrives until you do.

**b. Create an IAM user that can do exactly one thing**

Do not reuse an existing key. This one lives in a public-facing web service, so it should
be able to publish to this topic and nothing else:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "sns:Publish",
      "Resource": "arn:aws:sns:eu-west-2:YOUR_ACCOUNT_ID:klma-signups"
    }
  ]
}
```

Create an access key for that user.

**c. Add four more secrets in Cloudflare**

All four, or none — the code checks for all of them and quietly skips notifying if any is
missing.

| Name                    | Example                                           |
| ----------------------- | ------------------------------------------------- |
| `AWS_REGION`            | `eu-west-2`                                       |
| `AWS_ACCESS_KEY_ID`     | from step b                                       |
| `AWS_SECRET_ACCESS_KEY` | from step b                                       |
| `SNS_TOPIC_ARN`         | `arn:aws:sns:eu-west-2:123456789012:klma-signups` |

If SNS fails, the signup is still saved and the visitor still sees success. Failures are
logged — **Workers & Pages → your project → Logs**.

## 5. Point klma.foundation at the site

**a. Add the domain to Cloudflare**: dashboard → **Add a site** → `klma.foundation` →
Free plan. Cloudflare gives you two nameservers.

**b. At your registrar**, replace the existing nameservers with those two. Propagation is
usually minutes, occasionally a few hours.

**c. Attach it to Pages**: your Pages project → **Custom domains** → **Set up a domain** →
`klma.foundation`. Repeat for `www.klma.foundation`. Cloudflare creates the DNS records and
issues the certificate.

Check `https://klma.foundation` resolves and shows the page before moving on.

## 6. Redirect www to the apex

Pages serves both, but the canonical tag points at the apex, so send `www` there.

**Rules → Redirect Rules → Create rule**:

- Name: `www to apex`
- If: Hostname **equals** `www.klma.foundation`
- Then: Dynamic redirect, 301, expression:
  `concat("https://klma.foundation", http.request.uri.path)`
- Preserve query string: on

## 7. Redirect the other three domains

Same idea, once per domain. For each of `klma.co.uk`, `keeplivemusicalive.co.uk` and
`keepinglivemusicalive.co.uk`:

**a.** Add the domain to Cloudflare (**Add a site**, Free plan) and switch its nameservers
at the registrar.

**b.** Add DNS records so there is something to redirect. A proxied dummy is the standard
trick — the redirect fires before the origin is ever contacted:

| Type | Name  | Content     | Proxy   |
| ---- | ----- | ----------- | ------- |
| A    | `@`   | `192.0.2.1` | Proxied |
| A    | `www` | `192.0.2.1` | Proxied |

(`192.0.2.1` is the reserved documentation address. It is never reachable, which is the point.)

**c.** **Rules → Redirect Rules → Create rule**:

- If: Hostname **is in** `example.co.uk`, `www.example.co.uk`
- Then: Dynamic redirect, **301**, expression:
  `concat("https://klma.foundation", http.request.uri.path)`
- Preserve query string: on

Test each one, including `http://` and `www.`:

```bash
curl -sI http://klma.co.uk | head -2
curl -sI https://www.keeplivemusicalive.co.uk | head -2
```

Both should give `301` and `location: https://klma.foundation/`.

## 8. Getting the list out

Either way works. Use whichever you have to hand.

```bash
# From the command line
npx wrangler d1 execute klma-signups --remote \
  --command "SELECT email, created_at FROM subscribers WHERE unsubscribed_at IS NULL ORDER BY created_at"

# Or as a CSV over HTTP
curl -H "Authorization: Bearer $EXPORT_TOKEN" https://klma.foundation/api/export -o klma-signups.csv
```

If you would rather the HTTP endpoint did not exist, delete `functions/api/export.ts` and
push. The wrangler command still works.

**Removing someone who asks:**

```bash
npx wrangler d1 execute klma-signups --remote \
  --command "UPDATE subscribers SET unsubscribed_at = datetime('now') WHERE email = 'them@example.com'"
```

Mark, don't delete — a deleted row lets a stale import quietly put them back on the list.

## 9. Analytics

Cloudflare Web Analytics: no cookies, no consent banner, no code in the repo.

Dashboard → **Analytics & Logs → Web Analytics → Add a site** → `klma.foundation`, and
enable automatic setup. Cloudflare injects the beacon at the edge.

## 10. Housekeeping

The `signup_attempts` table only exists for rate limiting and grows with every submission.
It is tiny, but clear it out every few months:

```bash
npx wrangler d1 execute klma-signups --remote \
  --command "DELETE FROM signup_attempts WHERE created_at < datetime('now', '-7 days')"
```

---

## If something goes wrong

**The form returns 500.** Almost always a missing secret. Check `IP_HASH_SALT` is set for
the environment you are hitting, then check **Logs** for the actual error.

**The form works but no email arrives.** The signup is saved — confirm with step 8. Then:
did you confirm the SNS email subscription? Are all four AWS secrets set? Does the IAM
policy name the right topic ARN? Logs will show the SNS response.

**Preview deployments write to the real list.** `wrangler.toml` binds `env.preview` to the
preview database. If you skipped creating it, they share one.

**Rolling back.** Deployments → find the last good one → **Rollback**. Instant, and it does
not touch the database.

**A redirect domain shows a Cloudflare error page instead of redirecting.** The DNS records
in step 7b are missing or not proxied. Redirect Rules need a proxied record to fire on.

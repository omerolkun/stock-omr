This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Staff sign-in

Apply the MySQL migrations and generate Prisma Client before starting the app.
For an existing database, assign a role and provision a password for every
legacy account before deploying the required-credentials migration. The
provisioning command can upgrade legacy accounts after the authentication and
surname columns are present.

```bash
npx prisma migrate deploy
npx prisma generate
```

Provision the first Owner from a trusted terminal. Enter a password of at least
15 characters when prompted, then sign in at `/login`.

```bash
read -rsp 'Staff password: ' staff_password
printf '\n'
printf '%s\n' "$staff_password" | npm run staff:provision -- owner@example.com "First Name" "Surname" OWNER
unset staff_password
```

You can also provision `ACCOUNTANT`, `WAREHOUSE`, and `SALESPERSON` accounts with
the same command. It records staff creation and initial password setup in
`AuditLog` under the terminal operator's OS username.

Staff can also apply at `/signup`. An Owner can review requests from **Hesap
başvuruları** in the staff dashboard, verify the applicant's identity, and
approve a staff role or reject the request. Applicants can sign in after
approval.

For production, serve the app over HTTPS and set `APP_ORIGIN` to its exact
public origin, such as `https://staff.example.com`, without a trailing slash.
The login attempt limits are per process. For a multi-instance deployment,
enforce a shared rate limit at the ingress.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

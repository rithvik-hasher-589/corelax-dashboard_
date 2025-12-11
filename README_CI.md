CI / CD Setup (GitHub Actions)

1) Overview

This project uses Next.js and Supabase. The repository includes Jest unit tests for the machines API. The following example GitHub Actions workflow runs lint, TypeScript type-checking, and tests on each push and on pull requests.

2) Add workflow file

Create `.github/workflows/ci.yml` with the following content:

```yaml
name: CI

on:
  push:
    branches: [ main, Rithvik-dev ]
  pull_request:
    branches: [ main ]

jobs:
  build-and-test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [18.x]

    steps:
      - uses: actions/checkout@v4
      - name: Use Node.js ${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Typecheck
        run: npm run build --if-present || npx tsc --noEmit

      - name: Run tests
        run: npm test

      - name: Lint
        run: npm run lint --if-present

  # Optional: deploy job can go here (Vercel, Fly, etc.)
```

3) Environment secrets

- For running tests that require environment variables, add secrets in the repository settings (Settings → Secrets → Actions). Example secrets: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`.

4) Notes

- The provided tests mock the Supabase admin client and do not require real DB access. If you add integration tests that hit Supabase, make sure to set up a test project and provide secrets via Actions secrets.
- The workflow above runs `npm ci` and `npm test`. Adjust to include `npm run build` or deployment steps for your target (Vercel, Fly, etc.).

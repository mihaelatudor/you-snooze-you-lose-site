# You Snooze, You Lose! — public web pages

The public pages that the App Store and Google Play need: privacy policy, terms of use, support
and account deletion, in English and Romanian. The app code is in a separate private repository.

> The texts are **drafts**. A lawyer must review them before launch.

## Pages

| Page           | English                   | Romanian                     |
| -------------- | ------------------------- | ---------------------------- |
| Home           | `/`                       | `/ro/`                       |
| Privacy Policy | `/privacy/`               | `/ro/privacy/`               |
| Terms of Use   | `/terms/`                 | `/ro/terms/`                 |
| Support        | `/support/`               | `/ro/support/`               |
| Delete account | `/delete-account/`        | `/ro/delete-account/`        |

Base URL: `https://mihaelatudor.github.io/you-snooze-you-lose-site/`

## Change a page

1. Edit the Markdown in `content/en/` and `content/ro/`. Change both languages.
2. Run `npm ci` and `npm run build`. The script writes the HTML into `docs/`.
3. Commit `content/` and `docs/` together, and push to `main`.

GitHub Pages serves the `docs/` folder of `main` (Settings → Pages → Deploy from a branch).
It uses no GitHub Actions minutes.

## Before launch

1. Replace every `[PLACEHOLDER]` in `content/`. Search for `[`.
2. Set `IS_DRAFT` to `false` in `build.mjs`, then build.
3. Use these URLs:
   - App Store Connect → Privacy Policy URL: `/privacy/`. Support URL: `/support/`.
   - Google Play Console → Privacy policy: `/privacy/`. Delete account URL: `/delete-account/`.
   - App (EAS environment variables): `EXPO_PUBLIC_PRIVACY_POLICY_URL` = `/privacy/`,
     `EXPO_PUBLIC_TERMS_URL` = `/terms/`.

## Privacy of the site itself

The site loads no third-party scripts, fonts or trackers, and sets no cookies. The fonts are
self-hosted (SIL Open Font License).

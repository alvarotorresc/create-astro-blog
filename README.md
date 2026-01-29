# create-astro-blog

Create a customizable Astro blog with one command.

## Usage

```bash
npx create-astro-blog my-blog
```

## What you get

- **Astro 5** static blog
- **5 color presets** or custom hex
- **Multi-language** support (ES/EN) with DeepL auto-translation
- **Newsletter** integration (Buttondown, Brevo, Mailchimp)
- **Dynamic OG images** generated at build time
- **Dark/light mode** with system detection
- **RSS feed**
- **Vercel Analytics**

## Configuration

The CLI will ask you:

1. Blog name and tagline
2. Domain (for SEO)
3. Color theme (wine, ocean, forest, sunset, minimal, or custom)
4. Social links (Twitter, Instagram, LinkedIn)
5. Multi-language support
6. Newsletter provider

All settings are saved to `blog.config.ts` and can be changed later.

## After creation

```bash
cd my-blog
npm run dev
```

Set environment variables in `.env`:

```bash
# Newsletter (based on your provider)
BUTTONDOWN_API_KEY=
BREVO_API_KEY=
MAILCHIMP_API_KEY=
MAILCHIMP_LIST_ID=

# Translation (if using i18n)
DEEPL_API_KEY=
```

## Deploy to Vercel

1. Push to GitHub
2. Import to Vercel
3. Set environment variables
4. Build command: `npm run deploy`

## License

MIT

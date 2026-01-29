#!/usr/bin/env node

import prompts from "prompts";
import { bold, cyan, green, red, yellow } from "kleur/colors";
import degit from "degit";
import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const TEMPLATE_REPO = "alvarotorresc/astro-blog-template";

const THEME_PRESETS = {
  wine: { accent: "#8B0000", accentHover: "#6B0000", accentDark: "#B91C1C", label: "Wine (deep red)" },
  ocean: { accent: "#0369A1", accentHover: "#075985", accentDark: "#0EA5E9", label: "Ocean (blue)" },
  forest: { accent: "#166534", accentHover: "#14532D", accentDark: "#22C55E", label: "Forest (green)" },
  sunset: { accent: "#C2410C", accentHover: "#9A3412", accentDark: "#F97316", label: "Sunset (orange)" },
  minimal: { accent: "#404040", accentHover: "#262626", accentDark: "#737373", label: "Minimal (gray)" },
};

async function main() {
  console.log();
  console.log(bold(cyan("  create-astro-blog")));
  console.log("  Create a customizable Astro blog\n");

  const projectName = process.argv[2];

  if (!projectName) {
    console.log(red("  Please specify a project name:"));
    console.log(`    ${cyan("npx create-astro-blog")} ${green("my-blog")}\n`);
    process.exit(1);
  }

  const targetDir = path.resolve(process.cwd(), projectName);

  if (fs.existsSync(targetDir)) {
    console.log(red(`  Directory ${projectName} already exists.\n`));
    process.exit(1);
  }

  const answers = await prompts(
    [
      {
        type: "text",
        name: "name",
        message: "Blog name:",
        initial: projectName.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      },
      {
        type: "text",
        name: "tagline",
        message: "Tagline:",
        initial: "Your blog tagline here",
      },
      {
        type: "text",
        name: "domain",
        message: "Domain (for SEO):",
        initial: `https://${projectName}.com`,
      },
      {
        type: "select",
        name: "theme",
        message: "Color theme:",
        choices: [
          ...Object.entries(THEME_PRESETS).map(([key, value]) => ({
            title: value.label,
            value: key,
          })),
          { title: "Custom (enter hex)", value: "custom" },
        ],
      },
      {
        type: (prev) => (prev === "custom" ? "text" : null),
        name: "customAccent",
        message: "Accent color (hex):",
        initial: "#8B0000",
        validate: (value) => /^#[0-9A-Fa-f]{6}$/.test(value) || "Enter a valid hex color (e.g., #8B0000)",
      },
      {
        type: "text",
        name: "twitter",
        message: "Twitter username (optional):",
        initial: "",
      },
      {
        type: "text",
        name: "instagram",
        message: "Instagram username (optional):",
        initial: "",
      },
      {
        type: "text",
        name: "linkedin",
        message: "LinkedIn username (optional):",
        initial: "",
      },
      {
        type: "confirm",
        name: "i18n",
        message: "Enable multi-language (ES/EN)?",
        initial: false,
      },
      {
        type: "confirm",
        name: "newsletter",
        message: "Enable newsletter?",
        initial: true,
      },
      {
        type: (prev) => (prev ? "select" : null),
        name: "newsletterProvider",
        message: "Newsletter provider:",
        choices: [
          { title: "Buttondown", value: "buttondown" },
          { title: "Brevo (ex-Sendinblue)", value: "brevo" },
          { title: "Mailchimp", value: "mailchimp" },
        ],
      },
    ],
    {
      onCancel: () => {
        console.log(red("\n  Cancelled.\n"));
        process.exit(1);
      },
    }
  );

  console.log();
  console.log(cyan("  Downloading template..."));

  try {
    const emitter = degit(TEMPLATE_REPO, { cache: false, force: true });
    await emitter.clone(targetDir);
  } catch (error) {
    console.log(red(`  Failed to download template: ${error.message}\n`));
    process.exit(1);
  }

  console.log(cyan("  Configuring blog..."));

  const configPath = path.join(targetDir, "blog.config.ts");
  let config = fs.readFileSync(configPath, "utf-8");

  // Update config values
  config = config.replace(/name: ".*"/, `name: "${answers.name}"`);
  config = config.replace(/tagline: ".*"/, `tagline: "${answers.tagline}"`);
  config = config.replace(/domain: ".*"/, `domain: "${answers.domain}"`);

  // Theme
  if (answers.theme === "custom" && answers.customAccent) {
    config = config.replace(
      /theme: \{[\s\S]*?preset:.*\n/,
      `theme: {\n    // preset: "wine",\n    custom: {\n      accent: "${answers.customAccent}",\n      accentHover: "${darkenColor(answers.customAccent)}",\n      accentDark: "${lightenColor(answers.customAccent)}",\n    },\n`
    );
  } else {
    config = config.replace(/preset: ".*"/, `preset: "${answers.theme}"`);
  }

  // Social
  if (answers.twitter) {
    config = config.replace(/twitter: ""/, `twitter: "${answers.twitter}"`);
  }
  if (answers.instagram) {
    config = config.replace(/instagram: ""/, `instagram: "${answers.instagram}"`);
  }
  if (answers.linkedin) {
    config = config.replace(/linkedin: ""/, `linkedin: "${answers.linkedin}"`);
  }

  // i18n
  if (answers.i18n) {
    config = config.replace(/i18n: \{[\s\S]*?enabled: false/, "i18n: {\n    enabled: true");
  }

  // Newsletter
  if (!answers.newsletter) {
    config = config.replace(/newsletter: \{[\s\S]*?enabled: true/, "newsletter: {\n    enabled: false");
  } else if (answers.newsletterProvider) {
    config = config.replace(/provider: ".*"/, `provider: "${answers.newsletterProvider}"`);
  }

  fs.writeFileSync(configPath, config);

  // Update welcome post title
  const welcomePath = path.join(targetDir, "src/content/posts/welcome.md");
  if (fs.existsSync(welcomePath)) {
    let welcome = fs.readFileSync(welcomePath, "utf-8");
    welcome = welcome.replace(/Bienvenido a tu nuevo blog/, `Bienvenido a ${answers.name}`);
    fs.writeFileSync(welcomePath, welcome);
  }

  console.log(cyan("  Installing dependencies..."));

  try {
    execSync("npm install", { cwd: targetDir, stdio: "ignore" });
  } catch {
    console.log(yellow("  Could not install dependencies. Run 'npm install' manually.\n"));
  }

  console.log();
  console.log(green("  Done! Your blog is ready.\n"));
  console.log(`  ${bold("Next steps:")}\n`);
  console.log(`    cd ${projectName}`);
  console.log(`    npm run dev\n`);

  if (answers.newsletter) {
    console.log(`  ${yellow("Don't forget to set environment variables:")}`);
    if (answers.newsletterProvider === "buttondown") {
      console.log(`    BUTTONDOWN_API_KEY`);
    } else if (answers.newsletterProvider === "brevo") {
      console.log(`    BREVO_API_KEY`);
      console.log(`    BREVO_LIST_ID`);
    } else if (answers.newsletterProvider === "mailchimp") {
      console.log(`    MAILCHIMP_API_KEY`);
      console.log(`    MAILCHIMP_LIST_ID`);
    }
    console.log();
  }

  if (answers.i18n) {
    console.log(`  ${yellow("For auto-translation, set:")}`);
    console.log(`    DEEPL_API_KEY\n`);
  }
}

function darkenColor(hex) {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.max(0, (num >> 16) - 40);
  const g = Math.max(0, ((num >> 8) & 0x00ff) - 40);
  const b = Math.max(0, (num & 0x0000ff) - 40);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

function lightenColor(hex) {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, (num >> 16) + 60);
  const g = Math.min(255, ((num >> 8) & 0x00ff) + 60);
  const b = Math.min(255, (num & 0x0000ff) + 60);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

main().catch(console.error);

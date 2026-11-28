# Where existing comment knowledge goes

Type: grilling
Status: open
Blocked by:

## Question

About 30 JS/TS files (core, web, mobile, theme incl. `tokens.ts` with ~35 comments, `metro.config.js`, `index.ts`, `css.d.ts`, tests) plus `styles.css`/`global.css` carry comments that the ban removes. For each kind (doc comments on core types and functions, design notes in theme tokens, config explanations like the Metro/pnpm note, JSX section labels like "Top bar"/"Hero", the Hermes `crypto` note now carried by a lint message), does the knowledge go to a README section, to clearer names in code, or nowhere? Which README sections receive it, and is any of it an ADR?

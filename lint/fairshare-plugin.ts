import { definePlugin, defineRule } from "vite-plus/lint/plugins";

const ruleList = String.raw`(\s+[A-Za-z@][\w@/-]*(\s*,\s*[A-Za-z@][\w@/-]*)*)?`;

const allowedDirectives = [
  new RegExp(String.raw`^\s*oxlint-(disable|disable-next-line|disable-line|enable)${ruleList}\s*$`),
  /^\s*@ts-expect-error\s*$/,
];

const tripleSlashReference = /^\/\s*<reference\s[^>]*\/>\s*$/;

const isAllowed = (comment: { type: string; value: string }) =>
  comment.type === "Shebang" ||
  allowedDirectives.some((re) => re.test(comment.value)) ||
  (comment.type === "Line" && tripleSlashReference.test(comment.value));

const noComments = defineRule({
  meta: {
    type: "suggestion",
    messages: {
      noComment:
        "Comments are not allowed. Put the knowledge in a name, a test, README.md, GLOSSARY.md or an ADR. Only bare oxlint-disable/enable, @ts-expect-error and /// <reference /> directives may stay.",
    },
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (isAllowed(comment)) continue;
          context.report({ loc: comment.loc, messageId: "noComment" });
        }
      },
    };
  },
});

export default definePlugin({
  meta: { name: "fairshare" },
  rules: { "no-comments": noComments },
});

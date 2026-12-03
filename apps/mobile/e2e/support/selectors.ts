import { $ } from "@wdio/globals";

const isIOS = () => driver.isIOS;

const quoted = (value: string) => `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;

const ios = (predicate: string) =>
  `-ios predicate string:visible == 1 AND accessible == 1 AND ${predicate}`;
const android = (selector: string) => `android=new UiSelector().${selector}`;

const regexLiteral = (value: string) => {
  if (/[\\\]^]/.test(value)) throw new Error(`byLabel can't match ${value} on Android`);
  return value.replace(/[.*+?${}()|[]/g, "[$&]");
};

const labelOrLabelWithValue = (label: string) => quoted(`^${regexLiteral(label)}(, .+)?$`);

export const byLabelSelector = (label: string) =>
  isIOS()
    ? ios(`label == ${quoted(label)}`)
    : android(`descriptionMatches(${labelOrLabelWithValue(label)})`);

export const byButtonSelector = (label: string) =>
  isIOS()
    ? ios(`type == "XCUIElementTypeButton" AND label == ${quoted(label)}`)
    : android(
        `className("android.widget.Button").descriptionMatches(${labelOrLabelWithValue(label)})`,
      );

export const byTextSelector = (text: string) =>
  isIOS()
    ? ios(
        `(label == ${quoted(text)} OR label BEGINSWITH ${quoted(`${text}, `)} OR label ENDSWITH ${quoted(`, ${text}`)} OR label CONTAINS ${quoted(`, ${text}, `)})`,
      )
    : android(`text(${quoted(text)})`);

export const byTextContainingSelector = (text: string) =>
  isIOS() ? ios(`label CONTAINS ${quoted(text)}`) : android(`textContains(${quoted(text)})`);

export const byLabel = (label: string) => $(byLabelSelector(label));
export const byButton = (label: string) => $(byButtonSelector(label));
export const byText = (text: string) => $(byTextSelector(text));
export const byTextContaining = (text: string) => $(byTextContainingSelector(text));

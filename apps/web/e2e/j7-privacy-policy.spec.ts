import { en, expect, startFrom, test } from "./support/journey";

test.use({ storageState: startFrom("lisbon") });

test("J7 privacy policy: reached from the app, in English and Greek, under the production CSP", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/");
  await page.getByRole("button", { name: en.deviceStorage.badge }).click();
  await page.getByRole("link", { name: en.privacy.link }).click();

  await expect(page).toHaveURL(/\/privacy\?lang=en$/);
  await expect(page.getByRole("heading", { level: 1, name: en.privacy.title })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: en.privacy.sections.hosting.title }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "dpa.gr" })).toHaveAttribute(
    "href",
    "https://www.dpa.gr",
  );

  await page.getByRole("link", { name: "Ελληνικά" }).click();
  await expect(page).toHaveURL(/\/privacy\?lang=el$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "el");
  await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(en.privacy.title);
  await expect(page.getByRole("link", { name: "Ελληνικά" })).toHaveAttribute(
    "aria-current",
    "true",
  );

  expect(errors).toEqual([]);
});

import {
  FIXTURE_NAMES,
  type FixtureName,
  buildState,
  fixtures,
  toPersisted,
} from "@tsepi/core/fixtures";
import { TsepiProvider, type StorageAdapter } from "@tsepi/core/react";
import { type ReactNode, useEffect, useState } from "react";
import { Linking } from "react-native";

const SEED_LINK = /^tsepi:\/\/e2e\/seed\?fixture=([\w-]+)$/;

const isFixtureName = (name: string): name is FixtureName =>
  (FIXTURE_NAMES as readonly string[]).includes(name);

export function seedFixtureFromUrl(url: string | null | undefined): FixtureName | null {
  const name = url?.match(SEED_LINK)?.[1];
  return name && isFixtureName(name) ? name : null;
}

export function E2ESeedProvider({
  storage,
  children,
}: {
  storage: StorageAdapter;
  children: ReactNode;
}) {
  const [generation, setGeneration] = useState<number | null>(null);

  useEffect(() => {
    const saveFixture = async (url: string | null | undefined) => {
      const fixture = seedFixtureFromUrl(url);
      if (!fixture) return false;
      await storage.save(toPersisted(buildState(fixtures[fixture])));
      return true;
    };
    void Linking.getInitialURL()
      .then(saveFixture)
      .finally(() => setGeneration((n) => n ?? 0));
    const sub = Linking.addEventListener("url", ({ url }) => {
      void saveFixture(url).then((saved) => saved && setGeneration((n) => (n ?? 0) + 1));
    });
    return () => sub.remove();
  }, [storage]);

  if (generation === null) return null;

  return (
    <TsepiProvider key={generation} storage={storage}>
      {children}
    </TsepiProvider>
  );
}

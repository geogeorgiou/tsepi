import type { ReactElement } from "react";
import { FlatList, View, type ListRenderItem } from "react-native";
import { useFloatingBar } from "../hooks/useFloatingBar";
import { H1 } from "./H1";

export interface TabListProps<T> {
  title: string;
  data: readonly T[];
  renderItem: ListRenderItem<T>;
  keyExtractor: (item: T) => string;
  ListEmptyComponent?: ReactElement;
}

export function TabList<T>({
  title,
  data,
  renderItem,
  keyExtractor,
  ListEmptyComponent,
}: TabListProps<T>) {
  const { contentPadding } = useFloatingBar();
  return (
    <FlatList
      data={data}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      contentContainerClassName="px-5 pt-4"
      contentContainerStyle={{ paddingBottom: contentPadding }}
      ListHeaderComponent={
        <View className="min-h-11 justify-center pb-4">
          <H1>{title}</H1>
        </View>
      }
      ListEmptyComponent={ListEmptyComponent}
    />
  );
}

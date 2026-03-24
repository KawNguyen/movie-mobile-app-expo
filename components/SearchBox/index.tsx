import { useCallback, useState } from "react";
import { Searchbar } from "react-native-paper";

interface SearchBoxProps {
  placeholder?: string;
  onSearch: (keyword: string) => void;
  isLoading?: boolean;
  defaultValue?: string;
}

export default function SearchBox({
  placeholder = "Tìm kiếm phim...",
  onSearch,
  isLoading = false,
  defaultValue = "",
}: SearchBoxProps) {
  const [keyword, setKeyword] = useState(defaultValue);

  const handleClear = useCallback(() => {
    setKeyword("");
    onSearch("");
  }, [onSearch]);

  const handleSearch = useCallback(() => {
    if (keyword.trim()) {
      onSearch(keyword.trim());
    }
  }, [keyword, onSearch]);

  return (
    <Searchbar
      placeholder={placeholder}
      onChangeText={setKeyword}
      value={keyword}
      onSubmitEditing={handleSearch}
      onClearIconPress={handleClear}
      loading={isLoading}
      editable={!isLoading}
      mode="bar"
      iconColor="#dc2626"
      placeholderTextColor="#737373"
      style={{
        backgroundColor: "#262626",
        borderRadius: 8,
      }}
      inputStyle={{
        color: "#ffffff",
        fontSize: 16,
      }}
    />
  );
}

// App.tsx
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StatusBar } from "expo-status-bar";

// =============================
// TYPES
// =============================
type MenuItem = {
  id: string;
  name: string;
  description: string;
  category: "Starters" | "Mains" | "Dessert" | "Drinks";
  price: number;
};

// =============================
// HOME SCREEN
// =============================
function HomeScreen({
  menuItems,
  onRemoveItem,
}: {
  menuItems: MenuItem[];
  onRemoveItem: (id: string) => void;
}) {
  return (
    <View style={[styles.container, { flex: 1 }]}>
      <Text style={styles.title}>Tonight's Dining Selection</Text>
      <Text style={styles.totalCount}>Total menu items: {menuItems.length}</Text>

      <FlatList
        data={menuItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={({ item }) => (
          <View style={[styles.itemCard, { flexDirection: "column" }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.itemName, { flexWrap: "wrap" }]}>{item.name}</Text>
              <Text style={styles.itemCategory}>{item.category}</Text>
              <Text style={styles.itemPrice}>R {item.price.toFixed(2)}</Text>
              <Text style={[styles.itemDescription, { flexWrap: "wrap" }]}>
                {item.description}
              </Text>
            </View>

            {/* Delete button */}
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() =>
                Alert.alert(
                  "Remove Dish",
                  `Are you sure you want to delete "${item.name}"?`,
                  [
                    { text: "Cancel", style: "cancel" },
                    {
                      text: "Delete",
                      style: "destructive",
                      onPress: () => onRemoveItem(item.id),
                    },
                  ]
                )
              }
            >
              <Text style={{ color: "#5a4309ff", fontWeight: "bold" }}>X</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No dishes added yet.</Text>
        }
      />
    </View>
  );
}

// =============================
// ADD DISH SCREEN
// =============================
function AddDishScreen({ onAddDish }: { onAddDish: (dish: MenuItem) => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<MenuItem["category"]>("Starters");
  const [priceText, setPriceText] = useState("");

  const handleAdd = () => {
    const price = Number(priceText);
    if (!name.trim() || isNaN(price) || price <= 0) {
      Alert.alert("Please fill in all fields correctly.");
      return;
    }

    const newDish: MenuItem = {
      id: Date.now().toString(),
      name: name.trim(),
      description: description.trim(),
      category,
      price,
    };

    onAddDish(newDish);
    setName("");
    setDescription("");
    setCategory("Starters");
    setPriceText("");
    Alert.alert("Dish added successfully!");
  };

  const categories: MenuItem["category"][] = [
    "Starters",
    "Mains",
    "Dessert",
    "Drinks",
  ];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Add New Dish</Text>

        <Text style={styles.label}>Dish Name</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Grilled Salmon"
          placeholderTextColor="#999"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Select Category</Text>
        <View style={styles.categoryButtons}>
          {categories.map((option) => (
            <TouchableOpacity
              key={option}
              style={[
                styles.categoryButton,
                category === option && styles.selectedCategoryButton,
              ]}
              onPress={() => setCategory(option)}
            >
              <Text
                style={
                  category === option
                    ? styles.selectedCategoryText
                    : styles.categoryText
                }
              >
                {option}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Price (R)</Text>
        <TextInput
          style={styles.input}
          placeholder="0.00"
          placeholderTextColor="#999"
          keyboardType="decimal-pad"
          value={priceText}
          onChangeText={setPriceText}
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, { height: 80 }]}
          multiline
          placeholder="Short description of the dish"
          placeholderTextColor="#999"
          value={description}
          onChangeText={setDescription}
        />

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => {
              setName("");
              setDescription("");
              setCategory("Starters");
              setPriceText("");
            }}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.saveButton]}
            onPress={handleAdd}
          >
            <Text style={styles.saveText}>Save</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// =============================
// FILTER SCREEN 
// =============================
function FilterScreen({ menuItems }: { menuItems: MenuItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState<
    MenuItem["category"] | "All"
  >("All");

  const filteredItems = useMemo(() => {
    if (selectedCategory === "All") return menuItems;
    return menuItems.filter((item) => item.category === selectedCategory);
  }, [menuItems, selectedCategory]);

  const filterOptions: (MenuItem["category"] | "All")[] = [
    "All",
    "Starters",
    "Mains",
    "Dessert",
    "Drinks",
  ];

  return (
    <View style={[styles.container, { flex: 1 }]}>
      <Text style={styles.title}>Filter by Category</Text>

      <View style={styles.filterRow}>
        {filterOptions.map((opt) => (
          <TouchableOpacity
            key={opt}
            style={[styles.pill, selectedCategory === opt && styles.pillActive]}
            onPress={() => setSelectedCategory(opt)}
          >
            <Text
              style={[
                styles.pillText,
                selectedCategory === opt && { color: "#000" },
              ]}
            >
              {opt}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {filteredItems.length === 0 ? (
        <Text style={styles.emptyText}>No dishes found for this category.</Text>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 100 }}
          renderItem={({ item }) => (
            <View style={[styles.itemCard, { flexDirection: "column" }]}>
              <Text style={[styles.itemName, { flexWrap: "wrap" }]}>{item.name}</Text>
              <Text style={styles.itemCategory}>{item.category}</Text>
              <Text style={styles.itemPrice}>R {item.price.toFixed(2)}</Text>
              <Text style={[styles.itemDescription, { flexWrap: "wrap" }]}>
                {item.description}
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

// =============================
// MAIN APP
// =============================
const Tab = createBottomTabNavigator();

export default function App() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  const addMenuItem = (item: MenuItem) => {
    setMenuItems((prev) => [item, ...prev]);
  };

  const removeMenuItem = (id: string) => {
    setMenuItems((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={{
          tabBarStyle: { backgroundColor: "#000" },
          headerStyle: { backgroundColor: "#000" },
          headerTintColor: "#5a4309ff",
          tabBarActiveTintColor: "#5a4309ff",
          tabBarInactiveTintColor: "#999",
        }}
      >
        <Tab.Screen name="Menu">
          {() => <HomeScreen menuItems={menuItems} onRemoveItem={removeMenuItem} />}
        </Tab.Screen>

        <Tab.Screen name="Add">
          {() => <AddDishScreen onAddDish={addMenuItem} />}
        </Tab.Screen>

        <Tab.Screen name="Filter">
          {() => <FilterScreen menuItems={menuItems} />}
        </Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );
}

// =============================
// STYLES
// =============================
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: "#000",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#5a4309ff",
    textAlign: "center",
    marginBottom: 12,
  },
  totalCount: {
    color: "#5a4309ff",
    textAlign: "center",
    marginBottom: 12,
    fontSize: 14,
  },
  itemCard: {
    backgroundColor: "#111",
    borderColor: "#5a4309ff",
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  itemName: { color: "#5a4309ff", fontSize: 18, fontWeight: "bold" },
  itemCategory: { color: "#ccc", marginTop: 4 },
  itemPrice: { color: "#00FF99", marginTop: 4, fontWeight: "700" },
  itemDescription: { color: "#ccc", marginTop: 6 },
  emptyText: { textAlign: "center", color: "#666", marginTop: 40 },
  label: {
    color: "#5a4309ff",
    fontWeight: "bold",
    marginBottom: 6,
    marginTop: 6,
  },
  input: {
    backgroundColor: "#111",
    color: "white",
    borderColor: "#5a4309ff",
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  categoryButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 12,
  },
  categoryButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#5a4309ff",
  },
  selectedCategoryButton: { backgroundColor: "#5a4309ff" },
  categoryText: { color: "#5a4309ff" },
  selectedCategoryText: { color: "#000", fontWeight: "bold" },
  buttonRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 6,
  },
  cancelButton: { backgroundColor: "#333" },
  saveButton: { backgroundColor: "#5a4309ff" },
  cancelText: { color: "white", fontWeight: "bold" },
  saveText: { color: "black", fontWeight: "bold" },
  deleteBtn: {
    height: 36,
    width: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#5a4309ff",
    marginTop: 8,
  },
  pill: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#5a4309ff",
    backgroundColor: "#111",
    marginRight: 8,
    marginBottom: 8,
  },
  pillActive: { backgroundColor: "#5a4309ff" },
  pillText: { color: "#5a4309ff" },
  filterRow: { flexDirection: "row", flexWrap: "wrap", marginBottom: 12 },
});


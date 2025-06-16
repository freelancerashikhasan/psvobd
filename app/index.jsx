import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, Alert, Image } from "react-native";
import { AppBar, HStack, IconButton, Button, ActivityIndicator } from "@react-native-material/core";
import Icon from "@expo/vector-icons/MaterialCommunityIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import axios from "axios";
import logo from '../assets/images/Logo.png';
const API_URL = "https://backend.psvobd.com/api"; 
const iconsMap = {
  users: "account-group",
  sales: "currency-usd",
  products: "cube-outline",
  orders: "clipboard-list-outline",
};

export default function index() {
  const router = useRouter();
  const [loggedIn, setLoggedIn] = useState(null);
  const [cards, setCards] = useState([]);

  useEffect(() => {
    const checkAuthToken = async () => {
      const token = await AsyncStorage.getItem("authToken");
      if (!token) {
        router.replace("/login");
      } else {
        setLoggedIn(true);
        fetchDashboardData(token);
      }
    };

    checkAuthToken();
  }, []);

  const fetchDashboardData = async (token) => {
    try {
      const response = await axios.get(`${API_URL}/user/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setCards(response.data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem("authToken");
    setLoggedIn(false);
    router.replace("/login");
  };

  if (loggedIn === null) {
    return (
      <View style={styles.container}>
        <Text>Checking authentication...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppBar
        title="Dashboard"
        leading={(props) => (
          <Image source={logo} style={styles.logo} />
        )}
        trailing={(props) => (
          <HStack>
            <IconButton
              icon={(props) => <Icon name="logout" {...props} />}
              onPress={handleLogout}
              {...props}
            />
          </HStack>
        )}
        style={styles.appBar}
      />

      {/* ✅ Main Content */}
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.cardContainer}>
          {cards.length > 0 ? (
            cards.map((card, index) => (
              <View key={index} style={styles.card}>
                <Icon name={iconsMap[card.icon] || "chart-bar"} size={40} color="#6200ea" />
                <Text style={styles.cardText}>{card.title}</Text>
                <Text style={styles.cardAmount}>{card.amount}</Text>
              </View>
            ))
          ) : (
            <ActivityIndicator size="large" />
          )}
        </View>
      </ScrollView>

      {/* ✅ Bottom Navigation */}
      <View style={styles.bottomNav}>
        <Button
          title=""
          variant="text"
          leading={() => (
            <View style={styles.navItem}>
              <Icon name="view-dashboard" size={22} color="#6200ea" />
              <Text style={styles.navText}>Dashboard</Text>
            </View>
          )}
          onPress={() => router.push("/")}
        />
        <Button
          title=""
          variant="text"
          leading={() => (
            <View style={styles.navItem}>
              <Icon name="chart-bar" size={22} color="#6200ea" />
              <Text style={styles.navText}>Trans</Text>
            </View>
          )}
          onPress={() => router.push("/home")}
        />
        <Button
          title=""
          variant="text"
          leading={() => (
            <View style={styles.navItem}>
              <Icon name="account-group" size={22} color="#6200ea" />
              <Text style={styles.navText}>Member</Text>
            </View>
          )}
          onPress={() => router.push("/member")}
        />
        <Button
          title=""
          variant="text"
          leading={() => (
            <View style={styles.navItem}>
              <Icon name="account" size={22} color="#6200ea" />
              <Text style={styles.navText}>Profile</Text>
            </View>
          )}
          onPress={() => router.push("/profile")}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  appBar: {
    backgroundColor: "#6200ea",
  },
  scrollContainer: {
    padding: 10,
  },
  cardContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 10,
  },
  logo: {
    width: 40,
    height: 40,
    alignSelf: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 50,
  },
  card: {
    width: "45%",
    backgroundColor: "#fff",
    padding: 20,
    margin: 5,
    borderRadius: 10,
    elevation: 3,
    alignItems: "center",
    justifyContent: "center",
    height: 120,
  },
  cardText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#6200ea",
    textAlign: "center",
  },
  cardAmount: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
    height: 70,
  },
  navItem: {
    width: 60,
    height: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  navText: {
    fontSize: 12,
    marginTop: 4,
    color: "#6200ea",
  },
});
import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, FlatList, ActivityIndicator } from "react-native";
import { AppBar, HStack, IconButton, Button } from "@react-native-material/core";
import Icon from "@expo/vector-icons/MaterialCommunityIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import axios from "axios";
import logo from '../assets/images/Logo.png';
import { Image } from "react-native";

const API_URL = "https://backend.psvobd.com/api"; // Replace with your API URL

export default function Home() {
  const router = useRouter();
  const [loggedIn, setLoggedIn] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuthToken = async () => {
      const token = await AsyncStorage.getItem("authToken");
      if (!token) {
        router.replace("/login");
      } else {
        setLoggedIn(true);
        fetchTransactions(token);
      }
    };

    checkAuthToken();
  }, []);

  const fetchTransactions = async (token) => {
    try {
      const response = await axios.get(`${API_URL}/user/deposit`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setTransactions(response.data);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    } finally {
      setLoading(false);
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
      {/* App Bar */}
      <AppBar
        title="Transactions"
        leading={(props) => (
          <Image source={logo} style={styles.logo} />
        )}
        trailing={(props) => (
          <HStack>
            <IconButton icon={(props) => <Icon name="logout" {...props} />} onPress={handleLogout} {...props} />
          </HStack>
        )}
        style={styles.appBar}
      />

      {/* Transaction List */}
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Transaction History</Text>

        {/* Header Row */}
        <View style={styles.headerRow}>
          <Text style={[styles.headerCell, { flex: 2 }]}>Account Name</Text>
          <Text style={[styles.headerCell, { flex: 2 }]}>Category</Text>
          <Text style={[styles.headerCell, { flex: 1 }]}>Debit</Text>
          <Text style={[styles.headerCell, { flex: 1 }]}>Credit</Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#6200ea" />
        ) : transactions.length > 0 ? (
          <FlatList
            data={transactions}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }) => (
              <View style={styles.transactionRow}>
                <Text style={[styles.cell, { flex: 2 }]}>{item.account.name}</Text>
                <Text style={[styles.cell, { flex: 2 }]}>
                  {item.receive_category?.name || item.expense_category?.name || "No Category"}
                </Text>
                <Text style={[styles.cell, styles.debit, { flex: 1 }]}>{item.debit || "-"}</Text>
                <Text style={[styles.cell, styles.credit, { flex: 1 }]}>{item.credit || "-"}</Text>
              </View>
            )}
            ListFooterComponent={() => (
              <View style={styles.footerRow}>
                <Text style={[styles.footerCell, { flex: 4 }]}>Total</Text>
                <Text style={[styles.footerCell, styles.debit, { flex: 1 }]}>
                  {transactions.reduce((sum, item) => sum + (parseFloat(item.debit) || 0), 0)}
                </Text>
                <Text style={[styles.footerCell, styles.credit, { flex: 1 }]}>
                  {transactions.reduce((sum, item) => sum + (parseFloat(item.credit) || 0), 0)}
                </Text>
              </View>
            )}
          />
        ) : (
          <Text style={styles.noDataText}>No transactions found.</Text>
        )}
      </ScrollView>



      {/* Bottom Navigation */}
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
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 10,
    textAlign: "center",
    color: "#6200ea",
  },
  transactionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 15,
    backgroundColor: "#fff",
    marginBottom: 5,
    borderRadius: 8,
    elevation: 3,
  },  
  logo: {
    width: 40,
    height: 40,
    alignSelf: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 50,
  },
  cell: {
    flex: 1,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "500",
  },
  debit: {
    color: "red",
  },
  credit: {
    color: "green",
  },
  noDataText: {
    textAlign: "center",
    fontSize: 16,
    color: "#888",
    marginTop: 20,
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
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#6200ea",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  headerCell: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#f5f5f5",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderTopWidth: 1,
    borderTopColor: "#ccc",
    marginTop: 5,
  },
  footerCell: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
});


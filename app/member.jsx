import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Image } from "react-native";
import { AppBar, HStack, IconButton, Button } from "@react-native-material/core";
import Icon from "@expo/vector-icons/MaterialCommunityIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import axios from "axios";
import logo from '../assets/images/Logo.png';

const API_URL = "https://backend.psvobd.com/api"; // Replace with your API URL

export default function Member() {
  const router = useRouter();
  const [loggedIn, setLoggedIn] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const checkAuthToken = async () => {
      const token = await AsyncStorage.getItem("authToken");
      if (!token) {
        router.replace("/login");
      } else {
        setLoggedIn(true);
        fetchMembers(token);
      }
    };

    checkAuthToken();
  }, []);

  const fetchMembers = async (token) => {
    try {
      const response = await axios.get(`${API_URL}/user/total-member`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMembers(response.data);
    } catch (error) {
      setError("Failed to load member data.");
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
      <AppBar
        title="Members"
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
      <Text style={styles.title}>Member List</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#6200ea" />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : (
        <FlatList
          data={members}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => (
            
            <View style={styles.card}>
              <Image 
                source={{ uri: item.image }} 
                style={styles.avatar} 
                onError={(e) => console.log('Image error:', e.nativeEvent.error)}
              />



              <View style={styles.cardContent}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.username}>@{item.username}</Text>
                <Text style={styles.info}>📞 {item.phone || "-"}</Text>
                <Text style={styles.info}>✉️ {item.email}</Text>
              </View>
            </View>
          )}
        />
      )}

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
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 10,
    textAlign: "center",
    color: "#6200ea",
  },
  logo: {
    width: 40,
    height: 40,
    alignSelf: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 50,
  },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: "center",
    elevation: 3,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
  },
  cardContent: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  username: {
    fontSize: 14,
    color: "#666",
  },
  info: {
    fontSize: 14,
    color: "#444",
  },
  errorText: {
    textAlign: "center",
    color: "red",
    fontSize: 16,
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
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#6200ea",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    marginBottom: 10,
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

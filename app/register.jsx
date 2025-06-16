import React, { useState, useEffect } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Text,
  ActivityIndicator,
  Image,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import logo from "../assets/images/Logo.png";

export default function register() {
  const [input, setInput] = useState({
    name: "",
    phone: "",
    email: "",
    username: "",
    password: "",
    address: "",
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Check if the user is already authenticated
  useEffect(() => {
    const checkAuth = async () => {
      const token = await AsyncStorage.getItem("authToken");
      if (token) {
        router.replace("/");
      }
    };

    checkAuth();
  }, []);

  const handleRegister = async () => {
    // Basic validation to ensure all fields are filled
    if (
      !input.name ||
      !input.phone ||
      !input.email ||
      !input.username ||
      !input.password ||
      !input.address
    ) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    setLoading(true);

    try {
      // Replace the URL below with your registration endpoint
      const response = await axios.post(
        "https://backend.psvobd.com/api/register",
        input
      );

      // Assuming your API returns a token upon successful registration
      if (response.data.token) {
        await AsyncStorage.setItem("authToken", response.data.token);
        router.replace("/");
      } else {
        Alert.alert("Error", "Registration failed");
      }
    } catch (error) {
      console.error("Registration error:", error);
      Alert.alert("Error", "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image source={logo} style={styles.logo} />
      <Text style={styles.title}>Registration Form</Text>
      <TextInput
        style={styles.input}
        placeholder="Name*"
        value={input.name}
        onChangeText={(text) => setInput({ ...input, name: text })}
      />
      <TextInput
        style={styles.input}
        placeholder="Phone*"
        value={input.phone}
        onChangeText={(text) => setInput({ ...input, phone: text })}
        keyboardType="phone-pad"
      />
      <TextInput
        style={styles.input}
        placeholder="Email Address*"
        value={input.email}
        onChangeText={(text) => setInput({ ...input, email: text })}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Username*"
        value={input.username}
        onChangeText={(text) => setInput({ ...input, username: text })}
      />
      <TextInput
        style={styles.input}
        placeholder="Password*"
        value={input.password}
        onChangeText={(text) => setInput({ ...input, password: text })}
        secureTextEntry
      />
      <TextInput
        style={styles.input}
        placeholder="Address*"
        value={input.address}
        onChangeText={(text) => setInput({ ...input, address: text })}
      />
      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Register</Text>
      </TouchableOpacity>
      <Text style={styles.loginText}>
        Already have an account?{" "}
        <Text style={styles.loginLink} onPress={() => router.push("/login")}>
          Login here
        </Text>
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#f5f5f5",
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    width: 150,
    height: 150,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    color: "#085830",
    marginBottom: 20,
  },
  input: {
    height: 56,
    width: "100%",
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 15,
    paddingHorizontal: 10,
    backgroundColor: "#fff",
  },
  button: {
    height: 56,
    width: "100%",
    backgroundColor: "#085830",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 6,
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
  },
  loginText: {
    marginTop: 15,
    fontSize: 14,
    color: "#444",
    textAlign: "center",
  },
  loginLink: {
    color: "#085830",
    fontWeight: "bold",
  },
});

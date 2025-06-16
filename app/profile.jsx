import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Button,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import axios from "axios";
import { launchImageLibrary } from "react-native-image-picker";
import { AppBar, HStack, IconButton } from "@react-native-material/core";
import Icon from "@expo/vector-icons/MaterialCommunityIcons";
import logo from '../assets/images/Logo.png';

const API_URL = "https://backend.psvobd.com/api";

export default function Profile() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const token = await AsyncStorage.getItem("authToken");
      if (!token) {
        router.replace("/login");
      }
      try {

        const response = await axios.get(`${API_URL}/user`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setUser(response.data.member);
        setFormData(response.data.member);
        setPreviewImage(response.data.member.image);
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImagePick = async () => {
    const options = { mediaType: "photo", quality: 0.5 };

    launchImageLibrary(options, (response) => {
      if (response.didCancel) {
        console.log("User canceled image picker");
      } else if (response.error) {
        console.log("ImagePicker Error:", response.error);
      } else {
        setPreviewImage(response.assets[0].uri);
        setFormData((prev) => ({ ...prev, image: response.assets[0].uri }));
      }
    });
  };

  const handleUpdate = async () => {
    setUploading(true);
    setError("");
    const token = await AsyncStorage.getItem("authToken");

    let updatedData = { ...formData };

    if (formData.image !== user.image) {
      const imageData = new FormData();
      imageData.append("file", {
        uri: formData.image,
        name: "profile.jpg",
        type: "image/jpeg",
      });

      try {
        const uploadRes = await axios.post(`${API_URL}/user/profile/edit`, imageData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
        updatedData.image = uploadRes.data.url;
      } catch (error) {
        setError("Image upload failed");
        setUploading(false);
        return;
      }
    }

    try {
      await axios.put(`${API_URL}/user/profile`, updatedData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(updatedData);
      setIsEditMode(false);
    } catch (error) {
      setError("Update failed, please try again.");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#6200ea" />;
  }

  return (
    <View style={styles.container}>
      {/* ✅ AppBar */}
      <AppBar
        title="Profile"
        leading={(props) => (
          <IconButton icon={(props) => <Icon name="arrow-left" {...props} />} onPress={() => router.back()} {...props} />
        )}
        trailing={(props) => (
          <HStack>
            <IconButton icon={(props) => <Icon name="logout" {...props} />} onPress={() => router.replace("/login")} {...props} />
          </HStack>
        )}
        style={styles.appBar}
      />

      {/* ✅ Main Content */}
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>{isEditMode ? "Edit Profile" : "My Profile"}</Text>

        <TouchableOpacity onPress={handleImagePick}>
          <Image source={{ uri: previewImage || "https://via.placeholder.com/150" }} style={styles.profileImage} />
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          value={formData.name}
          onChangeText={(text) => handleChange("name", text)}
          editable={isEditMode}
          placeholder="Full Name"
        />
        <TextInput
          style={styles.input}
          value={formData.email}
          onChangeText={(text) => handleChange("email", text)}
          editable={isEditMode}
          placeholder="Email"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          value={formData.phone}
          onChangeText={(text) => handleChange("phone", text)}
          editable={isEditMode}
          placeholder="Phone"
          keyboardType="phone-pad"
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {/* {isEditMode ? (
          <Button title={uploading ? "Updating..." : "Save Changes"} onPress={handleUpdate} disabled={uploading} />
        ) : (
          <Button title="Edit Profile" onPress={() => setIsEditMode(true)} />
        )} */}
      </ScrollView>

      {/* ✅ Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push("/")}>
          <Icon name="view-dashboard" size={24} color="#6200ea" />
          <Text style={styles.navText}>Dashboard</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push("/home")}>
          <Icon name="chart-bar" size={24} color="#6200ea" />
          <Text style={styles.navText}>Trans</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push("/member")}>
          <Icon name="chart-bar" size={24} color="#6200ea" />
          <Text style={styles.navText}>Member</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push("/profile")}>
          <Icon name="account" size={24} color="#6200ea" />
          <Text style={styles.navText}>Profile</Text>
        </TouchableOpacity>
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
    padding: 20,
    alignItems: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#6200ea",
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 20,
  },
  input: {
    width: "100%",
    padding: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    marginBottom: 10,
    backgroundColor: "#fff",
    height: 55,
    backgroundColor: "#6200EA",
    color: "#fff",
    textAlign:'center',
    fontSize: 18,
    fontWeight: '600'
  },
  error: {
    color: "red",
    marginBottom: 10,
  },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#fff",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: "#ddd",
  },
  navItem: {
    alignItems: "center",
  },
  navText: {
    fontSize: 12,
    color: "#6200ea",
  },
});

import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, Image, StyleSheet,
  ActivityIndicator, Alert, ScrollView
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';

const BACKEND_URL = 'http://192.168.1.33:5000';

export default function UploadScreen({ navigation }) {
  const [image, setImage] = useState(null);
  const [scanning, setScanning] = useState(false);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission Required', 'Please allow access to your photo library.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 1,
      base64: true,
    });
    if (!result.canceled) {
      setImage(result.assets[0]);
    }
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission Required', 'Please allow camera access.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: false,
      quality: 1,
      base64: true,
    });
    if (!result.canceled) {
      setImage(result.assets[0]);
    }
  };

  const scanImage = async () => {
    if (!image) return;
    setScanning(true);
    try {
      const base64 = image.base64;

      if (!base64) {
        Alert.alert('Error', 'Could not read image data. Please try again.');
        setScanning(false);
        return;
      }

      const response = await fetch(`${BACKEND_URL}/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64 }),
      });
      const data = await response.json();
      if (data.success) {
        navigation.navigate('Result', { scanResult: data.scan_result, imageUri: image.uri });
      } else {
        Alert.alert('Scan Failed', data.error || 'Unknown error');
      }
    } catch (err) {
      Alert.alert('Connection Error', `Could not reach backend.\n\nMake sure:\n• Backend is running\n• IP is correct in UploadScreen.js\n\n${err.message}`);
    } finally {
      setScanning(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Upload an Image</Text>
      <Text style={styles.subtitle}>Select or capture an image to analyze</Text>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.pickBtn} onPress={pickImage}>
          <Text style={styles.btnText}>📁 Gallery</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.pickBtn} onPress={takePhoto}>
          <Text style={styles.btnText}>📷 Camera</Text>
        </TouchableOpacity>
      </View>

      {image ? (
        <View style={styles.previewBox}>
          <Image source={{ uri: image.uri }} style={styles.preview} resizeMode="contain" />
          <Text style={styles.imageName}>
            {image.fileName || 'Selected Image'} — {image.fileSize ? (image.fileSize / 1024).toFixed(1) + ' KB' : ''}
          </Text>
        </View>
      ) : (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderIcon}>🖼️</Text>
          <Text style={styles.placeholderText}>No image selected</Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.scanBtn, (!image || scanning) && styles.scanBtnDisabled]}
        onPress={scanImage}
        disabled={!image || scanning}
      >
        {scanning ? (
          <ActivityIndicator color="#0f0f0f" />
        ) : (
          <Text style={styles.scanBtnText}>⚡ Scan Image</Text>
        )}
      </TouchableOpacity>

      {scanning && <Text style={styles.scanningText}>Analyzing image...</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f0f' },
  content: { padding: 24, alignItems: 'center' },
  title: { fontSize: 26, fontWeight: '800', color: '#ffffff', marginTop: 20 },
  subtitle: { fontSize: 14, color: '#666', marginTop: 6, marginBottom: 24 },
  buttonRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  pickBtn: {
    backgroundColor: '#1a1a1a', borderWidth: 1, borderColor: '#333',
    paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12,
  },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  previewBox: { width: '100%', alignItems: 'center', marginBottom: 24 },
  preview: { width: '100%', height: 280, borderRadius: 16, backgroundColor: '#1a1a1a' },
  imageName: { color: '#888', fontSize: 12, marginTop: 8 },
  placeholder: {
    width: '100%', height: 200, borderRadius: 16,
    backgroundColor: '#1a1a1a', borderWidth: 1, borderColor: '#2a2a2a',
    alignItems: 'center', justifyContent: 'center', marginBottom: 24,
  },
  placeholderIcon: { fontSize: 40 },
  placeholderText: { color: '#444', marginTop: 8, fontSize: 14 },
  scanBtn: {
    backgroundColor: '#00ff88', paddingHorizontal: 48,
    paddingVertical: 16, borderRadius: 50, width: '100%', alignItems: 'center',
  },
  scanBtnDisabled: { backgroundColor: '#1a3a2a', opacity: 0.5 },
  scanBtnText: { color: '#0f0f0f', fontWeight: '800', fontSize: 17 },
  scanningText: { color: '#00ff88', marginTop: 16, fontSize: 13 },
});

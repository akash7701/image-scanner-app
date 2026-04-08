import React from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  Image, TouchableOpacity
} from 'react-native';

export default function ResultScreen({ route, navigation }) {
  const { scanResult, imageUri } = route.params;
  const { metadata, color_analysis, exif, scan_timestamp } = scanResult;

  const Section = ({ title, children }) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );

  const Row = ({ label, value }) => (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Image source={{ uri: imageUri }} style={styles.thumbnail} resizeMode="cover" />

      <View style={styles.badge}>
        <Text style={styles.badgeText}>✅ Scan Complete</Text>
        <Text style={styles.timestamp}>{scan_timestamp}</Text>
      </View>

      <Section title="📐 Image Metadata">
        <Row label="Dimensions" value={`${metadata.width_px} × ${metadata.height_px} px`} />
        <Row label="Aspect Ratio" value={String(metadata.aspect_ratio)} />
        <Row label="Color Mode" value={metadata.mode} />
        <Row label="Format" value={metadata.format} />
        <Row label="File Size" value={`${metadata.file_size_kb} KB`} />
        <Row label="Total Pixels" value={metadata.total_pixels.toLocaleString()} />
      </Section>

      <Section title="🎨 Color Analysis">
        <View style={styles.colorBox}>
          <View style={[styles.colorSwatch, { backgroundColor: color_analysis.dominant_color_hex }]} />
          <View>
            <Text style={styles.colorHex}>{color_analysis.dominant_color_hex.toUpperCase()}</Text>
            <Text style={styles.colorRgb}>RGB({color_analysis.dominant_color_rgb.join(', ')})</Text>
          </View>
        </View>
        <Row label="Brightness" value={`${color_analysis.brightness_score} (${color_analysis.brightness_label})`} />
        <Row label="Contrast Score" value={String(color_analysis.contrast_score)} />
        {Object.entries(color_analysis.channels).map(([name, stats]) => (
          <View key={name} style={styles.channelBlock}>
            <Text style={styles.channelTitle}>{name} Channel</Text>
            <Row label="Mean" value={String(stats.mean)} />
            <Row label="Std Dev" value={String(stats.std_dev)} />
            <Row label="Range" value={`${stats.min} – ${stats.max}`} />
          </View>
        ))}
      </Section>

      <Section title="📷 EXIF Data">
        {Object.keys(exif).length === 0 ? (
          <Text style={styles.noData}>No EXIF data available</Text>
        ) : (
          Object.entries(exif).map(([key, val]) => (
            <Row key={key} label={key} value={String(val)} />
          ))
        )}
      </Section>

      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.backBtnText}>← Scan Another Image</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f0f' },
  content: { padding: 20 },
  thumbnail: { width: '100%', height: 180, borderRadius: 16, marginBottom: 16, backgroundColor: '#1a1a1a' },
  badge: {
    backgroundColor: '#0a2a1a', borderWidth: 1, borderColor: '#00ff8833',
    borderRadius: 12, padding: 14, marginBottom: 20, alignItems: 'center',
  },
  badgeText: { color: '#00ff88', fontWeight: '700', fontSize: 16 },
  timestamp: { color: '#555', fontSize: 12, marginTop: 4 },
  section: {
    backgroundColor: '#141414', borderRadius: 16,
    padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#222',
  },
  sectionTitle: { color: '#fff', fontWeight: '800', fontSize: 16, marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#1e1e1e' },
  label: { color: '#888', fontSize: 13, flex: 1 },
  value: { color: '#fff', fontSize: 13, fontWeight: '600', flex: 1, textAlign: 'right' },
  colorBox: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 12, padding: 10, backgroundColor: '#0f0f0f', borderRadius: 10 },
  colorSwatch: { width: 48, height: 48, borderRadius: 10, borderWidth: 1, borderColor: '#333' },
  colorHex: { color: '#fff', fontWeight: '700', fontSize: 16 },
  colorRgb: { color: '#888', fontSize: 12 },
  channelBlock: { backgroundColor: '#0f0f0f', borderRadius: 10, padding: 10, marginTop: 10 },
  channelTitle: { color: '#00ff88', fontWeight: '700', fontSize: 13, marginBottom: 6 },
  noData: { color: '#555', fontStyle: 'italic', textAlign: 'center', paddingVertical: 8 },
  backBtn: {
    marginTop: 8, marginBottom: 32, borderWidth: 1, borderColor: '#00ff8855',
    borderRadius: 50, padding: 16, alignItems: 'center',
  },
  backBtnText: { color: '#00ff88', fontWeight: '700', fontSize: 15 },
});
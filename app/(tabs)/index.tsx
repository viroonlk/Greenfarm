// app/(tabs)/index.tsx
import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Alert, RefreshControl } from 'react-native';
import { useFocusEffect } from 'expo-router'; // สำคัญ! โหลดข้อมูลใหม่ทุกครั้งที่กลับมาหน้านี้
import { FontAwesome5 } from '@expo/vector-icons';
import { initDatabase, getChemicals, getPlots, getLastSpray, addSprayLog, checkRotationSafety } from '../../services/database';
import { Chemical, Plot, SprayLog } from '../../types';

export default function Dashboard() {
  const [chemicals, setChemicals] = useState<Chemical[]>([]);
  const [plot, setPlot] = useState<Plot | null>(null);
  const [lastLog, setLastLog] = useState<SprayLog | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // โหลดข้อมูลทุกครั้งที่เข้าหน้านี้
  useFocusEffect(
    useCallback(() => {
      initDatabase();
      loadData();
    }, [])
  );

  const loadData = () => {
    setChemicals(getChemicals());
    const allPlots = getPlots();
    if (allPlots.length > 0) {
      setPlot(allPlots[0]);
      setLastLog(getLastSpray(allPlots[0].id));
    }
    setRefreshing(false);
  };

  const handleSpray = (chemId: number) => {
    if (!plot) return;
    const result = checkRotationSafety(plot.id, chemId);

    if (result.isSafe) {
      Alert.alert("✅ ผ่านฉลุย", result.message, [
        { text: "บันทึกทันที", onPress: () => { addSprayLog(plot.id, chemId); loadData(); } }
      ]);
    } else {
      Alert.alert("⛔ อันตราย!", result.message + "\n\nยืนยันจะใช้ซ้ำหรือไม่?", [
        { text: "เปลี่ยนยา", style: "cancel" },
        { text: "ยืนยัน (ไม่แนะนำ)", style: "destructive", onPress: () => { addSprayLog(plot.id, chemId); loadData(); } }
      ]);
    }
  };

  return (
    <ScrollView 
      style={styles.container} 
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadData} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>สวัสดี, ชาวสวน 👨‍🌾</Text>
          <Text style={styles.date}>{new Date().toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
        </View>
        <View style={styles.weatherIcon}>
          <FontAwesome5 name="cloud-sun" size={32} color="#F9A825" />
          <Text style={{fontSize:12, color:'#666'}}>32°C</Text>
        </View>
      </View>

      {/* Status Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <FontAwesome5 name="seedling" size={20} color="#2E7D32" />
          <Text style={styles.cardTitle}> สถานะแปลง: {plot?.name || '...'}</Text>
        </View>

        {lastLog ? (
          <View style={styles.statusContainer}>
            <View style={{flex:1}}>
              <Text style={styles.label}>ฉีดล่าสุดเมื่อ:</Text>
              <Text style={styles.value}>{new Date(lastLog.spray_date).toLocaleDateString('th-TH')}</Text>
              <Text style={styles.chemName}>{lastLog.chemical_name}</Text>
            </View>
            {/* Big MoA Badge */}
            <View style={[styles.moaBadgeBig, { backgroundColor: lastLog.risk_color }]}>
              <Text style={styles.moaTitle}>กลุ่ม</Text>
              <Text style={styles.moaNumber}>{lastLog.moa_code}</Text>
            </View>
          </View>
        ) : (
          <Text style={{color: '#999', fontStyle: 'italic', padding: 20}}>ยังไม่มีประวัติการฉีดพ่น</Text>
        )}
      </View>

      {/* Quick Action: Select Chemical */}
      <Text style={styles.sectionTitle}>🧪 เลือกยาที่จะฉีดวันนี้</Text>
      <View style={styles.grid}>
        {chemicals.map((chem) => (
          <TouchableOpacity 
            key={chem.id} 
            style={[styles.chemButton, { borderLeftColor: chem.risk_color }]}
            onPress={() => handleSpray(chem.id)}
          >
            <View style={[styles.miniBadge, { backgroundColor: chem.risk_color }]}>
              <Text style={styles.miniBadgeText}>{chem.moa_group_code}</Text>
            </View>
            <View>
              <Text style={styles.chemButtonTitle}>{chem.thai_name}</Text>
              <Text style={styles.chemButtonSub}>{chem.common_name}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
      <View style={{height: 40}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5', padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, marginTop: 10 },
  greeting: { fontSize: 24, fontWeight: 'bold', color: '#2E7D32' },
  date: { fontSize: 14, color: '#666' },
  weatherIcon: { alignItems: 'center' },
  
  card: { backgroundColor: 'white', borderRadius: 16, padding: 20, elevation: 4, marginBottom: 25 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, borderBottomWidth: 1, borderBottomColor: '#EEE', paddingBottom: 10 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginLeft: 10 },
  
  statusContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 14, color: '#888' },
  value: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 5 },
  chemName: { fontSize: 20, fontWeight: 'bold', color: '#2E7D32' },
  
  moaBadgeBig: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', elevation: 2 },
  moaTitle: { color: 'white', fontSize: 12, opacity: 0.9 },
  moaNumber: { color: 'white', fontSize: 32, fontWeight: 'bold' },

  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: '#444' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  chemButton: { 
    width: '48%', backgroundColor: 'white', padding: 12, borderRadius: 12, marginBottom: 12, 
    elevation: 2, borderLeftWidth: 5, flexDirection: 'row', alignItems: 'center'
  },
  chemButtonTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  chemButtonSub: { fontSize: 10, color: '#888' },
  miniBadge: { width: 30, height: 30, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  miniBadgeText: { color: 'white', fontWeight: 'bold', fontSize: 12 }
});
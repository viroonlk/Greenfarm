// app/(tabs)/history.tsx
import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View, FlatList } from 'react-native';
import { useFocusEffect } from 'expo-router';
import * as SQLite from 'expo-sqlite';
import { SprayLog } from '../../types';

// เราต้องเขียน Query ดึงประวัติทั้งหมดเพิ่มตรงนี้ (หรือไปเพิ่มใน database.ts ก็ได้ แต่นี่เขียนสดให้เลย)
const db = SQLite.openDatabaseSync('green_farm_v1.db');

export default function History() {
  const [logs, setLogs] = useState<SprayLog[]>([]);

  useFocusEffect(
    useCallback(() => {
      // ดึงข้อมูล 50 รายการล่าสุด
      const result = db.getAllSync<SprayLog>(`
        SELECT s.*, c.thai_name as chemical_name, c.moa_group_code as moa_code, m.risk_color
        FROM spray_logs s
        JOIN chemicals c ON s.chemical_id = c.id
        JOIN moa_groups m ON c.moa_group_code = m.code
        ORDER BY s.spray_date DESC
        LIMIT 50
      `);
      setLogs(result);
    }, [])
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>🕰️ ประวัติการฉีดพ่น</Text>
      <FlatList
        data={logs}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.logItem}>
            {/* เส้น Time Line */}
            <View style={styles.timeline}>
              <View style={[styles.dot, { backgroundColor: item.risk_color }]} />
              <View style={styles.line} />
            </View>
            
            <View style={styles.content}>
              <Text style={styles.date}>{new Date(item.spray_date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute:'2-digit' })}</Text>
              <View style={styles.card}>
                <View style={{flexDirection:'row', justifyContent:'space-between'}}>
                  <Text style={styles.chemName}>{item.chemical_name}</Text>
                  <Text style={[styles.groupText, {color: item.risk_color}]}>กลุ่ม {item.moa_code}</Text>
                </View>
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={{textAlign:'center', marginTop:50, color:'#999'}}>ไม่มีประวัติ</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF', padding: 20 },
  header: { fontSize: 24, fontWeight: 'bold', color: '#2E7D32', marginBottom: 20, marginTop: 10 },
  logItem: { flexDirection: 'row', marginBottom: 0 },
  timeline: { alignItems: 'center', width: 30 },
  dot: { width: 14, height: 14, borderRadius: 7, zIndex: 1 },
  line: { width: 2, flex: 1, backgroundColor: '#EEE', marginTop: -2 },
  content: { flex: 1, paddingBottom: 20 },
  date: { fontSize: 12, color: '#888', marginBottom: 4 },
  card: { backgroundColor: '#F9F9F9', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#EEE' },
  chemName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  groupText: { fontWeight: 'bold' }
});
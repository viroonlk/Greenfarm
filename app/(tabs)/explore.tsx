// app/(tabs)/explore.tsx
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList, TextInput } from 'react-native';
import { getChemicals } from '../../services/database';
import { Chemical } from '../../types';
import { FontAwesome5 } from '@expo/vector-icons';

export default function Explore() {
  const [chemicals, setChemicals] = useState<Chemical[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setChemicals(getChemicals());
  }, []);

  const filtered = chemicals.filter(c => 
    c.thai_name.includes(search) || c.common_name.toLowerCase().includes(search.toLowerCase()) || c.moa_group_code.includes(search)
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>📚 คลังข้อมูลยา</Text>
      
      {/* Search Bar */}
      <View style={styles.searchBox}>
        <FontAwesome5 name="search" size={16} color="#888" style={{marginRight: 10}} />
        <TextInput 
          placeholder="ค้นหาชื่อยา หรือ กลุ่มยา..." 
          style={styles.input} 
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <View style={[styles.badge, { backgroundColor: item.risk_color }]}>
              <Text style={styles.badgeText}>{item.moa_group_code}</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.name}>{item.thai_name}</Text>
              <Text style={styles.common}>{item.common_name}</Text>
            </View>
            <Text style={styles.phi}>ปลอดภัยใน {item.phi_days} วัน</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF', padding: 20 },
  header: { fontSize: 24, fontWeight: 'bold', color: '#2E7D32', marginBottom: 20, marginTop: 10 },
  searchBox: { flexDirection: 'row', backgroundColor: '#F0F0F0', padding: 12, borderRadius: 10, alignItems: 'center', marginBottom: 20 },
  input: { flex: 1, fontSize: 16 },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#EEE' },
  badge: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  badgeText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: 'bold' },
  common: { fontSize: 14, color: '#666' },
  phi: { fontSize: 12, color: '#2E7D32', backgroundColor: '#E8F5E9', padding: 4, borderRadius: 4 }
});
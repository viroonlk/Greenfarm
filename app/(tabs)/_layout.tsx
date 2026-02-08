// app/(tabs)/_layout.tsx
import React from 'react';
import { Tabs } from 'expo-router';
import { FontAwesome5 } from '@expo/vector-icons'; // ใช้ไอคอนสวยๆ

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ 
      tabBarActiveTintColor: '#2E7D32', // สีเขียวเกษตรเมื่อกดเลือก
      headerShown: false, // ปิดหัวข้อ default ของ Expo
      tabBarStyle: { height: 65, paddingBottom: 10, paddingTop: 10 } // เพิ่มความสูงให้กดง่าย
    }}>
      {/* 1. หน้าหลัก */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'หน้าหลัก',
          tabBarIcon: ({ color }) => <FontAwesome5 name="home" size={24} color={color} />,
        }}
      />
      
      {/* 2. หน้าความรู้ (แก้จาก explore) */}
      <Tabs.Screen
        name="explore"
        options={{
          title: 'คลังยา',
          tabBarIcon: ({ color }) => <FontAwesome5 name="book-open" size={24} color={color} />,
        }}
      />

      {/* 3. หน้าประวัติ (เดี๋ยวเราสร้างไฟล์นี้เพิ่ม) */}
      <Tabs.Screen
        name="history"
        options={{
          title: 'ประวัติ',
          tabBarIcon: ({ color }) => <FontAwesome5 name="history" size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}
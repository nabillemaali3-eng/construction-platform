import { useEffect, useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  ActivityIndicator, TouchableOpacity,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '../../lib/auth-context'
import { apiFetch } from '../../lib/api'

interface KpiData {
  totalProjects: number
  activeTasks: number
  openPunchItems: number
  pendingRfis: number
  todayPours: number
}

export default function HomeScreen() {
  const { user } = useAuth()
  const [kpi, setKpi] = useState<KpiData | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  async function loadKpi() {
    try {
      const res = await apiFetch<{ data: KpiData }>('/api/v1/dashboard/kpi')
      setKpi(res.data)
    } catch { /* ignore */ }
  }

  useEffect(() => { loadKpi() }, [])

  async function onRefresh() {
    setRefreshing(true)
    await loadKpi()
    setRefreshing(false)
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>
          Welcome, {user?.firstName ?? 'User'}
        </Text>
        <Text style={styles.subtitle}>Today's overview</Text>
      </View>

      <View style={styles.grid}>
        <StatCard icon="folder-outline" label="Projects" value={kpi?.totalProjects} color="#3B82F6" />
        <StatCard icon="checkbox" label="Active Tasks" value={kpi?.activeTasks} color="#10B981" />
        <StatCard icon="warning" label="Punch Items" value={kpi?.openPunchItems} color="#F59E0B" />
        <StatCard icon="chatbubbles" label="Pending RFIs" value={kpi?.pendingRfis} color="#8B5CF6" />
        <StatCard icon="water" label="Today Pours" value={kpi?.todayPours} color="#06B6D4" />
      </View>

      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionRow}>
          <QuickAction icon="add-circle" label="New Punch" color="#F59E0B" />
          <QuickAction icon="document-text" label="Daily Report" color="#3B82F6" />
          <QuickAction icon="camera" label="Take Photo" color="#10B981" />
        </View>
      </View>
    </ScrollView>
  )
}

function StatCard({ icon, label, value, color }: { icon: any; label: string; value?: number | null; color: string }) {
  return (
    <View style={[styles.card, { borderLeftColor: color }]}>
      <Ionicons name={icon} size={22} color={color} />
      <Text style={styles.cardValue}>{value ?? '-'}</Text>
      <Text style={styles.cardLabel}>{label}</Text>
    </View>
  )
}

function QuickAction({ icon, label, color }: { icon: any; label: string; color: string }) {
  return (
    <TouchableOpacity style={styles.actionBtn}>
      <Ionicons name={icon} size={28} color={color} />
      <Text style={styles.actionLabel}>{label}</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  header: { padding: 20, paddingTop: 12 },
  greeting: { fontSize: 24, fontWeight: '700', color: '#1F2937' },
  subtitle: { fontSize: 14, color: '#6B7280', marginTop: 4 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    gap: 12,
  },
  card: {
    width: '46%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardValue: { fontSize: 28, fontWeight: '700', color: '#1F2937', marginTop: 8 },
  cardLabel: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  quickActions: { padding: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#1F2937', marginBottom: 12 },
  actionRow: { flexDirection: 'row', gap: 16 },
  actionBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  actionLabel: { fontSize: 12, color: '#6B7280', marginTop: 8, textAlign: 'center' },
})

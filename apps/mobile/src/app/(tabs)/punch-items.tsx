import { useEffect, useState } from 'react'
import {
  View, Text, StyleSheet, FlatList, RefreshControl,
  ActivityIndicator, TouchableOpacity,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { apiFetch } from '../../lib/api'

interface PunchItem {
  id: string
  title: string
  severity: string
  status: string
  location: string | null
  createdAt: string
}

const severityColors: Record<string, string> = {
  critical: '#DC2626',
  major: '#F59E0B',
  minor: '#3B82F6',
}

const statusColors: Record<string, string> = {
  open: '#EF4444',
  in_progress: '#3B82F6',
  resolved: '#10B981',
  closed: '#9CA3AF',
}

export default function PunchItemsScreen() {
  const [items, setItems] = useState<PunchItem[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [filter, setFilter] = useState<string | null>(null)

  async function loadItems() {
    try {
      const params = filter ? `?status=${filter}` : ''
      const res = await apiFetch<{ data: PunchItem[] }>(`/api/v1/punch-items${params}`)
      setItems(res.data)
    } catch { /* ignore */ }
    setLoading(false)
  }

  useEffect(() => { loadItems() }, [filter])

  async function onRefresh() {
    setRefreshing(true)
    await loadItems()
    setRefreshing(false)
  }

  const filters = ['open', 'in_progress', 'resolved', 'closed']

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterChip, !filter && styles.filterActive]}
          onPress={() => setFilter(null)}
        >
          <Text style={[styles.filterText, !filter && styles.filterTextActive]}>All</Text>
        </TouchableOpacity>
        {filters.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.replace('_', ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={items.length === 0 ? styles.empty : styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No punch items found</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
              <View style={[styles.severityBadge, { backgroundColor: severityColors[item.severity] ?? '#6B7280' }]}>
                <Text style={styles.badgeText}>{item.severity}</Text>
              </View>
            </View>
            {item.location && (
              <Text style={styles.location}>{item.location}</Text>
            )}
            <View style={styles.cardBottom}>
              <View style={[styles.statusDot, { backgroundColor: statusColors[item.status] ?? '#9CA3AF' }]} />
              <Text style={styles.statusText}>{item.status.replace('_', ' ')}</Text>
              <Text style={styles.dateText}>{new Date(item.createdAt).toLocaleDateString()}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
  },
  filterActive: { backgroundColor: '#3B82F6' },
  filterText: { fontSize: 13, color: '#6B7280', textTransform: 'capitalize' },
  filterTextActive: { color: '#FFFFFF', fontWeight: '600' },
  list: { padding: 16 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  emptyText: { fontSize: 16, color: '#9CA3AF' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#1F2937', flex: 1, marginRight: 8 },
  severityBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeText: { fontSize: 11, color: '#FFFFFF', fontWeight: '600', textTransform: 'capitalize' },
  location: { fontSize: 13, color: '#6B7280', marginTop: 4 },
  cardBottom: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  statusText: { fontSize: 13, color: '#6B7280', textTransform: 'capitalize', flex: 1 },
  dateText: { fontSize: 12, color: '#9CA3AF' },
})

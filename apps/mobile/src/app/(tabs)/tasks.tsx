import { useEffect, useState } from 'react'
import {
  View, Text, StyleSheet, FlatList, RefreshControl,
  ActivityIndicator, TouchableOpacity,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '../../lib/auth-context'
import { apiFetch } from '../../lib/api'

interface Task {
  id: string
  title: string
  status: string
  priority: string
  dueDate: string | null
  project?: { name: string } | null
}

const statusColors: Record<string, string> = {
  todo: '#9CA3AF',
  in_progress: '#3B82F6',
  review: '#F59E0B',
  completed: '#10B981',
}

const priorityColors: Record<string, string> = {
  low: '#6B7280',
  medium: '#F59E0B',
  high: '#EF4444',
  urgent: '#DC2626',
}

export default function TasksScreen() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  async function loadTasks() {
    try {
      const res = await apiFetch<{ data: Task[] }>('/api/v1/tasks?limit=50')
      setTasks(res.data)
    } catch { /* ignore */ }
    setLoading(false)
  }

  useEffect(() => { loadTasks() }, [])

  async function onRefresh() {
    setRefreshing(true)
    await loadTasks()
    setRefreshing(false)
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={tasks.length === 0 ? styles.empty : styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No tasks assigned to you</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.taskCard}>
            <View style={styles.taskTop}>
              <Text style={styles.taskTitle} numberOfLines={1}>{item.title}</Text>
              <View style={[styles.badge, { backgroundColor: priorityColors[item.priority] ?? '#6B7280' }]}>
                <Text style={styles.badgeText}>{item.priority}</Text>
              </View>
            </View>
            {item.project && (
              <Text style={styles.projectName}>{item.project.name}</Text>
            )}
            <View style={styles.taskBottom}>
              <View style={[styles.statusDot, { backgroundColor: statusColors[item.status] ?? '#9CA3AF' }]} />
              <Text style={styles.statusText}>{item.status.replace('_', ' ')}</Text>
              {item.dueDate && (
                <Text style={styles.dueText}>Due: {new Date(item.dueDate).toLocaleDateString()}</Text>
              )}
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
  list: { padding: 16 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  emptyText: { fontSize: 16, color: '#9CA3AF' },
  taskCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  taskTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  taskTitle: { fontSize: 16, fontWeight: '600', color: '#1F2937', flex: 1, marginRight: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeText: { fontSize: 11, color: '#FFFFFF', fontWeight: '600', textTransform: 'capitalize' },
  projectName: { fontSize: 13, color: '#6B7280', marginTop: 4 },
  taskBottom: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  statusText: { fontSize: 13, color: '#6B7280', textTransform: 'capitalize', flex: 1 },
  dueText: { fontSize: 12, color: '#9CA3AF' },
})

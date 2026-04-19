import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  Animated,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useFocusEffect} from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {CustomAlert, LoadingOverlay} from '../../components/common';
import {theme} from '../../theme';
import {notificationApiService} from '../../services';
import {useAlert} from '../../hooks/useAlert';
import {useScreenTransition} from '../../hooks/useScreenTransition';

interface NotificationScreenProps {
  navigation: any;
}

const NotificationScreen: React.FC<NotificationScreenProps> = ({navigation}) => {
  const {alertConfig, visible, showAlert, handleConfirm, handleCancel} = useAlert();
  const isTransitioning = useScreenTransition();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<any>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  // Animations
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  const loadNotifications = React.useCallback(async () => {
    try {
      setLoading(true);
      const response = await notificationApiService.getList({per_page: 30});
      
      if (response.success && response.data) {
        setNotifications(response.data.data);
      } else {
        showAlert({
          title: 'Gagal',
          message: response.message || 'Gagal memuat notifikasi',
          type: 'error',
        });
      }
    } catch {
      showAlert({
        title: 'Error',
        message: 'Terjadi kesalahan saat memuat notifikasi',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  useFocusEffect(
    React.useCallback(() => {
      loadNotifications();
    }, [loadNotifications])
  );

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotifications();
    setRefreshing(false);
  };

  const handleNotificationPress = async (notification: any) => {
    // Mark as read if unread
    if (!notification.is_read) {
      await notificationApiService.markAsRead(notification.id);
      // Update local state
      setNotifications(prev =>
        prev.map(n => (n.id === notification.id ? {...n, is_read: true} : n))
      );
    }

    // Show detail modal
    setSelectedNotification(notification);
    setDetailModalVisible(true);
  };

  const handleMarkAllAsRead = async () => {
    try {
      const response = await notificationApiService.markAllAsRead();
      if (response.success) {
        setNotifications(prev => prev.map(n => ({...n, is_read: true})));
        showAlert({
          title: 'Berhasil',
          message: 'Semua notifikasi ditandai sudah dibaca',
          type: 'success',
        });
      }
    } catch {
      showAlert({
        title: 'Error',
        message: 'Gagal menandai semua notifikasi',
        type: 'error',
      });
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'attendance':
        return 'event-available';
      case 'leave':
        return 'event-busy';
      case 'field_duty':
        return 'work';
      case 'announcement':
        return 'campaign';
      default:
        return 'notifications';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'attendance':
        return theme.colors.primary;
      case 'leave':
        return theme.colors.tertiary;
      case 'field_duty':
        return theme.colors.secondaryContainer;
      case 'announcement':
        return '#FF9800';
      default:
        return theme.colors.onSurfaceVariant;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (hours < 1) return 'Baru saja';
    if (hours < 24) return `${hours} jam yang lalu`;
    if (days < 7) return `${days} hari yang lalu`;
    
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const renderNotificationItem = ({item}: {item: any}) => (
    <TouchableOpacity
      style={[styles.notificationItem, !item.is_read && styles.unreadItem]}
      onPress={() => handleNotificationPress(item)}
      activeOpacity={0.7}>
      <View style={[styles.iconContainer, {backgroundColor: getNotificationColor(item.type) + '20'}]}>
        <MaterialIcons
          name={getNotificationIcon(item.type)}
          size={24}
          color={getNotificationColor(item.type)}
        />
      </View>
      <View style={styles.notificationContent}>
        <View style={styles.notificationHeader}>
          <Text style={[styles.notificationTitle, !item.is_read && styles.unreadTitle]}>
            {item.title}
          </Text>
          {!item.is_read && <View style={styles.unreadDot} />}
        </View>
        <Text style={styles.notificationBody} numberOfLines={2}>
          {item.body}
        </Text>
        <Text style={styles.notificationTime}>{formatDate(item.created_at)}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <MaterialIcons name="notifications-none" size={80} color={theme.colors.surfaceContainerHigh} />
      <Text style={styles.emptyText}>Tidak ada notifikasi</Text>
      <Text style={styles.emptySubtext}>Notifikasi Anda akan muncul di sini</Text>
    </View>
  );

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.surface} />
      <LoadingOverlay visible={isTransitioning || loading} />

      {/* Header */}
      <Animated.View style={[styles.header, {opacity: fadeAnim}]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}>
          <MaterialIcons name="arrow-back" size={24} color={theme.colors.onSurface} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Notifikasi</Text>
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity
            style={styles.markAllButton}
            onPress={handleMarkAllAsRead}
            activeOpacity={0.7}>
            <MaterialIcons name="done-all" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
        )}
        {unreadCount === 0 && <View style={styles.headerSpacer} />}
      </Animated.View>

      {/* Notification List */}
      <Animated.View style={[styles.content, {opacity: fadeAnim}]}>
        <FlatList
          data={notifications}
          renderItem={renderNotificationItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[theme.colors.primary]}
              tintColor={theme.colors.primary}
            />
          }
          ListEmptyComponent={!loading ? renderEmpty : null}
        />
      </Animated.View>

      {/* Detail Modal */}
      {selectedNotification && (
        <CustomAlert
          visible={detailModalVisible}
          title={selectedNotification.title}
          message={selectedNotification.body}
          type="alert"
          onConfirm={() => setDetailModalVisible(false)}
          confirmText="Tutup"
        />
      )}

      {alertConfig && (
        <CustomAlert
          visible={visible}
          title={alertConfig.title}
          message={alertConfig.message}
          type={alertConfig.type}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
          confirmText={alertConfig.confirmText}
          cancelText={alertConfig.cancelText}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.outlineVariant,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.surfaceContainerHigh,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs,
  },
  headerTitle: {
    ...theme.typography.titleLarge,
    color: theme.colors.onSurface,
    fontWeight: '700',
  },
  unreadBadge: {
    backgroundColor: theme.colors.error,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  unreadBadgeText: {
    ...theme.typography.bodySmall,
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 11,
  },
  markAllButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  listContent: {
    paddingVertical: theme.spacing.sm,
  },
  notificationItem: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    marginHorizontal: theme.spacing.md,
    marginVertical: theme.spacing.xs,
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: theme.radius.lg,
    gap: theme.spacing.md,
    ...theme.shadows.soft,
  },
  unreadItem: {
    backgroundColor: theme.colors.primaryContainer + '20',
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.primary,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationContent: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  notificationTitle: {
    ...theme.typography.bodyLarge,
    color: theme.colors.onSurface,
    fontWeight: '600',
    flex: 1,
  },
  unreadTitle: {
    fontWeight: '700',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.primary,
    marginLeft: theme.spacing.xs,
  },
  notificationBody: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
    marginBottom: 4,
    lineHeight: 20,
  },
  notificationTime: {
    ...theme.typography.bodySmall,
    color: theme.colors.onSurfaceVariant,
    fontSize: 11,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: theme.spacing.xl * 3,
  },
  emptyText: {
    ...theme.typography.titleMedium,
    color: theme.colors.onSurfaceVariant,
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.xs,
  },
  emptySubtext: {
    ...theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
  },
});

export default NotificationScreen;

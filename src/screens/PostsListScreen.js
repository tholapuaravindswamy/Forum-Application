import { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  Animated,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPosts, searchPosts } from '../store/slices/postsSlice';
import { fetchAllUsers } from '../store/slices/usersSlice';

const PostsListScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const {
    items: posts = [],
    loading,
    searchResults = [],
  } = useSelector(state => state.posts);
  const { items: users = [] } = useSelector(state => state.users);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnimRef = useRef(new Animated.Value(0.95)).current;

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true); // Add this state

  const getUserById = useCallback(id => users.find(u => u.id === id), [users]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = useCallback(async () => {
    try {
      await Promise.all([
        dispatch(fetchPosts()),
        dispatch(fetchAllUsers()),
      ]);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]).start();
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setInitialLoading(false); // Hide initial loader when done
    }
  }, [dispatch, fadeAnim, slideAnim]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, 300);
    return () => clearTimeout(timeout);
  }, [searchQuery]);

  useEffect(() => {
    if (debouncedQuery.length > 0) {
      dispatch(searchPosts(debouncedQuery));
    }
  }, [debouncedQuery, dispatch]);

  const handlePressIn = useCallback(() => {
    Animated.spring(scaleAnimRef, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  }, []);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnimRef, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, []);

  const renderPost = useCallback(
    ({ item, index }) => {
      const user = getUserById(item.userId);
      const avatarUrl = `https://i.pravatar.cc/150?u=${user?.email || item.userId}`;

      return (
        <Animated.View
          style={[
            styles.cardWrapper,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnimRef }, { translateY: slideAnim }],
            },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.9}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            onPress={() =>
              navigation.navigate('PostDetail', { postId: item.id })
            }
            style={styles.cardTouchable}
          >
            <View style={styles.card}>
              {/* User Info Header */}
              <View style={styles.userHeader}>
                <View style={styles.userInfo}>
                  <Image
                    source={{ uri: avatarUrl }}
                    style={styles.avatar}
                  />
                  <View style={styles.userText}>
                    <Text style={styles.username}>
                      {user?.name || 'Unknown User'}
                    </Text>
                    <Text style={styles.userHandle}>
                      @{user?.username || 'user'}
                    </Text>
                  </View>
                </View>
                <View style={styles.timeBadge}>
                  <Text style={styles.timeText}>2h ago</Text>
                </View>
              </View>

              {/* Post Content */}
              <View style={styles.postContent}>
                <Text style={styles.title} numberOfLines={3}>
                  {item.title}
                </Text>
                {item.body && (
                  <Text style={styles.body} numberOfLines={2}>
                    {item.body}
                  </Text>
                )}
              </View>

              {/* Card Footer */}
              <View style={styles.cardFooter}>
                <View style={styles.stats}>
                  <View style={styles.statItem}>
                    <Icon name="heart" size={16} color="#FF6B6B" />
                    <Text style={styles.statText}>24</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Icon name="message-circle" size={16} color="#4A6CF7" />
                    <Text style={styles.statText}>8</Text>
                  </View>
                </View>
                <Icon
                  name="arrow-up-right"
                  size={18}
                  color="#4A6CF7"
                  style={styles.arrowIcon}
                />
              </View>
            </View>
          </TouchableOpacity>
        </Animated.View>
      );
    },
    [getUserById, navigation, fadeAnim, slideAnim, scaleAnimRef, handlePressIn, handlePressOut],
  );

  const listData =
    debouncedQuery && debouncedQuery.length > 0 ? searchResults : posts;

  // Show loader during initial loading or when loading with no posts
  if (initialLoading || (loading && posts.length === 0)) {
    return (
      <View style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#5B7FFF" />
          <Text style={styles.loadingText}>
            {initialLoading ? 'Loading posts...' : 'Updating content...'}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Community</Text>
            <Text style={styles.headerSubtitle}>Discover amazing content</Text>
          </View>
          <TouchableOpacity style={styles.profileButton}>
            <Image
              source={{ uri: 'https://i.pravatar.cc/150?u=current-user' }}
              style={styles.profileAvatar}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Field */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Icon name="search" size={20} color="#8A94A6" />
          <TextInput
            placeholder="Search posts, topics, or users..."
            placeholderTextColor="#8A94A6"
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.input}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity 
              onPress={() => setSearchQuery('')}
              style={styles.clearButton}
            >
              <Icon name="x" size={18} color="#8A94A6" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Results Header */}
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsTitle}>
          {debouncedQuery ? 'Search Results' : 'Featured Posts'}
        </Text>
        <View style={styles.resultsBadge}>
          <Text style={styles.resultsCount}>{listData.length}</Text>
        </View>
      </View>

      {/* Posts List */}
      <FlatList
        data={listData}
        keyExtractor={i => i.id.toString()}
        renderItem={renderPost}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Icon name="file-text" size={48} color="#E8ECFF" />
            <Text style={styles.emptyStateTitle}>
              {debouncedQuery ? 'No results found' : 'No posts available'}
            </Text>
            <Text style={styles.emptyStateText}>
              {debouncedQuery 
                ? 'Try different search terms' 
                : 'Check back later for new content'
              }
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

export default PostsListScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFB',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F3F8',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A1D29',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#8A94A6',
    fontWeight: '500',
  },
  profileButton: {
    padding: 4,
  },
  profileAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#5B7FFF',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFB',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 52,
    borderWidth: 2,
    borderColor: '#F0F3F8',
    shadowColor: '#1A1D29',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  input: {
    flex: 1,
    height: '100%',
    marginHorizontal: 12,
    color: '#1A1D29',
    fontSize: 16,
    fontWeight: '500',
  },
  clearButton: {
    padding: 4,
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1D29',
  },
  resultsBadge: {
    backgroundColor: '#5B7FFF',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  resultsCount: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
  },
  cardWrapper: {
    marginBottom: 16,
  },
  cardTouchable: {
    borderRadius: 20,
    shadowColor: '#1A1D29',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F0F3F8',
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
    paddingBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#5B7FFF',
  },
  userText: {
    flex: 1,
  },
  username: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1D29',
    marginBottom: 2,
  },
  userHandle: {
    fontSize: 13,
    color: '#8A94A6',
    fontWeight: '500',
  },
  timeBadge: {
    backgroundColor: '#F8FAFB',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  timeText: {
    fontSize: 11,
    color: '#8A94A6',
    fontWeight: '600',
  },
  postContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1A1D29',
    lineHeight: 22,
    marginBottom: 8,
  },
  body: {
    fontSize: 14,
    color: '#666D80',
    lineHeight: 18,
    fontWeight: '400',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F3F8',
    backgroundColor: '#FCFCFD',
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  statText: {
    fontSize: 13,
    color: '#666D80',
    fontWeight: '600',
    marginLeft: 4,
  },
  arrowIcon: {
    opacity: 0.8,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#8A94A6',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1D29',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#8A94A6',
    textAlign: 'center',
    lineHeight: 20,
  },
});
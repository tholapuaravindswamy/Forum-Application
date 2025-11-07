import { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Image,
  ScrollView,
  Animated,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchPostById,
  fetchCommentsByPostId,
} from '../store/slices/postsSlice';
import { fetchAllUsers } from '../store/slices/usersSlice';

const PostDetailScreen = ({ route, navigation }) => {
  const { postId } = route.params;
  const dispatch = useDispatch();

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const headerScrollAnim = useRef(new Animated.Value(0)).current;
  const likeScaleAnim = useRef(new Animated.Value(1)).current;
  const bookmarkScaleAnim = useRef(new Animated.Value(1)).current;

  const [likedComments, setLikedComments] = useState(new Set());
  const [isPostLiked, setIsPostLiked] = useState(false);
  const [isPostBookmarked, setIsPostBookmarked] = useState(false);
  const [expandedComments, setExpandedComments] = useState(new Set());
  const [refreshing, setRefreshing] = useState(false);
  const [showLoader, setShowLoader] = useState(true);

  const { currentPost, comments, loading } = useSelector(state => state.posts);
  const { items: users } = useSelector(state => state.users);

  const getUserById = useCallback(
    userId => users.find(u => u.id === userId),
    [users],
  );

  const getUserName = useCallback(
    userId => {
      const user = getUserById(userId);
      return user?.username || 'Unknown User';
    },
    [getUserById],
  );

  // Animation handlers
  const handleLikePost = useCallback(() => {
    Animated.sequence([
      Animated.spring(likeScaleAnim, { toValue: 1.3, useNativeDriver: true }),
      Animated.spring(likeScaleAnim, { toValue: 1, useNativeDriver: true }),
    ]).start();
    setIsPostLiked(!isPostLiked);
  }, [isPostLiked, likeScaleAnim]);

  const handleBookmarkPost = useCallback(() => {
    Animated.sequence([
      Animated.spring(bookmarkScaleAnim, {
        toValue: 1.2,
        useNativeDriver: true,
      }),
      Animated.spring(bookmarkScaleAnim, { toValue: 1, useNativeDriver: true }),
    ]).start();
    setIsPostBookmarked(!isPostBookmarked);
  }, [isPostBookmarked, bookmarkScaleAnim]);

  const toggleCommentExpansion = useCallback(commentId => {
    setExpandedComments(prev => {
      const newExpanded = new Set(prev);
      if (newExpanded.has(commentId)) {
        newExpanded.delete(commentId);
      } else {
        newExpanded.add(commentId);
      }
      return newExpanded;
    });
  }, []);

  const handleCommentLike = useCallback(commentId => {
    setLikedComments(prev => {
      const newLiked = new Set(prev);
      if (newLiked.has(commentId)) {
        newLiked.delete(commentId);
      } else {
        newLiked.add(commentId);
      }
      return newLiked;
    });
  }, []);

  // Load data
  useEffect(() => {
    const loadDataAsync = async () => {
      try {
        await Promise.all([
          dispatch(fetchPostById(postId)),
          dispatch(fetchCommentsByPostId(postId)),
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
        setShowLoader(false);
      }
    };

    loadDataAsync();
  }, [dispatch, postId, fadeAnim, slideAnim]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      dispatch(fetchPostById(postId)),
      dispatch(fetchCommentsByPostId(postId)),
      dispatch(fetchAllUsers()),
    ]);
    setRefreshing(false);
  }, [dispatch, postId]);

  // Header animation
  const headerBackgroundColor = headerScrollAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['rgba(255,255,255,0)', 'rgba(255,255,255,1)'],
  });

  const headerTitleOpacity = headerScrollAnim.interpolate({
    inputRange: [0, 100],
    outputRange: [0, 1],
  });

  const renderCommentItem = useCallback(
    ({ item, index }) => {
      const isCommentLiked = likedComments.has(item.id);
      const isExpanded = expandedComments.has(item.id);
      const user = getUserById(item.userId);

      return (
        <Animated.View
          style={[
            styles.commentWrapper,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.commentCard}>
            {/* Comment Header */}
            <View style={styles.commentHeader}>
              <View style={styles.commentUserInfo}>
                <Image
                  source={{
                    uri: `https://i.pravatar.cc/100?u${
                      user?.email || item.email
                    }`,
                  }}
                  style={styles.commentAvatar}
                />
                <View style={styles.commentUserDetails}>
                  <Text style={styles.commentName}>
                    {user?.name || item.name}
                  </Text>
                  <Text style={styles.commentEmail}>
                    @{user?.username || item.email.split('@')[0]}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => toggleCommentExpansion(item.id)}
                style={styles.expandButton}
              >
                <Icon
                  name={isExpanded ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color="#8A94A6"
                />
              </TouchableOpacity>
            </View>

            {/* Comment Body */}
            <Text
              style={styles.commentBody}
              numberOfLines={isExpanded ? undefined : 3}
            >
              {item.body}
            </Text>

            {/* Comment Actions */}
            <View style={styles.commentActions}>
              <TouchableOpacity
                style={styles.commentAction}
                onPress={() => handleCommentLike(item.id)}
              >
                <Icon
                  name="heart"
                  size={16}
                  color={isCommentLiked ? '#FF6B6B' : '#8A94A6'}
                  fill={isCommentLiked ? '#FF6B6B' : 'none'}
                />
                <Text
                  style={[
                    styles.commentActionText,
                    isCommentLiked && styles.commentActionTextActive,
                  ]}
                >
                  {isCommentLiked ? 'Liked' : 'Like'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.commentAction}>
                <Icon name="message-circle" size={16} color="#8A94A6" />
                <Text style={styles.commentActionText}>Reply</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.commentAction}>
                <Icon name="share-2" size={16} color="#8A94A6" />
                <Text style={styles.commentActionText}>Share</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      );
    },
    [
      likedComments,
      expandedComments,
      getUserById,
      toggleCommentExpansion,
      handleCommentLike,
      fadeAnim,
      slideAnim,
    ],
  );

  // Show loader when screen opens initially
  if (showLoader) {
    return (
      <View style={styles.loaderContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#5B7FFF" />
          <Text style={styles.loadingText}>Loading post...</Text>
        </View>
      </View>
    );
  }

  if (loading && !currentPost) {
    return (
      <View style={styles.loaderContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#5B7FFF" />
          <Text style={styles.loadingText}>Loading post...</Text>
        </View>
      </View>
    );
  }

  if (!currentPost) {
    return (
      <View style={styles.loaderContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <View style={styles.center}>
          <Icon name="file-text" size={48} color="#8A94A6" />
          <Text style={styles.errorText}>Post not found</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => {
            setShowLoader(true);
            const loadDataAsync = async () => {
              try {
                await Promise.all([
                  dispatch(fetchPostById(postId)),
                  dispatch(fetchCommentsByPostId(postId)),
                  dispatch(fetchAllUsers()),
                ]);
              } catch (error) {
                console.error('Error loading data:', error);
              } finally {
                setShowLoader(false);
              }
            };
            loadDataAsync();
          }}>
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const user = getUserById(currentPost.userId);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        refreshing={refreshing}
        onRefresh={onRefresh}
        style={styles.scrollView}
      >
        {/* Post Content */}
        <Animated.View
          style={[
            styles.postContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Author Section */}
          <TouchableOpacity
            style={styles.authorSection}
            onPress={() =>
              navigation.navigate('UserDetail', {
                userId: currentPost.userId,
              })
            }
            activeOpacity={0.7}
          >
            <Image
              source={{
                uri: `https://i.pravatar.cc/150?u${
                  user?.email || currentPost.userId
                }`,
              }}
              style={styles.authorAvatar}
            />
            <View style={styles.authorInfo}>
              <Text style={styles.authorName}>
                {user?.name || 'Unknown User'}
              </Text>
              <Text style={styles.authorHandle}>
                @{getUserName(currentPost.userId)}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.followButton}
              onPress={e => {
                e.stopPropagation(); 
              }}
            >
              <Text style={styles.followText}>Follow</Text>
            </TouchableOpacity>
          </TouchableOpacity>

          {/* Post Content */}
          <View style={styles.postContent}>
            <Text style={styles.postTitle}>{currentPost.title}</Text>
            <Text style={styles.postBody}>{currentPost.body}</Text>
          </View>

          {/* Post Stats */}
          <View style={styles.postStats}>
            <View style={styles.statItem}>
              <Icon name="eye" size={16} color="#8A94A6" />
              <Text style={styles.statText}>1.2K views</Text>
            </View>
            <View style={styles.statItem}>
              <Icon name="message-circle" size={16} color="#8A94A6" />
              <Text style={styles.statText}>{comments.length} comments</Text>
            </View>
            <View style={styles.statItem}>
              <Icon name="clock" size={16} color="#8A94A6" />
              <Text style={styles.statText}>2 hours ago</Text>
            </View>
          </View>

          {/* Post Actions */}
          <View style={styles.postActions}>
            <Animated.View style={{ transform: [{ scale: likeScaleAnim }] }}>
              <TouchableOpacity
                style={styles.postAction}
                onPress={handleLikePost}
              >
                <Icon
                  name="heart"
                  size={20}
                  color={isPostLiked ? '#FF6B6B' : '#8A94A6'}
                  fill={isPostLiked ? '#FF6B6B' : 'none'}
                />
                <Text
                  style={[
                    styles.postActionText,
                    isPostLiked && styles.postActionTextActive,
                  ]}
                >
                  {isPostLiked ? 'Liked' : 'Like'}
                </Text>
              </TouchableOpacity>
            </Animated.View>

            <TouchableOpacity style={styles.postAction}>
              <Icon name="message-circle" size={20} color="#8A94A6" />
              <Text style={styles.postActionText}>Comment</Text>
            </TouchableOpacity>

            <Animated.View
              style={{ transform: [{ scale: bookmarkScaleAnim }] }}
            >
              <TouchableOpacity
                style={styles.postAction}
                onPress={handleBookmarkPost}
              >
                <Icon
                  name="bookmark"
                  size={20}
                  color={isPostBookmarked ? '#5B7FFF' : '#8A94A6'}
                  fill={isPostBookmarked ? '#5B7FFF' : 'none'}
                />
                <Text
                  style={[
                    styles.postActionText,
                    isPostBookmarked && styles.postActionTextActive,
                  ]}
                >
                  {isPostBookmarked ? 'Saved' : 'Save'}
                </Text>
              </TouchableOpacity>
            </Animated.View>

            <TouchableOpacity style={styles.postAction}>
              <Icon name="share-2" size={20} color="#8A94A6" />
              <Text style={styles.postActionText}>Share</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Comments Section */}
        <View style={styles.commentsSection}>
          <View style={styles.commentsHeader}>
            <Text style={styles.commentsTitle}>
              Comments ({comments.length})
            </Text>
            <View style={styles.commentsFilter}>
              <Text style={styles.commentsFilterText}>Recent</Text>
              <Icon name="chevron-down" size={16} color="#8A94A6" />
            </View>
          </View>

          {comments.length > 0 ? (
            <FlatList
              data={comments}
              renderItem={renderCommentItem}
              keyExtractor={item => item.id.toString()}
              scrollEnabled={false}
              contentContainerStyle={styles.commentsList}
            />
          ) : (
            <View style={styles.noComments}>
              <Icon name="message-square" size={48} color="#E8ECFF" />
              <Text style={styles.noCommentsText}>No comments yet</Text>
              <Text style={styles.noCommentsSubtext}>
                Be the first to share your thoughts!
              </Text>
            </View>
          )}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Comment Input */}
      <View style={styles.commentInputContainer}>
        <Image
          source={{ uri: 'https://i.pravatar.cc/100?u=current-user' }}
          style={styles.currentUserAvatar}
        />
        <View style={styles.commentInput}>
          <Text style={styles.commentPlaceholder}>Add a comment...</Text>
        </View>
        <TouchableOpacity style={styles.sendButton}>
          <Icon name="send" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default PostDetailScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: StatusBar.currentHeight, 
  },
  loaderContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: StatusBar.currentHeight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
    bottom:10
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#8A94A6',
    fontWeight: '500',
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1D29',
    marginTop: 12,
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#5B7FFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  postContainer: {
    padding: 20,
    paddingTop: 2,
  },
  authorSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  authorAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#5B7FFF',
  },
  authorInfo: {
    flex: 1,
  },
  authorName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1D29',
    marginBottom: 2,
  },
  authorHandle: {
    fontSize: 14,
    color: '#8A94A6',
  },
  followButton: {
    backgroundColor: '#F0F3FF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  followText: {
    color: '#5B7FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  postContent: {
    marginBottom: 20,
  },
  postTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1A1D29',
    lineHeight: 32,
    marginBottom: 16,
  },
  postBody: {
    fontSize: 16,
    color: '#666D80',
    lineHeight: 24,
  },
  postStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#F0F3F8',
    marginBottom: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 13,
    color: '#8A94A6',
    fontWeight: '500',
  },
  postActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  postAction: {
    alignItems: 'center',
    gap: 4,
    padding: 8,
  },
  postActionText: {
    fontSize: 12,
    color: '#8A94A6',
    fontWeight: '500',
  },
  postActionTextActive: {
    color: '#5B7FFF',
  },
  commentsSection: {
    padding: 20,
    paddingTop: 0,
  },
  commentsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  commentsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1D29',
  },
  commentsFilter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  commentsFilterText: {
    fontSize: 14,
    color: '#8A94A6',
    fontWeight: '500',
  },
  commentsList: {
    gap: 12,
  },
  commentWrapper: {
    marginBottom: 8,
  },
  commentCard: {
    backgroundColor: '#F8FAFB',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F0F3F8',
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  commentUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  commentAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#E8ECFF',
  },
  commentUserDetails: {
    flex: 1,
  },
  commentName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1D29',
    marginBottom: 2,
  },
  commentEmail: {
    fontSize: 12,
    color: '#8A94A6',
  },
  expandButton: {
    padding: 4,
  },
  commentBody: {
    fontSize: 14,
    color: '#666D80',
    lineHeight: 20,
    marginBottom: 12,
  },
  commentActions: {
    flexDirection: 'row',
    gap: 16,
  },
  commentAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  commentActionText: {
    fontSize: 12,
    color: '#8A94A6',
    fontWeight: '500',
  },
  commentActionTextActive: {
    color: '#FF6B6B',
  },
  noComments: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 20,
  },
  noCommentsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1D29',
    marginTop: 12,
    marginBottom: 4,
  },
  noCommentsSubtext: {
    fontSize: 14,
    color: '#8A94A6',
    textAlign: 'center',
  },
  bottomSpacer: {
    height: 100,
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 34,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F3F8',
  },
  currentUserAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
  },
  commentInput: {
    flex: 1,
    backgroundColor: '#F8FAFB',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E8ECFF',
  },
  commentPlaceholder: {
    color: '#8A94A6',
    fontSize: 14,
  },
  sendButton: {
    backgroundColor: '#5B7FFF',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
});
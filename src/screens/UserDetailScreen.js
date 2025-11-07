import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Image,
  Animated,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserById } from '../store/slices/usersSlice';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const UserDetailScreen = ({ route, navigation }) => {
  const { userId } = route.params;
  const dispatch = useDispatch();
  const { currentUser, loading } = useSelector(state => state.users);

  const [activeTab, setActiveTab] = useState('about');

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const headerSlideAnim = useRef(new Animated.Value(-100)).current;
  const profileSlideAnim = useRef(new Animated.Value(50)).current;
  const tabIndicatorAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    dispatch(fetchUserById(userId));
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(headerSlideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(profileSlideAnim, {
        toValue: 0,
        duration: 700,
        useNativeDriver: true,
      }),
    ]).start();
  }, [dispatch, userId]);

  const handleTabPress = (tabName, index) => {
    setActiveTab(tabName);
    Animated.spring(tabIndicatorAnim, {
      toValue: index * (SCREEN_WIDTH / 3),
      useNativeDriver: true,
    }).start();
  };

  if (loading || !currentUser) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#5B7FFF" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#5B7FFF" />

      {/* Custom Header */}
      <Animated.View
        style={[
          styles.header,
          { transform: [{ translateY: headerSlideAnim }] },
        ]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="chevron-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Profile</Text>
          <Text style={styles.headerSubtitle}>@{currentUser.username}</Text>
        </View>

        <TouchableOpacity style={styles.moreButton}>
          <Icon name="more-vertical" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
      >
        {/* Cover Section */}
        <View style={styles.coverSection}>
          <View style={styles.coverGradient} />
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=800',
            }}
            style={styles.coverImage}
            blurRadius={2}
          />
        </View>

        {/* Profile Section */}
        <Animated.View
          style={[
            styles.profileSection,
           
          ]}
        >
          {/* Avatar */}
          <View style={styles.avatarContainer}>
            <Image
              source={{
                uri: `https://i.pravatar.cc/300?u=${currentUser.email}`,
              }}
              style={styles.avatar}
            />
            <View style={styles.verifiedBadge}>
              <Icon name="check" size={12} color="#FFFFFF" />
            </View>
            <View style={styles.onlineIndicator} />
          </View>

          {/* User Info */}
          <View style={styles.userInfo}>
            <Text style={styles.name}>{currentUser.name}</Text>
            <Text style={styles.username}>@{currentUser.username}</Text>
            <Text style={styles.bio}>
              Digital Creator • Photography Enthusiast • Travel Blogger
            </Text>
          </View>

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>142</Text>
              <Text style={styles.statLabel}>Posts</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>2.4K</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>856</Text>
              <Text style={styles.statLabel}>Following</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.primaryButton}>
              <Icon name="user-plus" size={16} color="#FFFFFF" />
              <Text style={styles.primaryButtonText}>Follow</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryButton}>
              <Icon name="message-circle" size={16} color="#5B7FFF" />
              <Text style={styles.secondaryButtonText}>Message</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.iconButton}>
              <Icon name="more-horizontal" size={18} color="#5B7FFF" />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Tab Navigation */}
        <View style={styles.tabContainer}>
          <View style={styles.tabs}>
            <TouchableOpacity
              style={styles.tab}
              onPress={() => handleTabPress('about', 0)}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'about' && styles.tabTextActive,
                ]}
              >
                About
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.tab}
              onPress={() => handleTabPress('posts', 1)}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'posts' && styles.tabTextActive,
                ]}
              >
                Posts
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.tab}
              onPress={() => handleTabPress('media', 2)}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'media' && styles.tabTextActive,
                ]}
              >
                Media
              </Text>
            </TouchableOpacity>
          </View>

          <Animated.View
            style={[
              styles.tabIndicator,
              { transform: [{ translateX: tabIndicatorAnim }] },
            ]}
          />
        </View>

        {/* Tab Content */}
        <View style={styles.tabContent}>
          {activeTab === 'about' && (
            <Animated.View style={{ opacity: fadeAnim }}>
              {/* Contact Info */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Contact Information</Text>
                <View style={styles.infoGrid}>
                  <View style={styles.infoItem}>
                    <View style={styles.infoIcon}>
                      <Icon name="mail" size={16} color="#5B7FFF" />
                    </View>
                    <View style={styles.infoContent}>
                      <Text style={styles.infoLabel}>Email</Text>
                      <Text style={styles.infoValue} numberOfLines={1}>
                        {currentUser.email}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.infoItem}>
                    <View style={styles.infoIcon}>
                      <Icon name="phone" size={16} color="#5B7FFF" />
                    </View>
                    <View style={styles.infoContent}>
                      <Text style={styles.infoLabel}>Phone</Text>
                      <Text style={styles.infoValue}>{currentUser.phone}</Text>
                    </View>
                  </View>

                  <View style={styles.infoItem}>
                    <View style={styles.infoIcon}>
                      <Icon name="globe" size={16} color="#5B7FFF" />
                    </View>
                    <View style={styles.infoContent}>
                      <Text style={styles.infoLabel}>Website</Text>
                      <Text style={[styles.infoValue, styles.websiteText]}>
                        {currentUser.website}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Company Info */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Professional</Text>
                <View style={styles.companyCard}>
                  <View style={styles.companyHeader}>
                    <View style={styles.companyIcon}>
                      <Icon name="briefcase" size={20} color="#5B7FFF" />
                    </View>
                    <View style={styles.companyInfo}>
                      <Text style={styles.companyName}>
                        {currentUser.company?.name}
                      </Text>
                      <Text style={styles.companyCatchPhrase}>
                        {currentUser.company?.catchPhrase}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.companyBs}>
                    {currentUser.company?.bs}
                  </Text>
                </View>
              </View>

              {/* Address */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Location</Text>
                <View style={styles.addressCard}>
                  <View style={styles.addressHeader}>
                    <Icon name="map-pin" size={18} color="#5B7FFF" />
                    <Text style={styles.addressTitle}>Current Location</Text>
                  </View>
                  <Text style={styles.addressText}>
                    {currentUser.address?.street}, {currentUser.address?.suite}
                  </Text>
                  <Text style={styles.addressText}>
                    {currentUser.address?.city}, {currentUser.address?.zipcode}
                  </Text>
                  <View style={styles.mapButton}>
                    <Icon name="navigation" size={14} color="#FFFFFF" />
                    <Text style={styles.mapButtonText}>View on Map</Text>
                  </View>
                </View>
              </View>

              {/* Social Links */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Social Profiles</Text>
                <View style={styles.socialLinks}>
                  <TouchableOpacity style={styles.socialLink}>
                    <Icon name="twitter" size={18} color="#1DA1F2" />
                    <Text style={styles.socialLinkText}>Twitter</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.socialLink}>
                    <Icon name="instagram" size={18} color="#E4405F" />
                    <Text style={styles.socialLinkText}>Instagram</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.socialLink}>
                    <Icon name="linkedin" size={18} color="#0A66C2" />
                    <Text style={styles.socialLinkText}>LinkedIn</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Animated.View>
          )}

          {activeTab === 'posts' && (
            <View style={styles.emptyState}>
              <Icon name="file-text" size={48} color="#E8ECFF" />
              <Text style={styles.emptyStateTitle}>No posts yet</Text>
              <Text style={styles.emptyStateText}>
                When {currentUser.name} shares posts, they'll appear here.
              </Text>
            </View>
          )}

          {activeTab === 'media' && (
            <View style={styles.emptyState}>
              <Icon name="image" size={48} color="#E8ECFF" />
              <Text style={styles.emptyStateTitle}>No media</Text>
              <Text style={styles.emptyStateText}>
                Photos and videos will be shown here.
              </Text>
            </View>
          )}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default UserDetailScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loader: {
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 56,
    backgroundColor: '#5B7FFF',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  backButton: {
    padding: 8,
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  moreButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  coverSection: {
    height: 160,
    position: 'relative',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  coverGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(91, 127, 255, 0.3)',
  },
  profileSection: {
    alignItems: 'center',
    marginTop: -60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    backgroundColor: '#F0F3FF',
  },
  verifiedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#5B7FFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#00D95F',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  userInfo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1A1D29',
    marginBottom: 4,
  },
  username: {
    fontSize: 16,
    color: '#5B7FFF',
    marginBottom: 8,
    fontWeight: '600',
  },
  bio: {
    fontSize: 14,
    color: '#8A94A6',
    textAlign: 'center',
    lineHeight: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#1A1D29',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0F3F8',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A1D29',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#8A94A6',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#F0F3F8',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  primaryButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: '#5B7FFF',
    borderRadius: 12,
    shadowColor: '#5B7FFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  secondaryButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#5B7FFF',
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#5B7FFF',
  },
  iconButton: {
    width: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#F0F3F8',
  },
  tabContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFB',
    borderRadius: 12,
    padding: 4,
     zIndex: 2,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8A94A6',
     zIndex: 3,
  },
  tabTextActive: {
    color: '#5B7FFF',
    fontWeight: '700',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    width: (SCREEN_WIDTH - 40) / 3 - 8,
    height: 32,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    shadowColor: '#5B7FFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tabContent: {
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1D29',
    marginBottom: 16,
  },
  infoGrid: {
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFB',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F0F3F8',
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E8ECFF',
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#8A94A6',
    fontWeight: '600',
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 14,
    color: '#1A1D29',
    fontWeight: '500',
  },
  websiteText: {
    color: '#5B7FFF',
  },
  companyCard: {
    backgroundColor: '#F8FAFB',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F0F3F8',
  },
  companyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  companyIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E8ECFF',
  },
  companyInfo: {
    flex: 1,
  },
  companyName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1D29',
    marginBottom: 4,
  },
  companyCatchPhrase: {
    fontSize: 14,
    color: '#5B7FFF',
    fontStyle: 'italic',
  },
  companyBs: {
    fontSize: 13,
    color: '#8A94A6',
    fontStyle: 'italic',
  },
  addressCard: {
    backgroundColor: '#F8FAFB',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F0F3F8',
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  addressTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1D29',
    marginLeft: 8,
  },
  addressText: {
    fontSize: 14,
    color: '#1A1D29',
    fontWeight: '500',
    marginBottom: 4,
  },
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
    paddingVertical: 12,
    backgroundColor: '#5B7FFF',
    borderRadius: 8,
  },
  mapButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  socialLinks: {
    flexDirection: 'row',
    gap: 12,
  },
  socialLink: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F0F3F8',
  },
  socialLinkText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1D29',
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
  bottomSpacer: {
    height: 40,
  },
});

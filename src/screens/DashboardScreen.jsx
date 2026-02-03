import React, { useEffect, useState, useRef } from 'react';
import {
    StyleSheet,
    View,
    Text,
    ScrollView,
    RefreshControl,
    Image,
    Dimensions,
    TouchableOpacity,
    StatusBar,
    Platform,
    Animated,
    Easing,
    Modal,
    TouchableWithoutFeedback
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { getDashboardData } from '../api/dashboard.api';
import CustomModal from '../components/CustomModal';
import Loader from '../components/Loader';
import { removeToken } from '../utils/storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const DRAWER_WIDTH = width * 0.75;

// --- PREMIUM PASTEL PALETTE ---
const PASTEL_PALETTE = [
    '#E3F2FD', // Light Blue
    '#E0F2F1', // Light Teal
    '#F3E5F5', // Light Lavender
    '#FFF8E1', // Light Amber
    '#FCE4EC', // Light Pink
    '#E8EAF6', // Light Indigo
    '#F1F8E9', // Light Green
    '#FFF3E0', // Light Orange
];

// --- THEME CONFIGURATION ---
const THEME = {
    textPrimary: '#1A202C',   // Very Dark Gray (Almost Black)
    textSecondary: '#718096', // Slate Gray
    textLight: '#FFFFFF',

    glassFill: 'rgba(255, 255, 255, 0.85)', // Increased opacity for better contrast against full color bg
    glassBorder: 'rgba(255, 255, 255, 0.6)',

    // Semantic
    success: '#48BB78',
    danger: '#F56565',
    boy: '#4299E1',
    girl: '#ED64A6',
};

const DashboardScreen = () => {
    const navigation = useNavigation();
    const [username, setUsername] = useState('Admin');
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [activeBanner, setActiveBanner] = useState(0);

    // Theme State
    const [currentThemeColor, setCurrentThemeColor] = useState(PASTEL_PALETTE[0]);

    // Drawer State
    const [drawerVisible, setDrawerVisible] = useState(false);
    const drawerAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
    const backdropAnim = useRef(new Animated.Value(0)).current;

    // Animation Values
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(50)).current;

    const today = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
    });

    const randomizeTheme = () => {
        const randomIndex = Math.floor(Math.random() * PASTEL_PALETTE.length);
        setCurrentThemeColor(PASTEL_PALETTE[randomIndex]);
    };

    const loadData = async () => {
        try {
            // Randomize color on load/refresh
            randomizeTheme();

            const data = await getDashboardData();

            if (data?.status === false && (data?.msg?.includes('Invalid') || data?.msg?.includes('expired'))) {
                await removeToken();
                navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
                return;
            }

            if (data?.user?.name) {
                setUsername(data.user.name);
                await AsyncStorage.setItem('username', data.user.name);
            }

            setDashboardData(data);
            startEntryAnimation();
        } catch (error) {
            console.log('Dashboard fetch error', error);
            if (error.response?.status === 401) {
                await removeToken();
                navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
            }
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const startEntryAnimation = () => {
        fadeAnim.setValue(0);
        slideAnim.setValue(50);
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
                easing: Easing.out(Easing.exp),
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 600,
                useNativeDriver: true,
                easing: Easing.out(Easing.cubic),
            }),
        ]).start();
    };

    useEffect(() => {
        loadData();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        loadData();
    };

    const handleLogout = async () => {
        setModalVisible(false);
        await removeToken();
        navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
    };

    const toggleDrawer = (show) => {
        if (show) {
            setDrawerVisible(true);
            Animated.parallel([
                Animated.timing(drawerAnim, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                    easing: Easing.out(Easing.cubic),
                }),
                Animated.timing(backdropAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(drawerAnim, {
                    toValue: -DRAWER_WIDTH,
                    duration: 250,
                    useNativeDriver: true,
                    easing: Easing.in(Easing.cubic),
                }),
                Animated.timing(backdropAnim, {
                    toValue: 0,
                    duration: 250,
                    useNativeDriver: true,
                }),
            ]).start(() => setDrawerVisible(false));
        }
    };

    // Auto-Scroll Carousel
    useEffect(() => {
        const banners = dashboardData?.dashboard?.carousel || [];
        if (banners.length <= 1) return;

        const interval = setInterval(() => {
            setActiveBanner((prev) => {
                const next = (prev + 1) % banners.length;
                scrollViewRef.current?.scrollTo({ x: next * (width - 40), animated: true });
                return next;
            });
        }, 3000);

        return () => clearInterval(interval);
    }, [dashboardData]);


    // --- SUB-COMPONENTS ---
    const scrollViewRef = useRef(null);

    const renderCustomDrawer = () => {
        if (!drawerVisible) return null;

        return (
            <Modal
                transparent
                visible={drawerVisible}
                animationType="none"
                onRequestClose={() => toggleDrawer(false)}
            >
                <View style={styles.drawerOverlay}>
                    <TouchableWithoutFeedback onPress={() => toggleDrawer(false)}>
                        <Animated.View style={[styles.drawerBackdrop, { opacity: backdropAnim }]} />
                    </TouchableWithoutFeedback>

                    <Animated.View style={[styles.drawerContent, { transform: [{ translateX: drawerAnim }] }]}>
                        {/* Drawer Gradient Background */}
                        <LinearGradient
                            colors={[currentThemeColor, '#FFFFFF']}
                            style={StyleSheet.absoluteFillObject}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 0, y: 0.3 }}
                        />

                        <View style={styles.drawerInner}>
                            <View style={styles.drawerHeader}>
                                <View style={[styles.drawerAvatarContainer, { borderColor: THEME.textPrimary }]}>
                                    <Image
                                        source={{ uri: `https://ui-avatars.com/api/?name=${username}&background=random&color=fff&size=128&bold=true` }}
                                        style={styles.drawerAvatar}
                                    />
                                </View>
                                <Text style={[styles.drawerUsername, { color: THEME.textPrimary }]}>{username}</Text>
                                <Text style={[styles.drawerHandle, { color: THEME.textSecondary }]}>@{username.toLowerCase().replace(/\s/g, '')}</Text>
                            </View>

                            <ScrollView style={{ flex: 1, paddingTop: 10 }}>
                                <Text style={[styles.drawerSectionLabel, { color: THEME.textSecondary }]}>MENU</Text>

                                <TouchableOpacity
                                    style={[styles.drawerItem, { backgroundColor: 'rgba(0,0,0,0.05)' }]}
                                    onPress={() => toggleDrawer(false)}
                                >
                                    <MaterialCommunityIcons name="view-dashboard-variant" size={24} color={THEME.textPrimary} />
                                    <Text style={[styles.drawerItemLabel, { color: THEME.textPrimary, fontWeight: '700' }]}>Dashboard</Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.drawerItem} onPress={() => { toggleDrawer(false); navigation.navigate('Profile'); }}>
                                    <MaterialCommunityIcons name="account-circle-outline" size={24} color={THEME.textSecondary} />
                                    <Text style={[styles.drawerItemLabel, { color: THEME.textPrimary }]}>Profile</Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.drawerItem} onPress={() => { toggleDrawer(false); navigation.navigate('Configurations'); }}>
                                    <MaterialCommunityIcons name="cog-outline" size={24} color={THEME.textSecondary} />
                                    <Text style={[styles.drawerItemLabel, { color: THEME.textPrimary }]}>Configurations</Text>
                                </TouchableOpacity>
                            </ScrollView>

                            <View style={[styles.drawerBottom, { borderTopColor: 'rgba(0,0,0,0.05)' }]}>
                                <TouchableOpacity onPress={() => setModalVisible(true)} style={[styles.logoutBtn, { backgroundColor: '#FFF5F5' }]}>
                                    <MaterialCommunityIcons name="logout-variant" color={THEME.danger} size={22} style={{ marginRight: 10 }} />
                                    <Text style={[styles.logoutText, { color: THEME.danger }]}>Sign Out</Text>
                                </TouchableOpacity>
                                <Text style={[styles.versionText, { color: THEME.textSecondary }]}>Version 1.0.0</Text>
                            </View>
                        </View>
                    </Animated.View>
                </View>
            </Modal>
        );
    };

    const renderCarousel = () => {
        const banners = dashboardData?.dashboard?.carousel || [];
        if (banners.length === 0) return null;

        return (
            <View style={styles.carouselSection}>
                <ScrollView
                    ref={scrollViewRef}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.carouselContainer}
                    onScroll={(e) => {
                        const slide = Math.ceil(e.nativeEvent.contentOffset.x / (width - 40));
                        if (slide !== activeBanner) setActiveBanner(slide);
                    }}
                    scrollEventThrottle={16}
                >
                    {banners.map((url, index) => (
                        <View key={index} style={styles.bannerWrapper}>
                            <Image source={{ uri: url }} style={styles.bannerImage} />
                            <LinearGradient
                                colors={['transparent', 'rgba(0,0,0,0.3)']}
                                style={StyleSheet.absoluteFill}
                            />
                        </View>
                    ))}
                </ScrollView>
                <View style={styles.paginationContainer}>
                    {banners.map((_, index) => (
                        <View
                            key={index}
                            style={[
                                styles.paginationDot,
                                activeBanner === index
                                    ? { backgroundColor: THEME.textPrimary, width: 20, opacity: 0.8 }
                                    : { backgroundColor: 'rgba(0,0,0,0.2)' }
                            ]}
                        />
                    ))}
                </View>
            </View>
        );
    };

    const renderFinanceCard = () => {
        const amountData = dashboardData?.dashboard?.amount || {};

        return (
            <Animated.View style={[styles.sectionContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
                {/* Premium Glass Card */}
                <View style={[styles.cardBase, styles.shadowProp]}>
                    <LinearGradient
                        colors={[THEME.glassFill, 'rgba(255,255,255,0.95)']}
                        style={StyleSheet.absoluteFillObject}
                    />

                    {/* Top Accent Line (Classy) */}
                    <View style={{ height: 3, width: '40%', backgroundColor: currentThemeColor, alignSelf: 'center', borderRadius: 2, marginTop: 4 }} />

                    <View style={{ padding: 24 }}>
                        {/* Header */}
                        <View style={styles.financeHeader}>
                            <View>
                                <Text style={[styles.labelFaint, { color: THEME.textSecondary }]}>TOTAL REVENUE</Text>
                                <Text style={[styles.bigMoneyText, { color: THEME.textPrimary }]}>
                                    ₹ {amountData.Total?.toLocaleString() || '0'}
                                </Text>
                            </View>
                            <View style={[styles.iconCircle, { backgroundColor: currentThemeColor }]}>
                                {/* Using darker icon color for contrast on pastel */}
                                <MaterialCommunityIcons name="finance" size={26} color={'rgba(0,0,0,0.6)'} />
                            </View>
                        </View>

                        <View style={[styles.divider, { backgroundColor: 'rgba(0,0,0,0.05)' }]} />

                        {/* Breakdown */}
                        <View style={styles.financeRow}>
                            <View style={styles.financeItem}>
                                <View style={styles.financeLabelRow}>
                                    <View style={[styles.dot, { backgroundColor: THEME.success }]} />
                                    <Text style={[styles.labelFaint, { color: THEME.textSecondary }]}>Collected</Text>
                                </View>
                                <Text style={[styles.valueText, { color: THEME.textPrimary }]}>
                                    ₹ {amountData.Paid?.toLocaleString() || '0'}
                                </Text>
                            </View>

                            <View style={[styles.verticalDivider, { backgroundColor: 'rgba(0,0,0,0.05)' }]} />

                            <View style={styles.financeItem}>
                                <View style={styles.financeLabelRow}>
                                    <View style={[styles.dot, { backgroundColor: THEME.danger }]} />
                                    <Text style={[styles.labelFaint, { color: THEME.textSecondary }]}>Pending</Text>
                                </View>
                                <Text style={[styles.valueText, { color: THEME.textPrimary }]}>
                                    ₹ {amountData.due?.toLocaleString() || '0'}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>
            </Animated.View>
        );
    };

    const renderStudentStats = () => {
        const studentData = dashboardData?.dashboard?.student || {};
        const boys = parseInt(studentData.Boy || 0);
        const girls = parseInt(studentData.Girl || 0);
        const total = boys + girls;

        const boyPercent = total > 0 ? (boys / total) * 100 : 0;
        const girlPercent = total > 0 ? (girls / total) * 100 : 0;

        return (
            <Animated.View style={[styles.sectionContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
                <Text style={[styles.sectionTitle, { color: THEME.textPrimary }]}>Demographics</Text>

                <View style={[styles.cardBase, styles.shadowProp, { padding: 24 }]}>
                    <LinearGradient
                        colors={[THEME.glassFill, 'rgba(255,255,255,0.95)']}
                        style={StyleSheet.absoluteFillObject}
                    />

                    <View style={styles.demoHeader}>
                        <View>
                            <Text style={[styles.statTotalLabel, { color: THEME.textSecondary }]}>Total Students</Text>
                            <Text style={[styles.statTotalValue, { color: THEME.textPrimary }]}>{total}</Text>
                        </View>
                        <View style={{ backgroundColor: currentThemeColor, padding: 10, borderRadius: 14 }}>
                            <MaterialCommunityIcons name="school-outline" size={28} color="rgba(0,0,0,0.7)" />
                        </View>
                    </View>

                    {/* Classy Thin Bar */}
                    <View style={[styles.barContainer, { backgroundColor: '#EDF2F7' }]}>
                        <View style={[styles.barSegment, { width: `${boyPercent}%`, backgroundColor: THEME.boy }]} />
                        <View style={[styles.barSegment, { width: `${girlPercent}%`, backgroundColor: THEME.girl }]} />
                    </View>

                    <View style={styles.demoLegend}>
                        <View style={styles.legendItem}>
                            <View style={[styles.legendDot, { backgroundColor: THEME.boy }]} />
                            <Text style={[styles.legendText, { color: THEME.textSecondary }]}>Boys: <Text style={[styles.legendValue, { color: THEME.textPrimary }]}>{boys}</Text></Text>
                        </View>
                        <View style={styles.legendItem}>
                            <View style={[styles.legendDot, { backgroundColor: THEME.girl }]} />
                            <Text style={[styles.legendText, { color: THEME.textSecondary }]}>Girls: <Text style={[styles.legendValue, { color: THEME.textPrimary }]}>{girls}</Text></Text>
                        </View>
                    </View>
                </View>
            </Animated.View>
        );
    };

    const QuickActionItem = ({ icon, title, color }) => (
        <TouchableOpacity style={[styles.actionItem, styles.shadowProp]} activeOpacity={0.7}>
            <View style={[styles.actionContent, { backgroundColor: 'rgba(255,255,255,0.9)' }]}>
                <View style={[styles.actionIconCircle, { backgroundColor: color + '15' }]}>
                    <MaterialCommunityIcons name={icon} size={24} color={color} />
                </View>
                <Text style={[styles.actionText, { color: THEME.textPrimary }]}>{title}</Text>
            </View>
        </TouchableOpacity>
    );

    if (loading && !refreshing) return <Loader visible={true} />;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />

            {/* --- RANDOMIZED CLASSY BACKGROUND --- */}
            {/* Extended Gradient to cover more of the screen */}
            <LinearGradient
                colors={[currentThemeColor, currentThemeColor, '#FFFFFF']}
                locations={[0, 0.5, 1]}
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
            />
            {/* Subtle Overlay Gradient for Depth */}
            <LinearGradient
                colors={['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.5)']}
                style={StyleSheet.absoluteFill}
                pointerEvents="none"
            />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={THEME.textPrimary}
                        colors={[THEME.textPrimary]}
                    />
                }
                showsVerticalScrollIndicator={false}
            >
                {/* HEADER */}
                <View style={styles.header}>
                    {/* TRANSPARENT HAMBURGER BUTTON */}
                    <TouchableOpacity
                        onPress={() => toggleDrawer(true)}
                        style={styles.transparentMenuBtn}
                        activeOpacity={0.6}
                    >
                        <MaterialCommunityIcons name="sort-variant" size={30} color={THEME.textPrimary} />
                    </TouchableOpacity>

                    <View style={{ flex: 1, paddingHorizontal: 15 }}>
                        <Text style={[styles.dateText, { color: THEME.textSecondary }]}>{today}</Text>
                        <Text style={[styles.greeting, { color: THEME.textPrimary }]}>Hello, {username}</Text>
                    </View>

                    <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.profileBtn}>
                        <Image
                            source={{ uri: `https://ui-avatars.com/api/?name=${username}&background=0D0D0D&color=fff&size=128&bold=true` }}
                            style={styles.avatar}
                        />
                    </TouchableOpacity>
                </View>

                {/* BANNERS */}
                {renderCarousel()}

                {/* FINANCE CARD */}
                {renderFinanceCard()}

                {/* STUDENT DEMOGRAPHICS */}
                {renderStudentStats()}

                {/* QUICK ACTIONS */}
                <Animated.View style={[styles.sectionContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
                    <Text style={[styles.sectionTitle, { color: THEME.textPrimary }]}>Quick Access</Text>
                    <View style={styles.grid}>
                        <QuickActionItem icon="file-document-outline" title="Reports" color="#D97706" />
                        <QuickActionItem icon="calendar-check" title="Attendance" color="#059669" />
                        <QuickActionItem icon="bus-marker" title="Transport" color="#2563EB" />
                        <QuickActionItem icon="cog-outline" title="Configuration" color="#9333EA" />
                    </View>
                </Animated.View>

                <View style={{ height: 40 }} />
            </ScrollView>

            <CustomModal
                visible={modalVisible}
                title="Logout"
                message="Are you sure you want to logout?"
                type="info"
                onClose={() => setModalVisible(false)}
                onConfirm={handleLogout}
            />

            {renderCustomDrawer()}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scrollContent: {
        paddingTop: Platform.OS === 'android' ? 45 : 60,
        paddingBottom: 40,
    },
    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    // CHANGED: Transparent styled button
    transparentMenuBtn: {
        padding: 5,
        // No background, no shadow, no border
        backgroundColor: 'transparent',
    },
    dateText: {
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1.2,
        marginBottom: 4,
    },
    greeting: {
        fontSize: 22,
        fontWeight: '700',
        letterSpacing: -0.5,
    },
    profileBtn: {
        borderRadius: 25,
        padding: 2,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.1)',
        backgroundColor: '#fff',
    },
    avatar: {
        width: 42,
        height: 42,
        borderRadius: 21,
    },
    // Carousel
    carouselSection: {
        marginBottom: 30,
    },
    carouselContainer: {
        paddingLeft: 20,
        paddingRight: 5,
    },
    bannerWrapper: {
        width: width - 40,
        height: 170,
        marginRight: 15,
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 8,
        backgroundColor: '#fff',
    },
    bannerImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    paginationContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 15,
    },
    paginationDot: {
        height: 6,
        width: 6,
        borderRadius: 3,
        marginHorizontal: 4,
    },
    // Sections
    sectionContainer: {
        paddingHorizontal: 20,
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 15,
        letterSpacing: -0.3,
    },
    // Cards
    cardBase: {
        borderRadius: 24,
        backgroundColor: '#fff',
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.8)',
    },
    shadowProp: {
        shadowColor: "#94A3B8",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.1,
        shadowRadius: 15,
        elevation: 6,
    },

    // Finance Card
    financeHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    labelFaint: {
        fontSize: 11,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 6,
    },
    bigMoneyText: {
        fontSize: 34,
        fontWeight: '800',
        letterSpacing: -1,
    },
    iconCircle: {
        width: 48,
        height: 48,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    divider: {
        height: 1,
        marginVertical: 20,
    },
    financeRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    financeItem: {
        flex: 1,
    },
    financeLabelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 8,
    },
    verticalDivider: {
        width: 1,
        height: 36,
        marginHorizontal: 24,
    },
    valueText: {
        fontSize: 20,
        fontWeight: '700',
        letterSpacing: -0.5,
    },
    // Demographics Card
    demoHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    statTotalLabel: {
        fontSize: 14,
        fontWeight: '600',
    },
    statTotalValue: {
        fontSize: 30,
        fontWeight: '800',
        letterSpacing: -1,
    },
    barContainer: {
        height: 8,
        borderRadius: 4,
        flexDirection: 'row',
        overflow: 'hidden',
        marginBottom: 20,
    },
    barSegment: {
        height: '100%',
    },
    demoLegend: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 24,
    },
    legendDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 8,
    },
    legendText: {
        fontSize: 13,
        fontWeight: '600',
    },
    legendValue: {
        fontWeight: '700',
        marginLeft: 6,
    },
    // Grid
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    actionItem: {
        width: '48%',
        marginBottom: 16,
        borderRadius: 20,
        backgroundColor: '#fff',
    },
    actionContent: {
        padding: 18,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: 20,
    },
    actionIconCircle: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionText: {
        fontSize: 14,
        fontWeight: '700',
        flex: 1,
        marginLeft: 12,
    },
    // --- DRAWER STYLES ---
    drawerOverlay: {
        flex: 1,
        flexDirection: 'row',
    },
    drawerBackdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    drawerContent: {
        width: DRAWER_WIDTH,
        height: '100%',
        backgroundColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: { width: 5, height: 0 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 20,
    },
    drawerInner: {
        flex: 1,
    },
    drawerHeader: {
        paddingTop: 60,
        paddingBottom: 30,
        alignItems: 'center',
    },
    drawerAvatarContainer: {
        marginBottom: 16,
        borderRadius: 55,
        padding: 4,
        borderWidth: 1,
    },
    drawerAvatar: {
        width: 90,
        height: 90,
        borderRadius: 45,
    },
    drawerUsername: {
        fontSize: 22,
        fontWeight: '800',
        marginBottom: 4,
        letterSpacing: -0.5,
    },
    drawerHandle: {
        fontSize: 14,
        fontWeight: '500',
        opacity: 0.8,
    },
    drawerSectionLabel: {
        fontSize: 11,
        fontWeight: '800',
        marginLeft: 25,
        marginBottom: 15,
        letterSpacing: 1.5,
        opacity: 0.5,
        textTransform: 'uppercase',
    },
    drawerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 25,
        marginHorizontal: 12,
        borderRadius: 16,
        marginBottom: 8,
    },
    drawerItemLabel: {
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 16,
    },
    drawerBottom: {
        padding: 24,
        borderTopWidth: 1,
    },
    logoutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 18,
        marginBottom: 16,
    },
    logoutText: {
        fontSize: 16,
        fontWeight: '700',
    },
    versionText: {
        textAlign: 'center',
        fontSize: 12,
        fontWeight: '500',
        opacity: 0.6,
    },
});

export default DashboardScreen;
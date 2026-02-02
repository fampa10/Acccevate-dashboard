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
    Easing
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

// --- THEME CONFIGURATION ---
const THEME = {
    gradientStart: '#1565c0',  // Bright Royal Blue
    gradientMiddle: '#0e1844', // Deep Navy
    gradientEnd: '#000020',    // Almost Black

    white: '#FFFFFF',
    glassBorder: 'rgba(255,255,255,0.15)',
    glassFill: 'rgba(255,255,255,0.05)',

    // Semantic Colors
    gold: '#FFD700',
    success: '#00E676',
    danger: '#FF5252',
    boy: '#448AFF',    // Blue for boys
    girl: '#FF4081',   // Pink for girls
};

const DashboardScreen = () => {
    const navigation = useNavigation();
    const [username, setUsername] = useState('Admin');
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [activeBanner, setActiveBanner] = useState(0);

    // Dynamic Color from API (default to Gold if not found)
    const dynamicColor = dashboardData?.dashboard?.color?.dynamic_color || THEME.gold;

    // Animation Values
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(50)).current; // Slide up from 50px

    // Get Today's Date for Header
    const today = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
    });

    const loadData = async () => {
        try {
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
            startEntryAnimation(); // Trigger animation on data load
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
                toValue: 0, // Slide to original position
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
        }, 3000); // 3 seconds loop

        return () => clearInterval(interval);
    }, [dashboardData]);

    // --- SUB-COMPONENTS ---

    const scrollViewRef = useRef(null);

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
                        // Only update state on manual scroll if we want to pause auto-scroll? 
                        // For simplicity, just sync state.
                        const slide = Math.ceil(e.nativeEvent.contentOffset.x / (width - 40));
                        if (slide !== activeBanner) setActiveBanner(slide);
                    }}
                    scrollEventThrottle={16}
                >
                    {banners.map((url, index) => (
                        <View key={index} style={styles.bannerWrapper}>
                            <Image source={{ uri: url }} style={styles.bannerImage} />
                            <LinearGradient
                                colors={['transparent', 'rgba(0,0,0,0.5)']}
                                style={StyleSheet.absoluteFill}
                            />
                        </View>
                    ))}
                </ScrollView>
                {/* Pagination Dots */}
                <View style={styles.paginationContainer}>
                    {banners.map((_, index) => (
                        <View
                            key={index}
                            style={[
                                styles.paginationDot,
                                activeBanner === index
                                    ? { backgroundColor: dynamicColor, width: 20 }
                                    : { backgroundColor: 'rgba(255,255,255,0.3)' }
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
                <LinearGradient
                    colors={['rgba(255,255,255,0.12)', 'rgba(255,255,255,0.03)']}
                    style={[styles.financeCard, { borderColor: dynamicColor + '40' }]} // Dynamic Border
                >
                    {/* Decorative Background Circles for Texture */}
                    <View style={[styles.bgCircle, { top: -30, right: -30, width: 100, height: 100 }]} />
                    <View style={[styles.bgCircle, { bottom: -50, left: -20, width: 150, height: 150 }]} />

                    {/* Header */}
                    <View style={styles.financeHeader}>
                        <View>
                            <Text style={[styles.labelFaint, { color: dynamicColor }]}>TOTAL REVENUE</Text>
                            <Text style={styles.bigMoneyText}>
                                ₹ {amountData.Total?.toLocaleString() || '0'}
                            </Text>
                        </View>
                        <View style={[styles.iconCircle, { backgroundColor: dynamicColor + '20' }]}>
                            <MaterialCommunityIcons name="chart-timeline-variant" size={24} color={dynamicColor} />
                        </View>
                    </View>

                    <View style={styles.divider} />

                    {/* Breakdown */}
                    <View style={styles.financeRow}>
                        <View style={styles.financeItem}>
                            <View style={styles.financeLabelRow}>
                                <View style={[styles.dot, { backgroundColor: THEME.success }]} />
                                <Text style={styles.labelFaint}>Collected</Text>
                            </View>
                            <Text style={styles.valueText}>
                                ₹ {amountData.Paid?.toLocaleString() || '0'}
                            </Text>
                        </View>

                        <View style={styles.verticalDivider} />

                        <View style={styles.financeItem}>
                            <View style={styles.financeLabelRow}>
                                <View style={[styles.dot, { backgroundColor: THEME.danger }]} />
                                <Text style={styles.labelFaint}>Pending</Text>
                            </View>
                            <Text style={styles.valueText}>
                                ₹ {amountData.due?.toLocaleString() || '0'}
                            </Text>
                        </View>
                    </View>
                </LinearGradient>
            </Animated.View>
        );
    };

    const renderStudentStats = () => {
        const studentData = dashboardData?.dashboard?.student || {};
        const boys = parseInt(studentData.Boy || 0);
        const girls = parseInt(studentData.Girl || 0);
        const total = boys + girls;

        // Calculate percentages for the bar
        const boyPercent = total > 0 ? (boys / total) * 100 : 0;
        const girlPercent = total > 0 ? (girls / total) * 100 : 0;

        return (
            <Animated.View style={[styles.sectionContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
                <Text style={styles.sectionTitle}>Demographics</Text>

                <LinearGradient
                    colors={[THEME.glassFill, 'rgba(0,0,0,0.2)']}
                    style={styles.demographicsCard}
                >
                    <View style={styles.glassBorder} />

                    <View style={styles.demoHeader}>
                        <View>
                            <Text style={styles.statTotalLabel}>Total Students</Text>
                            <Text style={styles.statTotalValue}>{total}</Text>
                        </View>
                        <MaterialCommunityIcons name="school-outline" size={32} color="rgba(255,255,255,0.5)" />
                    </View>

                    {/* Visual Bar Graph */}
                    <View style={styles.barContainer}>
                        <View style={[styles.barSegment, { width: `${boyPercent}%`, backgroundColor: THEME.boy, borderTopLeftRadius: 4, borderBottomLeftRadius: 4 }]} />
                        <View style={[styles.barSegment, { width: `${girlPercent}%`, backgroundColor: THEME.girl, borderTopRightRadius: 4, borderBottomRightRadius: 4 }]} />
                    </View>

                    {/* Legend */}
                    <View style={styles.demoLegend}>
                        <View style={styles.legendItem}>
                            <View style={[styles.legendDot, { backgroundColor: THEME.boy }]} />
                            <Text style={styles.legendText}>Boys: <Text style={styles.legendValue}>{boys}</Text></Text>
                        </View>
                        <View style={styles.legendItem}>
                            <View style={[styles.legendDot, { backgroundColor: THEME.girl }]} />
                            <Text style={styles.legendText}>Girls: <Text style={styles.legendValue}>{girls}</Text></Text>
                        </View>
                    </View>
                </LinearGradient>
            </Animated.View>
        );
    };

    const QuickActionItem = ({ icon, title, color }) => (
        <TouchableOpacity style={styles.actionItem} activeOpacity={0.7}>
            <LinearGradient
                colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.01)']}
                style={styles.actionGradient}
            >
                <View style={styles.glassBorder} />
                <View style={[styles.actionIconCircle, { backgroundColor: color + '20' }]}>
                    <MaterialCommunityIcons name={icon} size={26} color={color} />
                </View>
                <Text style={styles.actionText}>{title}</Text>
                <MaterialCommunityIcons name="chevron-right" size={20} color="rgba(255,255,255,0.3)" style={styles.actionArrow} />
            </LinearGradient>
        </TouchableOpacity>
    );

    if (loading && !refreshing) return <Loader visible={true} />;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={THEME.gradientStart} />

            {/* --- GLOBAL BACKGROUND GRADIENT --- */}
            <LinearGradient
                colors={[THEME.gradientStart, THEME.gradientMiddle, THEME.gradientEnd]}
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            />

            {/* --- WATERMARK --- */}
            <View style={styles.watermarkContainer} pointerEvents="none">
                <MaterialCommunityIcons name="shield-account-outline" size={450} color="rgba(255,255,255,0.02)" />
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={THEME.white}
                        colors={[dynamicColor]} // Dynamic Refresh Spinner
                    />
                }
                showsVerticalScrollIndicator={false}
            >
                {/* HEADER */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.dateText}>{today}</Text>
                        <Text style={styles.greeting}>Hello, {username}</Text>
                    </View>
                    <TouchableOpacity onPress={() => setModalVisible(true)} style={[styles.profileBtn, { borderColor: dynamicColor + '40' }]}>
                        <Image
                            source={{ uri: `https://ui-avatars.com/api/?name=${username}&background=${dynamicColor.replace('#', '')}&color=000&size=128&bold=true` }}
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
                    <Text style={styles.sectionTitle}>Quick Access</Text>
                    <View style={styles.grid}>
                        <QuickActionItem icon="file-document-outline" title="Reports" color="#FFAB00" />
                        <QuickActionItem icon="calendar-check" title="Attendance" color="#00E676" />
                        <QuickActionItem icon="bus-marker" title="Transport" color="#2979FF" />
                        <QuickActionItem icon="cog-outline" title="Configuration" color="#EA80FC" />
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
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    watermarkContainer: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        top: 50,
    },
    scrollContent: {
        paddingTop: Platform.OS === 'android' ? 20 : 60,
        paddingBottom: 40,
    },
    // Header
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 25,
        marginTop: 20,
    },
    dateText: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.6)',
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 4,
    },
    greeting: {
        fontSize: 26,
        color: THEME.white,
        fontWeight: 'bold',
    },
    profileBtn: {
        borderWidth: 2,
        borderRadius: 25,
        padding: 3,
    },
    avatar: {
        width: 42,
        height: 42,
        borderRadius: 21,
    },
    // Carousel
    carouselSection: {
        marginBottom: 25,
    },
    carouselContainer: {
        paddingLeft: 20,
        paddingRight: 5,
    },
    bannerWrapper: {
        width: width - 40,
        height: 160,
        marginRight: 15,
        borderRadius: 16,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: THEME.glassBorder,
    },
    bannerImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    paginationContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 10,
    },
    paginationDot: {
        height: 6,
        width: 6,
        borderRadius: 3,
        marginHorizontal: 3,
    },
    // Sections
    sectionContainer: {
        paddingHorizontal: 20,
        marginBottom: 25,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: THEME.white,
        marginBottom: 15,
        opacity: 0.9,
    },
    // Finance Card
    financeCard: {
        borderRadius: 20,
        padding: 24,
        position: 'relative',
        overflow: 'hidden',
        borderWidth: 1,
    },
    glassBorder: {
        ...StyleSheet.absoluteFillObject,
        borderWidth: 1,
        borderColor: THEME.glassBorder,
        borderRadius: 20,
    },
    bgCircle: {
        position: 'absolute',
        borderRadius: 100,
        backgroundColor: 'rgba(255,255,255,0.03)',
    },
    financeHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    labelFaint: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 11,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 4,
    },
    bigMoneyText: {
        fontSize: 34,
        fontWeight: 'bold',
        color: THEME.white,
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    iconCircle: {
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    divider: {
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.1)',
        marginVertical: 18,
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
        marginBottom: 4,
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 6,
    },
    verticalDivider: {
        width: 1,
        height: 30,
        backgroundColor: 'rgba(255,255,255,0.1)',
        marginHorizontal: 20,
    },
    valueText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: THEME.white,
    },
    // Demographics Card
    demographicsCard: {
        padding: 20,
        borderRadius: 20,
        position: 'relative',
    },
    demoHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    statTotalLabel: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.7)',
    },
    statTotalValue: {
        fontSize: 28,
        fontWeight: 'bold',
        color: THEME.white,
    },
    barContainer: {
        height: 8,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 4,
        flexDirection: 'row',
        overflow: 'hidden',
        marginBottom: 15,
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
        marginRight: 20,
    },
    legendDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 8,
    },
    legendText: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.7)',
    },
    legendValue: {
        color: THEME.white,
        fontWeight: '700',
    },
    // Grid
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    actionItem: {
        width: '48%',
        marginBottom: 15,
        borderRadius: 20,
        overflow: 'hidden',
    },
    actionGradient: {
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative',
    },
    actionIconCircle: {
        width: 38,
        height: 38,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionText: {
        fontSize: 13,
        fontWeight: '600',
        color: THEME.white,
        flex: 1,
        marginLeft: 10,
    },
    actionArrow: {
        opacity: 0.5,
    }
});

export default DashboardScreen;
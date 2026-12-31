import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Modal,
    Pressable,
    StyleSheet,
    Image,
    ImageSource,
    Alert as RAlert
} from "react-native";

import { StackActions, useNavigation, useRoute } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../../navigation/type';
import Ionicons from 'react-native-vector-icons/Ionicons';

import Logo from "../../../../assets/logos/red-white-icon.png";
import Auction from "../../../../assets/icons/auction.png";
import Cart from "../../../../assets/icons/cart.png";
import Chat from "../../../../assets/icons/inbox-chat.png";
import Plus from "../../../../assets/icons/plus.png";
import Refresh from "../../../../assets/icons/refresh.png";
import Favorite from "../../../../assets/icons/favorite2.png";
import RefreshBadge from "../../../../assets/icons/refresh-badge.png";
import EyeDoc from "../../../../assets/icons/eye-doc.png";
import Report from "../../../../assets/icons/report.png";
import ReportUser from "../../../../assets/icons/report-user.png";
import BlockUser from "../../../../assets/icons/block-user.png";
import Similar from "../../../../assets/icons/similar.png";
import Dashboard from "../../../../assets/icons/menu.png";
import { getApiErrorMessage2, getInitials } from '../../lib/utils';
import { useAuthStore } from '../../modules/auth/store/auth.store';
import { useUserImage } from '../../modules/user/hooks';
import { MarketApi } from '../../modules/market/api/market.api';
import { useQueryClient } from '@tanstack/react-query';
import Alert from './Alert';
import { CreateReportModal } from '../../modules/market/components/CreateReportModal';
import { ReportUserModal } from '../../modules/user/components/ReportUserModal';


type HomeNavigationProp = NativeStackNavigationProp<AppStackParamList>;

type TextPosition = "left" | "center" | "right";
type MenuAction = "Marketplace Profile"
    | "Marketplace"
    | "Create Listing"
    | "Live Auctions"
    | "Saved"
    | "Refresh"
    | "Renew All"
    | "Overview"
    | "Muvie Live Home"
    | "Report Listing"
    | "Similar Listings"
    | "Report User"
    | "Block User"
    | "Seller Dashboard"
    | "Marketplace Inbox"

type Screens =
    | "seller-dashboard"
    | "seller-profile"
    | "owned-listings"
    | "owned-listing"
    | "market-listings"
    | "market-listing"
    | "listing-categories"
    | "listing-subcategories"
    | "saved-listings"
    | "chat-inbox"
    | "all";

const menuItems: { label: MenuAction; icon?: string | any; image?: any; screens: Screens[] }[] = [
    // {
    //     label: "Marketplace Profile", icon: "person-circle-outline",
    //     screens: ["market-listing"]
    // },
    { label: "Marketplace", image: Cart, screens: ["seller-dashboard", "listing-categories", "listing-subcategories", "owned-listing", "owned-listings", "saved-listings", "chat-inbox"] },
    { label: "Live Auctions", image: Auction, screens: ["seller-dashboard", "listing-categories", "listing-subcategories", "market-listings", "market-listing", "saved-listings"] },
    { label: "Saved", image: Favorite, screens: ["seller-dashboard", "listing-categories", "listing-subcategories", "market-listings", "market-listing"] },
    { label: "Refresh", image: Refresh, screens: ["seller-dashboard", "listing-categories", "listing-subcategories"] },
    { label: "Renew All", image: RefreshBadge, screens: ["owned-listings"] },
    { label: "Report Listing", image: Report, screens: ["market-listing"] },
    { label: "Similar Listings", image: Similar, screens: ["market-listing"] },
    { label: "Report User", image: ReportUser, screens: ["seller-profile"] },
    { label: "Block User", image: BlockUser, screens: ["seller-profile"] },
    { label: "Create Listing", image: Plus, screens: ["all"] },
    { label: "Marketplace Inbox", image: Chat, screens: ["all"] },
    { label: "Overview", image: Dashboard, screens: ["all"] },
    { label: "Muvie Live Home", image: Logo, screens: ["all"] },
];

interface Props {
    title?: string;
    textPosition?: TextPosition;
    onRightButtonPress?: () => void;
    rightIconName?: string;
    textLeftSpace?: string;
    hasAvatar?: boolean;
    screen?: Screens;
    listingId?: string;
    userId?: string;
}

export function ScreenTopCenter({
    title, textPosition = 'center',
    onRightButtonPress, rightIconName,
    textLeftSpace = 'left-24',
    hasAvatar = false,
    screen,
    listingId,
    userId,
}: Props) {
    const insets = useSafeAreaInsets();
    const user = useAuthStore(state => state.user);
    const navigation = useNavigation<HomeNavigationProp>();
    const queryClient = useQueryClient();
    const route = useRoute();
    const [menuVisible, setMenuVisible] = useState(false);
    const userAvatar = useUserImage('avatar');
    const [isUpdating, setIsUpdating] = useState(false);
    const [isReporting, setIsReporting] = useState(false);
    const [isBlocking, setIsBlocking] = useState(false);
    const [alert, setAlert] = useState<{ title: string; message: string } | null>(
        null,
    );
    const [alertType, setAlertType] = useState('');

    const handleMenuAction = (action: MenuAction | undefined) => {
        setMenuVisible(false);

        switch (action) {
            case "Marketplace Profile":
                navigation.navigate("Profile");
                break;
            case "Marketplace":
                navigation.navigate('MarketListings', {});
                break;
            case "Live Auctions":
                navigation.navigate("LiveAuctions");
                break;
            case "Saved":
                navigation.navigate("MarketSavedListings");
                break;
            case "Refresh":
                if (onRightButtonPress) {
                    onRightButtonPress();
                } else {
                    navigation.dispatch(StackActions.replace(route.name, route.params));
                }
                break;
            case "Renew All":
                renewAllListings();
                break;
            case "Report Listing":
                setIsReporting(true)
                break;
            case "Similar Listings":
                navigation.navigate('MarketListings', {
                    similarListingId: listingId,
                });
                break;
            case "Report User":
                setIsReporting(true)
                break;
            case "Block User":
                setIsBlocking(true)
                break;
            case "Create Listing":
                navigation.navigate("CreateMarketListing", {});
                break;
            case "Marketplace Inbox":
                navigation.navigate("ChatInbox", {type: "market"});
                break;
            case "Overview":
                navigation.navigate("SellerDashboard");
                break;
            case "Muvie Live Home":
                navigation.navigate("Home");
                break;
        }
    };

    const handleBackBtnAction = (action: Screens | undefined) => {

        switch (action) {
            case "owned-listing":
                navigation.navigate("SellerMarketListings");
                break;
            default:
                navigation.goBack();
        }
    };

    const avatarUri = userAvatar.uri;
    const home = menuItems.at(-1);
    const overview = menuItems.at(-2);
    const inbox = menuItems.at(-3);
    const createListing = menuItems.at(-4);

    const renewAllListings = async () => {

        setIsUpdating(true);

        try {
            const resp = await MarketApi.renewAllListings();
            await queryClient.invalidateQueries({
                queryKey: ['market-owned-listings'],
            });

            setAlert({
                title: "Renew All Listings",
                message: resp.data.message,
            });
            setAlertType("success");

        } catch (error) {
            setAlert({
                title: 'Listing Renewal failed',
                message: getApiErrorMessage2(error, 'Please try again in a moment.'),
            });
            setAlertType("error");
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <>
            <View
                className="flex-row flex-nowrap items-center justify-between pb-8"
                style={{
                    paddingTop: insets.top + 7,
                    position: 'relative',
                    zIndex: 1000
                }}
            >
                <TouchableOpacity
                    className="absolute left-0 h-10 w-10 items-center justify-center rounded-full bg-neutral-900"
                    activeOpacity={0.8}
                    onPress={() => handleBackBtnAction(screen)}
                    style={{
                        position: 'absolute',
                        left: 3,
                    }}
                >
                    <Ionicons name="chevron-back" size={28} color="#fff" />
                </TouchableOpacity>
                <View className={`absolute ${textPosition === 'left' ? textLeftSpace : 'left-0 right-0 items-center'}`}>
                    <Text
                        className="text-white text-xl"
                    >
                        {title}
                    </Text>

                </View>

                {rightIconName && !hasAvatar ? (
                    <TouchableOpacity
                        className={`absolute right-0 h-10 w-10 items-center justify-center rounded-full bg-neutral-900 ${menuVisible ? 'bg-primary' : ''}`}
                        activeOpacity={0.8}
                        onPress={rightIconName === "ellipsis-horizontal" && !onRightButtonPress
                            ? () => setMenuVisible(true)
                            : onRightButtonPress}
                    >
                        <Ionicons name={rightIconName} size={28} color="#fff" />
                    </TouchableOpacity>
                ) : ''}
                {hasAvatar && (
                    <TouchableOpacity
                        className={`absolute right-0 h-10 w-10 items-center justify-center rounded-full bg-neutral-900 ${menuVisible ? 'bg-primary' : ''}`}
                        activeOpacity={0.8}
                        onPress={rightIconName === "ellipsis-horizontal"
                            ? () => setMenuVisible(true)
                            : onRightButtonPress}
                    >
                        {userAvatar ? (
                            <Image
                                source={{
                                    uri: avatarUri
                                }}
                                resizeMode="cover"
                                className="h-full w-full justify-center rounded-full"
                            />

                        ) : user ?
                            (
                                <Text className="text-black text-2xl font-bold">
                                    {getInitials(user.name)}
                                </Text>
                            ) : (
                                <Ionicons name="person" size={22} color="#fff" />
                            )}
                    </TouchableOpacity>
                )}

            </View>

            {rightIconName === "ellipsis-horizontal" && (
                <Modal
                    transparent
                    animationType="fade"
                    visible={menuVisible}
                    statusBarTranslucent
                    onRequestClose={() => setMenuVisible(false)}
                >
                    <View style={styles.menuOverlay}>
                        <Pressable
                            accessibilityLabel="Close menu"
                            onPress={() => setMenuVisible(false)}
                            style={StyleSheet.absoluteFill}
                        />
                        <View style={[styles.menu, { top: insets.top + 80 }]}>
                            {menuItems.map(item => (
                                screen !== undefined && item.screens.includes(screen) &&
                                <TouchableOpacity
                                    key={item.label}
                                    accessibilityRole="button"
                                    accessibilityLabel={item.label}
                                    activeOpacity={0.7}
                                    onPress={() => handleMenuAction(item.label)}
                                    style={styles.menuItem}
                                >
                                    {item.icon ?
                                        <Ionicons name={item.icon} size={22} color="#fff" />
                                        :
                                        <Image source={item.image} className="h-6 w-6" resizeMode="contain" />
                                    }
                                    <Text style={styles.menuItemText}>{item.label}</Text>
                                </TouchableOpacity>
                            ))}
                            <TouchableOpacity
                                key={createListing?.label}
                                accessibilityRole="button"
                                accessibilityLabel={createListing?.label}
                                activeOpacity={0.7}
                                onPress={() => handleMenuAction(createListing?.label)}
                                style={styles.menuItem}
                            >
                                {createListing?.icon ?
                                    <Ionicons name={createListing?.icon} size={22} color="#fff" />
                                    :
                                    <Image source={createListing?.image} className="h-6 w-6" resizeMode="contain" />
                                }
                                <Text style={styles.menuItemText}>{createListing?.label}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                key={inbox?.label}
                                accessibilityRole="button"
                                accessibilityLabel={inbox?.label}
                                activeOpacity={0.7}
                                onPress={() => handleMenuAction(inbox?.label)}
                                style={styles.menuItem}
                            >
                                {inbox?.icon ?
                                    <Ionicons name={inbox?.icon} size={22} color="#fff" />
                                    :
                                    <Image source={inbox?.image} className="h-6 w-6" resizeMode="contain" />
                                }
                                <Text style={styles.menuItemText}>{inbox?.label}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                key={overview?.label}
                                accessibilityRole="button"
                                accessibilityLabel={overview?.label}
                                activeOpacity={0.7}
                                onPress={() => handleMenuAction(overview?.label)}
                                style={styles.menuItem}
                            >
                                {overview?.icon ?
                                    <Ionicons name={overview?.icon} size={22} color="#fff" />
                                    :
                                    <Image source={overview?.image} className="h-6 w-6" resizeMode="contain" />
                                }
                                <Text style={styles.menuItemText}>{overview?.label}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                key={home?.label}
                                accessibilityRole="button"
                                accessibilityLabel={home?.label}
                                activeOpacity={0.7}
                                onPress={() => handleMenuAction(home?.label)}
                                style={styles.menuItem}
                            >
                                {home?.icon ?
                                    <Ionicons name={home?.icon} size={22} color="#fff" />
                                    :
                                    <Image source={home?.image} className="h-6 w-6" resizeMode="contain" />
                                }
                                <Text style={styles.menuItemText}>{home?.label}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>
            )}
            <CreateReportModal
                visible={isReporting}
                setVisible={setIsReporting}
                listingId={listingId}
            />

            <ReportUserModal
                visible={isReporting}
                setVisible={setIsReporting}
                userId={userId}
            />

            <Alert
                visible={alert !== null}
                title={alert?.title}
                message={alert?.message}
                type={alertType}
                showConfirm
                onClose={() => setAlert(null)}
                onConfirm={() => setAlert(null)}
            />
        </>
    )
}

const styles = StyleSheet.create({
    menuOverlay: {
        flex: 1,
    },
    menu: {
        position: "absolute",
        right: 12,
        width: 240,
        paddingVertical: 6,
        borderRadius: 12,
        backgroundColor: "#1c1c1e",
        elevation: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    menuItem: {
        minHeight: 48,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 16,
    },
    menuItemText: {
        color: "#fff",
        fontSize: 15,
    },
});
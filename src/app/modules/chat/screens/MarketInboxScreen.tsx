
import React, { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import {
    SafeAreaView,
    ScrollView,
    View,
    Text,
    TouchableOpacity,
    Image,
    Alert,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';

import BottomTab from '../../../components/ui/BottomTab';
import { ScreenTopCenter } from '../../../components/ui/ScreenTopCenter';
import SearchInput from '../../../components/form/SearchInput';

import { UserStackParamList } from '../../../navigation/type';

import {
    useChats,
} from '../hooks';
import ChatColumn from '../components/ChatColumn';
import { ChatSkeleton } from '../../../components/ui/loaders';
import AppActivityIndicator from '../../../components/ui/AppActivityIndicator';
import { Chat } from '../api/chat.types';
import { GlobalScrollView } from '../../../components/utils/GlobalScrollView';
import ChatHeader from '../components/ChatHeader';

type HomeNavigationProp = NativeStackNavigationProp<UserStackParamList>;
const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE = 400;

export function MarketInboxScreen({
    route,
}: NativeStackScreenProps<UserStackParamList, 'ChatInbox'>) {
    const {
        type: routeType
    } = route.params;
    const navigation = useNavigation<HomeNavigationProp>();
    const queryClient = useQueryClient();
    const [listingType, setListingType] = useState('');
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [page, setPage] = useState(1);
    const [showFilters, setShowFilters] = useState(false);

    const {
        chats,
        unread,
        pagination,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
        isRefetching,
    } = useChats({
        type: 'market',
        page,
        size: PAGE_SIZE,
        search: debouncedSearch || undefined,
    });

    const handleSearch = () => {
        setDebouncedSearch(search.trim());
    };

    // Filter subchats in real time
    const filteredChats = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return chats;
        }

        return chats.filter(chat =>
            (chat.listing_name || chat.user_name).toLowerCase().includes(query)
        );

    }, [chats, search]);

    const handleNav = (chat: Chat) => {
        navigation.navigate('ChatMessage', {
            chatId: chat.id,
            userName: chat.user_name,
            type: routeType
        });

    };

    const handleClearFilters = () => {
        setListingType('');
        setPage(1);
        setShowFilters(false);
    };

    const handleRefresh = () => {
        refetch();
    };

    const onRefresh = () => {
        refetch();
    }

    // const title = subString(chatName, 30);

    const title = routeType === "market" ? "Marketplace Inbox" : "My Messages"

    return (
        <SafeAreaView className="flex-1 bg-black pt-2">

            <ChatHeader
                onBack={() => navigation.goBack()}
                title={title}
                screen="market-chat-inbox"
                unread={unread}
            />

            <View className="flex-row items-center justify-between px-4 mt-6 gap-6">
                <SearchInput
                    value={search}
                    onChangeText={setSearch}
                    onSearch={handleSearch}
                    placeholder="Search messages..."
                    containerClassName="flex w-[80%] border border-white/80 h-12"
                />

            </View>

            <GlobalScrollView showsVerticalScrollIndicator={false} onRefresh={onRefresh}>
                <View className="flex bg-black px-2 mb-32 mt-3">

                    {isLoading ? (
                        <AppActivityIndicator fullScreen />
                    ) : isError ? (
                        <View className="items-center px-8 py-16">
                            <Text className="text-center text-lg text-neutral-400">
                                Could not load this chat section. Please try again.
                            </Text>
                        </View>
                    ) : filteredChats.length === 0 ? (
                        <View className="items-center px-8 py-16">
                            <Ionicons
                                name={search.trim() ? 'search-outline' : 'home'}
                                size={48}
                                color="#737373"
                            />

                            <Text className="mt-4 text-center text-lg text-neutral-400">
                                {search.trim()
                                    ? `No chats found for "${search}".`
                                    : 'No chats available.'}
                            </Text>
                        </View>
                    ) : (

                        <ChatColumn
                            chats={filteredChats}
                            columns={3}
                            imageHeight={60}
                            imageWidth={60}
                            onPress={handleNav}
                        />
                    )}


                </View>

            </GlobalScrollView>

            <BottomTab activeTab="market" />

        </SafeAreaView>
    );
}

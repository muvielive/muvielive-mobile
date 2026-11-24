
import React, { useMemo, useState } from 'react';

import {
    SafeAreaView,
    ScrollView,
    View,
    Text,
    Image,
    TouchableOpacity,
    RefreshControl,
    Alert
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';

import Plus from '../../../../../../assets/icons/plus.png';

import { UserStackParamList } from '../../../../navigation/type';

import CategoryGrid from '../../components/CategoryGrid';
import { useParentCategories } from '../../hooks';
import GradientButton from '../../../../components/ui/GradientButton';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '../../../auth/store/auth.store';
import { CategorySkeleton } from '../../../../components/ui/loaders';

type HomeNavigationProp = NativeStackNavigationProp<UserStackParamList>;

export function CreateListingWithCatScreen({
    route,
}: NativeStackScreenProps<UserStackParamList, 'CreateMarketListingWithCat'>) {
    const insets = useSafeAreaInsets();
    const { categoryId, categoryName, parentId } = route.params;
    const navigation = useNavigation<HomeNavigationProp>();
    const user = useAuthStore(state => state.user)

    const [search, setSearch] = useState('');
    const [canPublish, setCanPublish] = useState(false);
    const [catId, setCatId] = useState('');

    const {
        categories,
        isLoading,
        isError,
    } = useParentCategories();

    // Filter categories in real time
    const filteredCategories = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return categories;
        }

        return categories.filter(category =>
            category.name.toLowerCase().includes(query)
        );
    }, [categories, search]);

    return (
        <SafeAreaView className="flex-1 bg-black pt-12">
            <View
                className="flex-row flex-nowrap items-center justify-between border-b border-white/20 my-6"
                style={{
                    paddingTop: insets.top + 24,
                    position: 'relative',
                }}
            >
                <TouchableOpacity
                    className="absolute left-0 h-12 w-12 items-center justify-center rounded-full bg-neutral-900"
                    activeOpacity={0.8}
                    onPress={() => navigation.navigate('SellerDashboard')}
                    style={{
                        position: 'absolute',
                        left: 0,
                    }}
                >
                    <Ionicons name="chevron-back" size={30} color="#fff" />
                </TouchableOpacity>
                <View className={`absolute left-20`}>
                    <Text
                        className="text-white text-2xl font-semibold"
                    >
                        New Listing
                    </Text>
                </View>


                <TouchableOpacity
                    className={`absolute right-0 h-11 w-32 items-center justify-center rounded-xl ${canPublish ? 'bg-primary' : 'bg-white/30'}`}
                    activeOpacity={0.8}
                    onPress={() => Alert.alert('Right button pressed')}
                >
                    <Text className="text-white text-xl font-bold">Publish</Text>
                </TouchableOpacity>
            </View>
            {categoryId === '' &&
                <View className="w-[280px] flex self-center items-center justify-center px-4 mb-6">
                    <GradientButton
                        title="Create Listing"
                        onPress={() => {
                            navigation.navigate('CreateMarketListing', {
                                categoryId: categoryId,
                                categoryName: categoryName,
                                parentId: parentId
                            });
                            setCatId('')
                        }}
                        image={Plus}
                        className="w-[250px] rounded-lg"
                        textClassName="text-xl"
                    />
                </View>
            }

            <ScrollView showsVerticalScrollIndicator={false}>
                <View className="flex-1 bg-black px-2 mb-32">
                    {isLoading ? (
                        <CategorySkeleton count={12} />
                    ) :
                        <View className="flex-1 bg-black px-2 mb-32">
                            {isError ? (
                                <View className="items-center px-8 py-16">
                                    <Text className="text-center text-lg text-neutral-400">
                                        Could not load this category section. Please try again.
                                    </Text>
                                </View>
                            ) : filteredCategories.length === 0 ? (
                                <View className="items-center px-8 py-16">
                                    <Ionicons
                                        name="search-outline"
                                        size={52}
                                        color="#737373"
                                    />

                                    <Text className="mt-4 text-center text-lg text-neutral-400">
                                        {search.trim()
                                            ? `No categories found for "${search}".`
                                            : 'No categories available.'}
                                    </Text>
                                </View>
                            ) :
                                (
                                    <>
                                        <Text className="text-white text-xl font-semibold px-4 mb-2">
                                            Choose Category
                                        </Text>
                                        <CategoryGrid
                                            categories={filteredCategories}
                                            columns={3}
                                            imageHeight={120}
                                            imageWidth={120}
                                            onPress={(category) => {
                                                navigation.navigate('CreateMarketListingWithSubCat', {
                                                    categoryId: category.id,
                                                    categoryName: category.name,
                                                    parentId: category.parent_id
                                                });
                                            }}
                                        />
                                    </>
                                )}
                        </View>
                    }
                </View>
            </ScrollView>

            {/* <BottomTab activeTab="market" /> */}
        </SafeAreaView>
    );
}

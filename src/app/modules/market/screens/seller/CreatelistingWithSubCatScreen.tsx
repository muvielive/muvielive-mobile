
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

import { UserStackParamList } from '../../../../navigation/type';

import { useChildrenCategories } from '../../hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '../../../auth/store/auth.store';
import CategoryColumn, { CategoryItem } from '../../components/CategoryColumn';
import { SubCategorySkeleton } from '../../../../components/ui/loaders';

type HomeNavigationProp = NativeStackNavigationProp<UserStackParamList>;

export function CreateListingWithSubCatScreen({
    route,
}: NativeStackScreenProps<UserStackParamList, 'CreateMarketListingWithSubCat'>) {
    const insets = useSafeAreaInsets();
    const { categoryId, categoryName, parentId } = route.params;
    const navigation = useNavigation<HomeNavigationProp>();
    const user = useAuthStore(state => state.user)

    const [search, setSearch] = useState('');
    const [canPublish, setCanPublish] = useState(false);
    const [catId, setCatId] = useState('');

    const {
        subCategories,
        isLoading,
        isError,
    } = useChildrenCategories(categoryId);

    const filteredSubCategories = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return subCategories;
        }

        return subCategories.filter(category =>
            category.name.toLowerCase().includes(query)
        );
    }, [subCategories, search]);

    const handleNav = (category: CategoryItem) => {
        category.children && category?.children?.length > 0 ?
            navigation.navigate('CreateMarketListingWithSubCat', {
                categoryId: category.id,
                categoryName: category.name,
                parentId: category.parent_id
            })
            :
            navigation.navigate('CreateMarketListing', {
                categoryId: category.id,
                categoryName: category.name,
                parentId: category.parent_id
            })
    }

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
                    onPress={() => navigation.navigate('CreateMarketListingWithCat', {
                        categoryId: categoryId,
                        categoryName: categoryName
                    })}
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

            <ScrollView showsVerticalScrollIndicator={false}>
                <View className="flex-1 bg-black px-2 mb-32">
                    {isLoading ? (
                        <SubCategorySkeleton
                            count={8}
                            imageSize={65}
                        />
                    ) :
                        <View className="flex-1 bg-black px-2 mb-32">
                            {isError ? (
                                <View className="items-center px-8 py-16">
                                    <Text className="text-center text-lg text-neutral-400">
                                        Could not load this category section. Please try again.
                                    </Text>
                                </View>
                            ) : filteredSubCategories && filteredSubCategories.length === 0 ? (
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
                                        <CategoryColumn
                                            categories={filteredSubCategories}
                                            columns={3}
                                            imageHeight={80}
                                            imageWidth={80}
                                            onPress={(category) => {
                                                handleNav(category)
                                            }}
                                            checkChildren={true}
                                            allowAll={false}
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

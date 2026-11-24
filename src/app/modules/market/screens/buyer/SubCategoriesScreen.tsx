
import React, { useMemo, useState } from 'react';

import {
    SafeAreaView,
    ScrollView,
    View,
    Text,
    TouchableOpacity,
    Image,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';

import BottomTab from '../../../../components/ui/BottomTab';
import { ScreenTopCenter } from '../../../../components/ui/ScreenTopCenter';
import SearchInput from '../../../../components/form/SearchInput';

import { UserStackParamList } from '../../../../navigation/type';

import { useChildrenCategories } from '../../hooks';
import { subString } from '../../../../lib/utils';
import CategoryColumn, { CategoryItem } from '../../components/CategoryColumn';
import Job from '../../../../../../assets/icons/job.png';
import Service from '../../../../../../assets/icons/service.png';
import GradientButton from '../../../../components/ui/GradientButton';
import { SubCategorySkeleton } from '../../../../components/ui/loaders';

type HomeNavigationProp = NativeStackNavigationProp<UserStackParamList>;

export function SubCategoriesScreen({
    route,
}: NativeStackScreenProps<UserStackParamList, 'MarketSubCategories'>) {

    const { categoryId, categoryName, categoryType, parentId } = route.params;

    const navigation = useNavigation<HomeNavigationProp>();

    const [search, setSearch] = useState('');
    const [type, setType] = useState('job')

    const {
        subCategories,
        isLoading,
        isError,
    } = useChildrenCategories(categoryId);

    // Filter subcategories in real time
    const filteredCategories = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return subCategories;
        }

        return subCategories.filter(category =>
            category.name.toLowerCase().includes(query)
        );

    }, [subCategories, search]);

    const handleSearch = () => {
        // Filtering already happens as the user types.
        // Keyboard submission is also supported.
    };

    const handleNav = (category: CategoryItem) => {
        if (parentId) {
            navigation.navigate('MarketSubCategories', {
                categoryId: category.id,
                categoryName: category.name,
                parentId: category.parent_id
            });
        } else {
            navigation.navigate('MarketListings', {
                categoryId: category.id,
                categoryName: category.name
            });
        }
    };

    const title = subString(categoryName, 30);

    return (
        <SafeAreaView className="flex-1 bg-black pt-12">

            <ScreenTopCenter
                title={title + ' ' + categoryType}
                rightIconName="ellipsis-horizontal"
                textLeftSpace={
                    title.length <= 15
                        ? 'left-24'
                        : title.length <= 30
                            ? 'left-16'
                            : 'left-8'
                }
                screen="listing-subcategories"
            />

            <View className="flex-row items-center justify-between px-4 mb-4 gap-6">

                <SearchInput
                    value={search}
                    onChangeText={setSearch}
                    onSearch={handleSearch}
                    placeholder="Search items..."
                    containerClassName="flex-1 mr-2 border border-white/80"
                />

                <TouchableOpacity
                    className="flex-row items-center justify-content gap-1"
                    onPress={() => { }}
                >
                    <Ionicons
                        name="location"
                        size={20}
                        color="#fff"
                    />

                    <Text className="text-white text-xl font-medium">
                        Lagos
                    </Text>
                </TouchableOpacity>

            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                {categoryType === 'job' &&
                    <View className="flex-row items-center justify-between px-4 mb-4 gap-2">
                        {type === 'job' ?
                            <GradientButton
                                title="Jobs"
                                onPress={() => {
                                    setType('job')
                                }}
                                className={`w-1/2 h-12 flex-1 overflow-hidden rounded-lg ${isLoading ? 'opacity-50' : ''
                                    }`}
                                size="md"
                                textClassName="text-xl font-medium"
                                image={Job}
                                iconPosition='right'
                            />
                            :
                            <TouchableOpacity
                                className={`w-1/2 flex-row items-center justify-center py-3 rounded-lg gap-4 ${type === 'job' ? 'bg-primary' : 'bg-neutral-800'}`}
                                onPress={() => {
                                    setType('job')
                                }}
                            >
                                <Text className="text-white text-xl font-medium">
                                    Jobs
                                </Text>

                                <Image
                                    source={Job}
                                    className="h-6 w-6"
                                    resizeMode="contain"
                                />
                            </TouchableOpacity>
                        }
                        {type === 'service' ?
                            <GradientButton
                                title="Services"
                                onPress={() => {
                                    setType('service')
                                }}
                                className={`w-1/2 h-12 flex-1 overflow-hidden rounded-lg ${isLoading ? 'opacity-50' : ''
                                    }`}
                                size="md"
                                textClassName="text-xl font-medium"
                                image={Service}
                                iconPosition='right'
                            />
                            :
                            <TouchableOpacity
                                className={`w-1/2 flex-row items-center justify-center py-3.5 rounded-lg gap-4 ${type === 'service' ? 'bg-primary' : 'bg-neutral-800'}`}
                                onPress={() => {
                                    setType('service')
                                }}
                            >
                                <Text className="text-white text-xl font-medium">
                                    Services
                                </Text>

                                <Image
                                    source={Service}
                                    className="h-5 w-5"
                                    resizeMode="contain"
                                />
                            </TouchableOpacity>
                        }
                    </View>
                }
                <View className="flex bg-black px-2 mb-32 mt-3">

                    {isLoading ? (
                        <SubCategorySkeleton
                            count={8}
                            imageSize={65}
                        />

                    ) : isError ? (

                        <View className="items-center px-8 py-16">
                            <Text className="text-center text-lg text-neutral-400">
                                Could not load this library section. Please try again.
                            </Text>
                        </View>

                    ) : filteredCategories.length === 0 ? (

                        <View className="items-center px-8 py-16">

                            <Ionicons
                                name={search.trim() ? 'search-outline' : 'home'}
                                size={52}
                                color="#737373"
                            />

                            <Text className="mt-4 text-center text-lg text-neutral-400">
                                {search.trim()
                                    ? `No subcategories found for "${search}".`
                                    : 'No categories available.'}
                            </Text>

                        </View>

                    ) : (

                        <CategoryColumn
                            categories={filteredCategories}
                            columns={3}
                            imageHeight={60}
                            imageWidth={60}
                            onPress={handleNav}
                        />

                    )}

                </View>

            </ScrollView>

            <BottomTab activeTab="market" />

        </SafeAreaView>
    );
}

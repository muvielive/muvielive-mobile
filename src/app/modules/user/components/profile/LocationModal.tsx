import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

import Alert from '../../../../components/ui/Alert';
import Modal from '../../../../components/ui/Modal';
import ResponseNotifier from '../../../../components/ui/ResponseNotifier';
import { formatDateToYMD, getApiErrorMessage2 } from '../../../../lib/utils';
import { useAuthStore } from '../../../auth/store/auth.store';
import { useProfile } from '../../hooks';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DateInput from '../../../../components/form/DateInput';
import SelectDropdown from '../../../../components/form/SelectDropdown';
import { useLanguage } from '../../../location/hooks/useLanguage';
import { useCountries } from '../../../location/hooks/useCountry';
import { useCities } from '../../../location/hooks/useCity';

interface Props {
    visible: boolean;
    setVisible: (visible: boolean) => void;
}

export function LocationModal({ visible, setVisible }: Props) {
    const user = useAuthStore(state => state.user);
    const [country, setCountry] = useState(user?.country_id ?? '');
    const [city, setCity] = useState(user?.city_id ?? '');
    const [alert, setAlert] = useState<{ title: string; message: string } | null>(
        null,
    );
    const [successMessage, setSuccessMessage] = useState('');
    const [successVisible, setSuccessVisible] = useState(false);
    const profile = useProfile();
    const {
        countries,
        isLoading: isLoadingCountries,
        isError: isCountriesError,
    } = useCountries(1, 300);
    const {
        cities,
        isLoading: isLoadingCities,
        isError: isCitiesError,
    } = useCities(country);

    useEffect(() => {
        if (visible) {
            const currentUser = useAuthStore.getState().user;
            setCountry(currentUser?.country_id ?? '')
            setCity(currentUser?.city_id ?? '');
        }
    }, [visible]);

    const currentCountry = user?.country?.id ?? '';
    const currentCity = user?.city?.id ?? '';
    const hasChanges = country !== currentCountry || city !== currentCity

    const saveProfile = async () => {
        const nextCountry = country;
        const nextCity = city;

        if (!hasChanges) {
            return;
        }

        const countryChanged = nextCountry !== currentCountry;
        const cityChanged = nextCity !== currentCity;

        try {
            if (countryChanged) {
                await profile.mutateAsync({
                    fieldName: 'country',
                    fieldValue: nextCountry,
                });
            }

            if (cityChanged) {
                await profile.mutateAsync({
                    fieldName: 'city',
                    fieldValue: nextCity,
                });
            }

            const updatedFields = [
                countryChanged ? 'country' : '',
                cityChanged ? 'city' : ''
            ]
                .filter(Boolean)
                .join(' and ');

            const verb = countryChanged && cityChanged ? 'have' : 'has';
            setSuccessMessage(`Your ${updatedFields} ${verb} been updated.`);
            setSuccessVisible(true);
            setVisible(false);
        } catch (error: unknown) {
            setAlert({
                title: 'Profile update failed',
                message:
                    getApiErrorMessage2(error, 'Please try again in a moment.') ??
                    'Please try again in a moment.',
            });
        }
    };

    return (
        <>
            <Modal
                visible={visible}
                onClose={() => setVisible(false)}
                position="top"
                height="55%"
                backgroundColor="#00000000"
                showCloseButton={false}
                spaceUp={80}
            >
                <View className="flex-1 mt-8 gap-6">
                    <Text className="text-white text-xl">Your location is used to personalized what you
                        see on <Text className="text-primary">Muvie Live</Text>
                    </Text>
                    <Text className="text-primary text-xl">Location</Text>
                    <View className="p-5 bg-[#1C1C1E] rounded-2xl gap-4">
                        <SelectDropdown
                            placeholder="Country"
                            modalTitle="Select your country"
                            options={countries}
                            value={country}
                            onChange={(selectedCountry) => {
                                setCountry(selectedCountry);
                            }}
                            searchable
                            searchPlaceholder="Search countries"
                            emptyMessage={
                                isLoadingCountries
                                    ? 'Loading countries...'
                                    : isCountriesError
                                        ? 'Unable to load countries'
                                        : 'No countries found'
                            }
                            containerClass="w-full"
                            placeholderClass="text-base py-2"
                        />
                        <SelectDropdown
                            placeholder="City"
                            modalTitle="Select your city"
                            options={cities.map(({ id, name: cityName }) => ({
                                label: cityName,
                                value: id,
                            }))}
                            value={city}
                            onChange={setCity}
                            searchable
                            searchPlaceholder="Search cities"
                            emptyMessage={
                                !country
                                    ? 'Select a country first'
                                    : isLoadingCities
                                        ? 'Loading cities...'
                                        : isCitiesError
                                            ? 'Unable to load cities'
                                            : 'No cities found'
                            }
                            disabled={!country || isLoadingCities}
                            containerClass="w-full"
                            placeholderClass="text-base py-2"
                        />
                    </View>

                    <View className="flex-row gap-3">
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Save profile details"
                            accessibilityState={{
                                disabled: profile.isPending || !hasChanges,
                                busy: profile.isPending,
                            }}
                            className={`w-1/2 h-12 flex-1 overflow-hidden rounded-full ${profile.isPending || !hasChanges ? 'opacity-50' : ''
                                }`}
                            disabled={profile.isPending || !hasChanges}
                            onPress={saveProfile}
                        >
                            <LinearGradient
                                colors={['#DD171E', '#FF323E']}
                                start={{ x: 0, y: 1 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.gradient}
                            >
                                {profile.isPending ? (
                                    <ActivityIndicator color="#FFFFFF" />
                                ) : (
                                    <Text className="font-bold text-base text-white">Update</Text>
                                )}
                            </LinearGradient>
                        </Pressable>

                        <Pressable
                            accessibilityRole="button"
                            className="w-1/2 h-12 items-center justify-center rounded-full bg-white/10"
                            disabled={profile.isPending}
                            onPress={() => setVisible(false)}
                        >
                            <Text className="font-semibold text-base text-white">Cancel</Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>

            <Alert
                visible={alert !== null}
                title={alert?.title}
                message={alert?.message}
                showConfirm
                onClose={() => setAlert(null)}
                onConfirm={() => setAlert(null)}
            />

            <ResponseNotifier
                visible={successVisible}
                type="success"
                title="Profile updated"
                message={successMessage}
                onClose={() => setSuccessVisible(false)}
            />
        </>
    );
}

const styles = StyleSheet.create({
    gradient: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
});

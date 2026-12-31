
import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { slugToTitle } from '../../../lib/utils';

interface ListingDetailSectionProps {
    listing: Record<string, any>;
    officeAddress?: string | null;
}

const fieldLabels: Record<string, string> = {
    description: 'Description',
    condition: 'Condition',
    availability: 'Availability',
    delivery_method: 'Delivery Method',
    location: 'Location',
    color: 'Color',
    model: 'Model',
    size: 'Size',
    type_style: 'Type / Style',
    weight: 'Weight',
    quantity: 'Quantity',
    access_road: 'Access Road',
    address: 'Address',
    animal_type: 'Animal Type',
    available_facilities: 'Available Facilities',
    building_facilities: 'Building Facilities',
    building_property_type: 'Building Property Type',
    capacity: 'Capacity',
    crop_type: 'Crop Type',
    development_status: 'Development Status',
    dietary_needs: 'Dietary Needs',
    display: 'Display',
    duration: 'Duration',
    facilities: 'Facilities',
    features: 'Features',
    feeds_supplements_type: 'Feeds & Supplements Type',
    food_beverages_type: 'Food & Beverages Type',
    furnishing: 'Furnishing',
    health_benefits: 'Health Benefits',
    health_condition: 'Health Condition',
    land_type: 'Land Type',
    listing_by: 'Listing By',
    maximum_rental_period: 'Maximum Rental Period',
    movement: 'Movement',
    number_of_bathrooms: 'Number of Bathrooms',
    number_of_bedrooms: 'Number of Bedrooms',
    number_of_toilets: 'Number of Toilets',
    parking_space: 'Parking Space',
    parties: 'Parties',
    payment_plan: 'Payment Plan',
    period: 'Period',
    property_location: 'Property Location',
    property_size: 'Property Size',
    property_type: 'Property Type',
    property_use: 'Property Use',
    seeds_fertilizers_type: 'Seeds & Fertilizers Type',
    shortlet_facilities: 'Shortlet Facilities',
    shortlet_property_type: 'Shortlet Property Type',
    smoking: 'Smoking',
    special_needs: 'Special Needs',
    square_metres: 'Square Metres',
    status_of_construction: 'Status of Construction',
    title_document: 'Title Document',
    type_of_purchase: 'Type of Purchase',
    brand: 'Brand',
};

const slugFields = [
    'condition',
    'availability',
    'delivery_method',
    'development_status',
    'furnishing',
    'land_type',
    'payment_plan',
    'property_type',
    'property_use',
    'type_of_purchase',
    'listing_by',
    'building_property_type',
    'shortlet_property_type',
];

const formatValue = (key: string, value: any): string => {
    if (Array.isArray(value)) {
        return value.map(String).join(', ');
    }

    if (typeof value === 'boolean') {
        return value ? 'Yes' : 'No';
    }

    if (slugFields.includes(key)) {
        return slugToTitle(String(value));
    }

    return String(value);
};

export function ListingDetailFields({
    listing,
    officeAddress,
}: ListingDetailSectionProps) {
    const [expanded, setExpanded] = useState(false);
    const fields = [
        ...Object.entries(fieldLabels).map(([key, label]) => ({
            key,
            label,
            value: listing[key],
        })),
        {
            key: 'office_address',
            label: 'Office & Address',
            value: officeAddress,
        },
    ];

    const visibleFields = fields.filter(({ value }) => {
        if (value === null || value === undefined) return false;
        if (typeof value === 'string' && !value.trim()) return false;
        if (Array.isArray(value) && value.length === 0) return false;

        return true;
    });

    if (!visibleFields.length) return null;

    return (
        <View className="mt-8 mb-16 pb-16">
            {visibleFields.map(({ key, label, value }) => (
                <View key={key} className="px-2 mb-6">
                    <Text className="text-white text-xl font-medium">
                        {label}
                    </Text>
                    {key === "description" ?
                        <>
                            <Text className="text-white/80 text-lg"
                                numberOfLines={expanded ? undefined : 3}
                            >
                                {value}
                            </Text>
                            <TouchableOpacity onPress={() => setExpanded(!expanded)}>
                                <Text className="mt-1 text-primary text-base font-semibold">
                                    {expanded ? 'Show less' : 'Show more'}
                                </Text>
                            </TouchableOpacity>
                        </>
                        :
                        <View className="flex-row items-center mt-1">
                            <Text className="text-white/80 text-lg">
                                {formatValue(key, value)}
                            </Text>
                        </View>
                    }
                </View>
            ))}
        </View>
    );
}

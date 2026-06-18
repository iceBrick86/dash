import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { LoadingButtonText } from './Form';
import BwipJs from 'bwip-js';

// Export the view template so PrintOptions can render it inside cells
export const SingleLabelItem = ({ basket }) => {
    const barcodeSvgHtml = useMemo(() => {
        try {
            // Generates raw PostScript-accurate SVG path strings natively
            return BwipJs.toSVG({
                bcid: 'code128',                    // Symbology type (Code 128 is industrial standard)
                text: basket.id.toString(),         // The exact text payload string to encode
                scale: 35,                           // Base scaling factor
                height: 7,                          // Bar height dimension integer
                includetext: false,                 // Hide human-readable text under bars (we render it manually)
            });
        } catch (e) {
            console.error('Barcode validation generation error:', e);
            return '';
        }
    }, [basket.id]);

    return (
        <div className="w-full h-full flex flex-col justify-center bg-white">
            <div className="grid grid-cols-5 my-2">
                <div className="border border-gray-300 h-11 p-2"><div className="size-full" style={{background : basket.level_color}}></div></div>
                <div className="border border-gray-300 h-11 p-2 text-center font-semibold text-xl">{convertToLane(basket.lane)}</div>
                <div className="border border-gray-300 h-11 p-2 text-center font-semibold text-xl">{paddedString(basket.bay)}</div>
                <div className="border border-gray-300 h-11 p-2 text-center font-semibold text-xl">{convertToLevel(basket.level)}</div>
                <div className="border border-gray-300 h-11 p-2 text-center font-semibold text-xl">{paddedString(basket.basket)}</div>
            </div>
            <div className="flex flex-col items-center justify-center my-2 grow overflow-hidden">
                {barcodeSvgHtml ? (
                    <div 
                        className="w-full max-h-16 flex justify-center print:w-full"
                        style={{ imageRendering: 'pixelated' }} // Forces strict pixel bounds parsing
                        dangerouslySetInnerHTML={{ __html: barcodeSvgHtml }} 
                    />
                ) : (
                    <span className="text-xs text-red-500">Render Error</span>
                )}
            </div>
        </div>
    );
};

const BasketLabel = ({ warehouseId }) => {
    const { data: baskets = [], isLoading } = useQuery({
        queryKey: ['select-level-baskets', warehouseId],
        queryFn: () => axios.post(route('warehouse.baskets', warehouseId)).then(res => res.data),
        enabled: !!warehouseId
    });

    if (isLoading || baskets.length <= 0) {
        return <LoadingButtonText />;
    }

    return baskets.map(basket => (
        <div key={'basket_' + basket.id} className="bg-white border border-gray-200 rounded-lg p-4">
            <SingleLabelItem basket={basket} />
        </div>
    ));
};

export default BasketLabel;

export const convertToLane = (int) => {
    return String.fromCharCode(64 + Number(int))
}

export const paddedString = (str, padding = 2, placeholder = '0') => {
    return String(str).padStart(padding, placeholder)
}

export const convertToLevel = (int) => {
    const lookup = {
        C: 100, XC: 90, L: 50, XL: 40,
        X: 10, IX: 9, V: 5, IV: 4, I: 1
    };

    let roman = '';

    for (let i in lookup) {
        while (int >= lookup[i]) {
            roman += i;
            int -= lookup[i];
        }
    }

    return roman;
}

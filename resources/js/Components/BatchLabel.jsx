import BwipJs from 'bwip-js';
import React, { useMemo } from 'react'

const BatchLabel = ({batch}) => {

    const barcodeSvgHtml = useMemo(() => {
            try {
                // Generates raw PostScript-accurate SVG path strings natively
                return BwipJs.toSVG({
                    bcid: 'code128',                    // Symbology type (Code 128 is industrial standard)
                    text: batch.batch_name.toString(),         // The exact text payload string to encode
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
        <div className='p-2'>
            <div className='mb-2 text-sm font-semibold py-2 border-y border-2'>{batch?.order?.material?.name}</div>
            <div>
                <p>Quantity : {batch?.order?.material?.unit_weight}</p>
                <p>Mfg. Date : {batch?.mfg_date}</p>
                <p>Expiry : {batch?.expiry_period_months} Month(s)</p>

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
        </div>
    )
}

export default BatchLabel
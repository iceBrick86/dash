import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useReactToPrint } from 'react-to-print';
import { HugeiconsIcon } from '@hugeicons/react';
import { Settings01Icon, PrinterIcon } from '@hugeicons/core-free-icons';
import Model from './Models';
import { Input, Select, LoadingButtonText } from './Form';
import { SingleLabelItem } from './BasketLabel'; 

const PrintOptions = ({ hideModel, warehouseId }) => {
    const componentRef = useRef(null);
    
    // Core States
    const [loading, setLoading] = useState(true);
    const [basketsData, setBasketsData] = useState([]);
    const [errorMessage, setErrorMessage] = useState('');

    // Customisation Settings
    const [cols, setCols] = useState(3);
    const [rows, setRows] = useState(7);
    const [gap, setGap] = useState(2); 
    const [padding, setPadding] = useState(5); 
    const [paperWidth, setPaperWidth] = useState(210); 
    const [paperHeight, setPaperHeight] = useState(297); 
    const [showBorder, setShowBorder] = useState(true);

    // Fetch data using clean Axios structure
    useEffect(() => {
        if (!warehouseId) return;
        setLoading(true);
        setErrorMessage('');
        
        axios.post(route('warehouse.baskets', warehouseId))
            .then(res => {
                const payload = res.data;
                const parsedArray = Array.isArray(payload) 
                    ? payload 
                    : Array.isArray(payload?.data) 
                        ? payload.data 
                        : Array.isArray(payload?.baskets)
                            ? payload.baskets
                            : [];
                
                setBasketsData(parsedArray);
                setLoading(false);
            })
            .catch(err => {
                console.error("Data Fetch Failure:", err);
                setErrorMessage(err?.response?.data?.message || 'Failed to sync warehouse baskets.');
                setLoading(false);
            });
    }, [warehouseId]);

    // Grid Page Calculations
    const maxLabelsPerPage = cols * rows;

    const labelWidth = (paperWidth - (cols - 1) * gap) / cols;
    const labelHeight = (paperHeight - (rows - 1) * gap) / rows;

    // React-to-print setup
    const handlePrint = useReactToPrint({
        contentRef: componentRef,
        documentTitle: 'Custom_Labels',
    });

    return (
        <Model title='Label Manager' hideModel={hideModel}>
            <div style={{ display: 'flex', gap: '20px', padding: '20px', fontFamily: 'sans-serif' }}>
            
                {/* CONTROL PANEL */}
                <div className='w-80'>
                    <h3 className='font-semibold flex gap-3 mb-5'>
                        <HugeiconsIcon icon={Settings01Icon} size={20} color="#333" />
                        Label Settings
                    </h3>
                    <div className="grid grid-cols-2 gap-2 mb-5">
                        <Input label={'Columns'} type='number' min={1} max={10} value={cols} onChange={e => setCols(Number(e.target.value))}/>
                        <Input label={'Rows'} type='number' min={1} max={20} value={rows} onChange={e => setRows(Number(e.target.value))}/>
                    </div>

                    <Input label={'Gap Between Labels (mm):'} type='number' value={gap} onChange={e => setGap(Number(e.target.value))} className={'mb-5'}/>
                    <Input label={'Internal Label Padding (mm):'} type='number' value={padding} onChange={e => setPadding(Number(e.target.value))} className={'mb-5'}/>
                    <Input label={'Paper Width (mm):'} type='number' value={paperWidth} onChange={e => setPaperWidth(Number(e.target.value))} className={'mb-5'}/>
                    <Input label={'Paper Height (mm):'} type='number' value={paperHeight} onChange={e => setPaperHeight(Number(e.target.value))} className={'mb-5'}/>
                    <Select label={'Show Border'} options={['Yes', 'No']} value={showBorder ? 'Yes' : 'No'} onChange={e => setShowBorder(e.target.value === 'Yes' ? true : false)} className={'mb-5'}/>

                    <div className="text-xs text-gray-500 mb-4 font-medium">
                        {loading ? "Fetching records..." : `Total Labels: ${basketsData.length} (${Math.ceil(basketsData.length / maxLabelsPerPage)} Pages)`}
                    </div>

                    {errorMessage && (
                        <div className="text-xs text-red-500 mb-4 bg-red-50 p-2 rounded border border-red-200">
                            {errorMessage}
                        </div>
                    )}

                    <button 
                        disabled={loading || basketsData.length === 0}
                        onClick={() => handlePrint()}
                        style={{ 
                            width: '100%', padding: '10px', background: (!loading && basketsData.length > 0) ? '#0070f3' : '#9ca3af', color: 'white', 
                            border: 'none', borderRadius: '4px', cursor: (!loading && basketsData.length > 0) ? 'pointer' : 'not-allowed', fontWeight: 'bold',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' 
                        }}
                    >
                        <HugeiconsIcon icon={PrinterIcon} size={18} color="#fff" />
                        Print Labels
                    </button>
                </div>

                {/* PREVIEW CONTAINER */}
                <div style={{ background: '#e5e5e5', padding: '20px', borderRadius: '8px', overflow: 'auto', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <style>
                        {`
                        @media screen {
                            /* CSS MAGIC: On-screen preview container matches 1 page strictly, hides the rest */
                            .print-window {
                                max-height: ${paperHeight}mm !important;
                                overflow: hidden !important;
                            }
                        }
                        @media print {
                            body { margin: 0 !important; padding: 0 !important; }
                            @page { size: ${paperWidth}mm ${paperHeight}mm; margin: 0 !important; }
                            .print-window { box-shadow: none !important; margin: 0 !important; max-height: none !important; overflow: visible !important; }
                            
                            /* Force a strict page split between grid boundaries */
                            .page-break-marker {
                                page-break-after: always;
                                break-after: always;
                            }
                        }
                        `}
                    </style>

                    <div ref={componentRef} className="print-window">
                        {loading ? (
                            <div style={{ width: `${paperWidth}mm`, height: `${paperHeight}mm`, backgroundColor: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                <LoadingButtonText />
                                <span className="text-sm text-gray-500 font-medium">Loading layout items...</span>
                            </div>
                        ) : basketsData.length === 0 ? (
                            <div style={{ width: `${paperWidth}mm`, height: `${paperHeight}mm`, backgroundColor: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }} className="text-gray-400 text-sm text-center">
                                No basket items found to print.
                            </div>
                        ) : (
                            /* Divide items into pages dynamically so print breaks map correctly */
                            Array.from({ length: Math.ceil(basketsData.length / maxLabelsPerPage) }).map((_, pageIndex) => {
                                const pageItems = basketsData.slice(pageIndex * maxLabelsPerPage, (pageIndex + 1) * maxLabelsPerPage);
                                const isLastPage = pageIndex === Math.ceil(basketsData.length / maxLabelsPerPage) - 1;

                                return (
                                    <div 
                                        key={`print_page_${pageIndex}`}
                                        className={!isLastPage ? "page-break-marker" : ""}
                                        style={{
                                            width: `${paperWidth}mm`,
                                            height: `${paperHeight}mm`,
                                            backgroundColor: 'white',
                                            boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
                                            display: 'grid',
                                            gridTemplateColumns: `repeat(${cols}, ${labelWidth}mm)`,
                                            gridAutoRows: `${labelHeight}mm`,
                                            gap: `${gap}mm`,
                                            boxSizing: 'border-box',
                                            pageBreakInside: 'avoid',
                                            breakInside: 'avoid'
                                        }}
                                    >
                                        {pageItems.map((basket, index) => (
                                            <div 
                                                key={`print_cell_${basket.id || index}`} 
                                                style={{
                                                    border: showBorder ? '1px dashed #bbb' : 'none',
                                                    boxSizing: 'border-box',
                                                    padding: `${padding}mm`,
                                                    width: '100%',
                                                    height: '100%',
                                                    overflow: 'hidden'
                                                }}
                                            >
                                                <SingleLabelItem basket={basket} />
                                            </div>
                                        ))}
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

            </div>
        </Model>
    );
};

export default PrintOptions;

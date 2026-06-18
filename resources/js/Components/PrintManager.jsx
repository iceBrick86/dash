import React, { useState, useEffect, useRef } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Settings01Icon, PrinterIcon } from '@hugeicons/core-free-icons';
import { Input, Select } from './Form';
import axios from 'axios';
import { useReactToPrint } from 'react-to-print';
import Model from './Models';
import { LoadingButtonText } from './Form';
import { PrintControlPanel } from './PrintControlPanel';
import { PrintGridPage } from './PrintGridPage';

export const PrintControlPanel = ({
    settings,
    setSetting,
    totalItems,
    loading,
    errorMessage,
    onPrint
}) => {
    const maxLabels = settings.cols * settings.rows;
    const totalPages = Math.ceil(totalItems / maxLabels) || 0;

    return (
        <div className='w-80 shrink-0 font-sans p-5'>
            <h3 className='font-semibold flex gap-3 mb-5 text-gray-800 items-center'>
                <HugeiconsIcon icon={Settings01Icon} size={20} />
                Layout Engine
            </h3>
            
            <div className="grid grid-cols-2 gap-2 mb-5">
                <Input label='Columns' type='number' min={1} max={10} value={settings.cols} onChange={e => setSetting('cols', Number(e.target.value))}/>
                <Input label='Rows' type='number' min={1} max={20} value={settings.rows} onChange={e => setSetting('rows', Number(e.target.value))}/>
            </div>

            <Input label='Gap (mm):' type='number' value={settings.gap} onChange={e => setSetting('gap', Number(e.target.value))} className='mb-5'/>
            <Input label='Padding (mm):' type='number' value={settings.padding} onChange={e => setSetting('padding', Number(e.target.value))} className='mb-5'/>
            <Input label='Paper Width (mm):' type='number' value={settings.paperWidth} onChange={e => setSetting('paperWidth', Number(e.target.value))} className='mb-5'/>
            <Input label='Paper Height (mm):' type='number' value={settings.paperHeight} onChange={e => setSetting('paperHeight', Number(e.target.value))} className='mb-5'/>
            
            <Select 
                label='Show Border' 
                options={['Yes', 'No']} 
                value={settings.showBorder ? 'Yes' : 'No'} 
                onChange={e => setSetting('showBorder', e.target.value === 'Yes')} 
                className='mb-5'
            />

            <div className="text-xs text-gray-500 mb-4 font-medium">
                {loading ? "Fetching..." : `Total Labels: ${totalItems} (${totalPages} Pages)`}
            </div>

            {errorMessage && <div className="text-xs text-red-500 mb-4 bg-red-50 p-2 rounded border border-red-200">{errorMessage}</div>}

            <button 
                disabled={loading || totalItems === 0}
                onClick={onPrint}
                style={{ 
                    width: '100%', padding: '10px', background: (!loading && totalItems > 0) ? '#0070f3' : '#9ca3af', color: 'white', 
                    border: 'none', borderRadius: '4px', cursor: (!loading && totalItems > 0) ? 'pointer' : 'not-allowed', fontWeight: 'bold',
                    display: 'flex', alignItems: 'center', justifycontent: 'center', gap: '8px' 
                }}
            >
                <HugeiconsIcon icon={PrinterIcon} size={18} color="#fff" />
                Print Labels
            </button>
        </div>
    );
};

export const PrintGridPage = ({ items, settings, ItemComponent }) => {
    const { cols, rows, gap, padding, paperWidth, paperHeight, showBorder } = settings;
    
    // Grid mathematics scaling mechanics
    const labelWidth = (paperWidth - (cols - 1) * gap) / cols;
    const labelHeight = (paperHeight - (rows - 1) * gap) / rows;

    return (
        <div 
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
            {items.map((item, idx) => (
                <div 
                    key={item.id || idx} 
                    style={{
                        border: showBorder ? '1px dashed #bbb' : 'none',
                        boxSizing: 'border-box',
                        padding: `${padding}mm`,
                        width: '100%',
                        height: '100%',
                        overflow: 'hidden'
                    }}
                >
                    <ItemComponent data={item} />
                </div>
            ))}
        </div>
    );
};

const PrintManager = ({ title = 'Label Manager', hideModel, fetchUrl, fetchPayload = null, ItemComponent }) => {
    const componentRef = useRef(null);
    const [loading, setLoading] = useState(true);
    const [itemsData, setItemsData] = useState([]);
    const [errorMessage, setErrorMessage] = useState('');

    const [settings, setSettings] = useState({
        cols: 3, rows: 7, gap: 2, padding: 5, paperWidth: 210, paperHeight: 297, showBorder: true
    });

    const setSetting = (key, val) => setSettings(prev => ({ ...prev, [key]: val }));
    const maxPerPage = settings.cols * settings.rows;

    useEffect(() => {
        if (!fetchUrl) return;
        setLoading(true);
        axios.post(fetchUrl, fetchPayload)
            .then(res => {
                const arr = Array.isArray(res.data) ? res.data : (res.data?.data || res.data?.baskets || []);
                setItemsData(arr);
                setLoading(false);
            })
            .catch(err => {
                setErrorMessage(err?.response?.data?.message || 'Failed to sync printing data pipeline.');
                setLoading(false);
            });
    }, [fetchUrl, JSON.stringify(fetchPayload)]);

    const handlePrint = useReactToPrint({
        contentRef: componentRef,
        documentTitle: title.replace(/\s+/g, '_'),
    });

    const pageCount = Math.ceil(itemsData.length / maxPerPage);

    return (
        <Model title={title} hideModel={hideModel}>
            <div className="flex gap-5 p-5">
                <PrintControlPanel settings={settings} setSetting={setSetting} totalItems={itemsData.length} loading={loading} errorMessage={errorMessage} onPrint={handlePrint} />
                
                <div className="bg-gray-200 p-5 rounded-lg overflow-auto flex justify-center items-start grow">
                    <style>{`
                        @media screen { .print-window { max-height: ${settings.paperHeight}mm !important; overflow: hidden !important; } }
                        @media print { body { margin: 0; } @page { size: ${settings.paperWidth}mm ${settings.paperHeight}mm; margin: 0; } .print-window { box-shadow: none !important; max-height: none !important; } .page-break { page-break-after: always; break-after: always; } }
                    `}</style>

                    <div ref={componentRef} className="print-window flex flex-col gap-4">
                        {loading ? (
                            <div style={{ width: `${settings.paperWidth}mm`, height: `${settings.paperHeight}mm` }} className="bg-white flex flex-col items-center justify-center gap-2"><LoadingButtonText /><span className="text-sm text-gray-500">Loading layout...</span></div>
                        ) : itemsData.length === 0 ? (
                            <div style={{ width: `${settings.paperWidth}mm`, height: `${settings.paperHeight}mm` }} className="bg-white flex items-center justify-center text-gray-400 text-sm">No printable records items found.</div>
                        ) : (
                            Array.from({ length: pageCount }).map((_, idx) => (
                                <div key={idx} className={idx !== pageCount - 1 ? "page-break" : ""}>
                                    <PrintGridPage items={itemsData.slice(idx * maxPerPage, (idx + 1) * maxPerPage)} settings={settings} ItemComponent={ItemComponent} />
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </Model>
    );
};

export default PrintManager;